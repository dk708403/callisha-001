"""
Callisha — WebSocket Media Stream Handler (Updated Architecture)
Bridge between Twilio Media Streams and the Audio Orchestrator.

NEW Pipeline:
    Twilio Audio (mulaw) → Deepgram STT → GPT-4o LLM → ElevenLabs TTS → Twilio Audio (ulaw)

This handler:
1. Receives Twilio WebSocket connection
2. Creates an AudioOrchestrator for the call
3. Forwards audio to the orchestrator
4. Sends AI audio back to Twilio
5. Runs post-call processing when done
"""

import json
import asyncio
import time
from fastapi import APIRouter, WebSocket, WebSocketDisconnect

from audio.orchestrator import AudioOrchestrator
from services.session_manager import session_manager
from services.extraction import extract_call_info, build_appointment_from_extraction
from models.schemas import CallStatus
from database.supabase_client import supabase_manager
from database.redis_client import redis_manager
from services.routing_service import routing_service
from workflows.n8n_hooks import trigger_call_ended_workflow, trigger_appointment_workflow
from utils.logging import get_logger
from utils.events import event_bus, EventType
from utils.metrics import metrics_collector

logger = get_logger("websocket")

router = APIRouter()


@router.websocket("/ws/media-stream")
async def media_stream_websocket(ws: WebSocket):
    """
    WebSocket endpoint for Twilio Media Streams.
    
    Each connection = one active phone call.
    Creates an AudioOrchestrator that manages the full STT → LLM → TTS pipeline.
    """
    await ws.accept()
    logger.info("twilio_ws_connected")

    stream_sid = None
    call_sid = None
    orchestrator: AudioOrchestrator | None = None

    # ── Callbacks for the Orchestrator ──────────────────────

    async def send_audio_to_twilio(audio_b64: str):
        """Send ulaw audio from ElevenLabs back to Twilio."""
        if stream_sid:
            try:
                msg = {
                    "event": "media",
                    "streamSid": stream_sid,
                    "media": {"payload": audio_b64},
                }
                await ws.send_json(msg)
            except Exception as e:
                logger.error("twilio_send_failed", error=str(e))

    async def clear_twilio_audio():
        """Clear Twilio's audio buffer (for interruptions)."""
        if stream_sid:
            try:
                await ws.send_json({
                    "event": "clear",
                    "streamSid": stream_sid,
                })
                logger.debug("twilio_audio_cleared")
            except Exception as e:
                logger.error("twilio_clear_failed", error=str(e))

    try:
        while True:
            raw_data = await ws.receive_text()
            message = json.loads(raw_data)
            event_type = message.get("event")

            match event_type:
                case "connected":
                    logger.info("twilio_stream_connected", protocol=message.get("protocol"))

                case "start":
                    start_data = message.get("start", {})
                    stream_sid = start_data.get("streamSid")
                    call_sid = start_data.get("callSid")
                    custom_params = start_data.get("customParameters", {})

                    logger.info(
                        "stream_started",
                        stream_sid=stream_sid,
                        call_sid=call_sid,
                        caller=custom_params.get("callerNumber", ""),
                    )

                    # Emit CALL_STARTED event
                    await event_bus.emit(EventType.CALL_STARTED, {
                        "call_sid": call_sid,
                        "stream_sid": stream_sid,
                        "caller": custom_params.get("callerNumber", ""),
                    })

                    # Start metrics tracking
                    metrics_collector.start_call(call_sid or stream_sid)

                    # 2. Routing: Resolve Agent Config
                    agent_config = await routing_service.resolve_agent_for_number(called)
                    
                    # 3. Session Recovery/Initialization
                    # Check Redis for an existing session (Recovery Flow)
                    cached_session = await redis_manager.get_session(call_sid)
                    
                    if cached_session:
                        logger.info("session_recovered_from_redis", call_sid=call_sid)
                        session = CallSession.model_validate(cached_session)
                        # Update status and started time if needed
                        session.status = CallStatus.ACTIVE
                    else:
                        # New session
                        session = session_manager.get_session_by_call_sid(call_sid)
                        if not session:
                            session = session_manager.create_session(
                                call_sid=call_sid or stream_sid,
                                caller_number=custom_params.get("callerNumber", ""),
                                called_number=custom_params.get("calledNumber", ""),
                                agent_config=agent_config
                            )
                    
                    session_manager.register_stream(stream_sid, session)
                    session.status = CallStatus.ACTIVE

                    # Log call start to database
                    supabase_manager.log_call_start(
                        call_sid=session.call_sid,
                        caller_number=session.caller_number,
                        called_number=session.called_number,
                    )

                    # Create and start the orchestrator
                    orchestrator = AudioOrchestrator(
                        call_session=session,
                        send_audio_to_twilio=send_audio_to_twilio,
                        clear_twilio_audio=clear_twilio_audio,
                    )

                    started = await orchestrator.start()
                    if not started:
                        logger.error("orchestrator_start_failed", call_sid=call_sid)
                        break

                case "media":
                    # Forward audio to orchestrator (mulaw base64 → Deepgram)
                    if orchestrator:
                        payload = message.get("media", {}).get("payload", "")
                        if payload:
                            await orchestrator.receive_audio(payload)

                case "stop":
                    logger.info("stream_stopped", stream_sid=stream_sid)
                    break

                case "mark":
                    pass

                case _:
                    logger.debug("unknown_twilio_event", event=event_type)

    except WebSocketDisconnect:
        logger.info("twilio_ws_disconnected", stream_sid=stream_sid)
    except json.JSONDecodeError:
        logger.error("invalid_json_from_twilio")
    except Exception as e:
        logger.error("media_stream_error", error=str(e), stream_sid=stream_sid)
    finally:
        # ── Cleanup and post-call processing ──
        transcript = ""
        if orchestrator:
            transcript = await orchestrator.stop()

        session = session_manager.end_session(stream_sid) if stream_sid else None

        # Emit CALL_ENDED event
        if call_sid:
            await event_bus.emit(EventType.CALL_ENDED, {
                "call_sid": call_sid,
                "duration": session.duration_seconds if session else 0,
            })
            metrics_collector.end_call(call_sid)

        if session and transcript:
            logger.info(
                "post_call_starting",
                call_sid=session.call_sid,
                transcript_length=len(transcript),
            )
            asyncio.create_task(_post_call_pipeline(session, transcript))


async def _post_call_pipeline(session, transcript: str):
    """
    Post-call processing:
    1. Extract structured info from transcript
    2. Save to database
    3. Trigger n8n workflows
    """
    try:
        # Step 1: Extract information
        extracted = await extract_call_info(transcript)
        logger.info("extraction_done", call_sid=session.call_sid, intent=extracted.intent)

        # Step 2: Build appointment if applicable
        appointment = build_appointment_from_extraction(
            call_sid=session.call_sid,
            caller_phone=session.caller_number,
            extracted=extracted,
            clinic_id=session.clinic_id,
        )

        # Step 3: Save to database
        try:
            # Generate summary from extracted notes
            summary = extracted.notes or ""

            # Update call record with final data
            supabase_manager.update_call_end(
                call_sid=session.call_sid,
                duration=session.duration_seconds,
                transcript=transcript,
                summary=summary,
                entities=extracted.model_dump() if hasattr(extracted, 'model_dump') else {},
                knowledge_sources=session.knowledge_sources,
            )
        except Exception as db_err:
            logger.error("database_save_failed", error=str(db_err))

        # Step 4: Trigger n8n workflows
        try:
            await trigger_call_ended_workflow(session, transcript, extracted, appointment)
            if appointment:
                await trigger_appointment_workflow(appointment)
        except Exception as wf_err:
            logger.error("workflow_trigger_failed", error=str(wf_err))

        logger.info("post_call_complete", call_sid=session.call_sid)

    except Exception as e:
        logger.error("post_call_pipeline_failed", error=str(e))
