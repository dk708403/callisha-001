"""
Callisha — Audio Orchestrator
==============================

THE MOST IMPORTANT SERVICE IN THE ENTIRE SYSTEM.

Coordinates the entire AI call loop using modular components:
- VADManager: Detects speech and turn boundaries.
- BufferManager: Accumulates text and handles chunking.
- InterruptionHandler: Safely stops LLM/TTS on barge-in.
- PlaybackManager: Queues and streams audio to Twilio.

Strict Architectural Rule:
Twilio -> Audio Orchestrator -> STT -> Conversation Manager -> LLM -> TTS -> Playback Engine -> Twilio
"""

import asyncio
import time
import base64
from typing import Optional, Callable, Awaitable
from enum import Enum

from stt.deepgram_stt import DeepgramSTT
from tts.elevenlabs_tts import ElevenLabsTTS
from models.schemas import CallSession, CallStatus
from utils.logging import get_logger
from utils.events import event_bus, EventType
from utils.metrics import metrics_collector

from audio.vad import VADManager
from audio.buffer_manager import BufferManager
from audio.interruption_handler import InterruptionHandler
from audio.playback_manager import PlaybackManager
from conversation.manager import ConversationManager

logger = get_logger("orchestrator")


class OrchestratorState(str, Enum):
    IDLE = "idle"
    LISTENING = "listening"
    PROCESSING = "processing"
    SPEAKING = "speaking"
    INTERRUPTING = "interrupting"


class AudioOrchestrator:
    """Central orchestrator for the STT → ConversationManager → TTS pipeline."""

    def __init__(
        self,
        call_session: CallSession,
        send_audio_to_twilio: Callable[[str], Awaitable[None]],
        clear_twilio_audio: Callable[[], Awaitable[None]],
    ):
        self.session = call_session
        self.state = OrchestratorState.IDLE
        self._state_lock = asyncio.Lock()
        self._running = False
        self._current_llm_task: Optional[asyncio.Task] = None

        # Twilio callbacks
        self._send_audio_to_twilio = send_audio_to_twilio
        self._clear_twilio_audio = clear_twilio_audio

        # Latency tracking
        self._speech_end_time: Optional[float] = None
        self._first_audio_time: Optional[float] = None

        # ── Initialize Core Services ──
        self.stt = DeepgramSTT(
            on_transcript_final=self._on_stt_final,
            on_transcript_interim=self._on_stt_interim,
            on_utterance_end=self._on_utterance_end,
            on_speech_started=self._on_speech_started,
            on_error=self._on_stt_error,
        )

        # Delegate business logic and LLM to ConversationManager
        self.conversation_manager = ConversationManager(session=call_session)

        self.tts = ElevenLabsTTS(
            on_audio_chunk=self._on_tts_audio,
            on_generation_started=self._on_tts_started,
            on_generation_complete=self._on_tts_complete,
            on_error=self._on_tts_error,
        )

        # ── Initialize Audio Management Modules ──
        self.vad = VADManager(on_interruption=self._trigger_interruption)
        self.buffer = BufferManager()
        self.playback = PlaybackManager(send_audio_callback=self._send_audio_to_twilio)
        self.interrupter = InterruptionHandler(self.conversation_manager, self.tts, self.buffer)

    async def start(self) -> bool:
        """Start the orchestrator and all services."""
        logger.info("orchestrator_starting", call_sid=self.session.call_sid)

        stt_ok = await self.stt.connect()
        if not stt_ok:
            logger.error("stt_connection_failed", call_sid=self.session.call_sid)
            return False

        tts_ok = await self.tts.connect()
        if not tts_ok:
            await self.stt.disconnect()
            logger.error("tts_connection_failed", call_sid=self.session.call_sid)
            return False

        self._running = True
        self.playback.start()
        self.state = OrchestratorState.IDLE
        self._state_lock = asyncio.Lock()

        # Emit event
        await event_bus.emit(EventType.CALL_CONNECTED, {
            "call_sid": self.session.call_sid,
            "caller": self.session.caller_number,
        })

        logger.info("orchestrator_ready", call_sid=self.session.call_sid)
        asyncio.create_task(self._generate_and_speak_greeting())

        return True

    async def receive_audio(self, mulaw_b64: str) -> None:
        """Receive caller audio from Twilio and route to STT.
        
        NOTE: This is the method called by media_handler.py.
        Accepts base64-encoded mulaw audio from Twilio.
        """
        if not self._running:
            return
        try:
            audio_bytes = base64.b64decode(mulaw_b64)
            await self.stt.send_audio(audio_bytes)
        except Exception as e:
            logger.error("audio_forward_to_stt_failed", error=str(e))

    async def stop(self) -> str:
        """Stop orchestrator and return transcript."""
        self._running = False
        
        await self.playback.stop()
        if self._current_llm_task and not self._current_llm_task.done():
            self._current_llm_task.cancel()

        await self.stt.disconnect()
        await self.tts.disconnect()

        # Emit event
        await event_bus.emit(EventType.SESSION_CLEANED, {
            "call_sid": self.session.call_sid,
        })

        return self.conversation_manager.get_transcript()

    def get_avg_latency(self) -> Optional[float]:
        samples = self.session.latency_samples
        return sum(samples) / len(samples) if samples else None

    # ── STT & VAD Callbacks ───────────────────────────────────────

    async def _on_stt_final(self, text: str) -> None:
        if self.state == OrchestratorState.INTERRUPTING:
            return
            
        self.buffer.add_stt_text(text)
        self.session.transcript_parts.append({
            "role": "user",
            "text": text,
            "timestamp": time.time(),
        })
        
        # Emit real-time transcript event
        await event_bus.emit(EventType.TRANSCRIPT_PART, {
            "call_sid": self.session.call_sid,
            "role": "user",
            "text": text
        })

    async def _on_stt_interim(self, text: str) -> None:
        """
        Detects speech in progress.
        Triggers an immediate interruption if the AI is currently speaking.
        """
        if (self.state == OrchestratorState.SPEAKING or self.state == OrchestratorState.PROCESSING) and text.strip():
            logger.info("interim_barge_in_detected", text=text)
            self._trigger_interruption()

    async def _on_utterance_end(self) -> None:
        if self.state == OrchestratorState.INTERRUPTING:
            return

        self.vad.handle_speech_stopped()
        self._speech_end_time = time.time()

        if self.buffer.has_stt_text():
            full_text = self.buffer.get_and_clear_stt_text()
            logger.info("utterance_complete", text=full_text[:150])

            self.state = OrchestratorState.PROCESSING
            self.session.status = CallStatus.AI_SPEAKING

            # Track STT latency
            metrics_collector.record_stt_latency(self.session.call_sid, 0)  # Measured at Deepgram level

            self._current_llm_task = asyncio.create_task(
                self._generate_and_speak(full_text)
            )

    async def _on_speech_started(self) -> None:
        self.vad.handle_speech_started()
        self.state = OrchestratorState.LISTENING
        self.session.status = CallStatus.USER_SPEAKING
        self.session.last_activity_timestamp = time.time()

        await event_bus.emit(EventType.USER_SPEAKING, {
            "call_sid": self.session.call_sid,
        })

    async def _on_stt_error(self, error: str) -> None:
        logger.error("stt_service_error", error=error)

    # ── TTS Callbacks ───────────────────────────────────────

    async def _on_tts_audio(self, audio_b64: str) -> None:
        if not self._running or self.state == OrchestratorState.INTERRUPTING:
            return

        if self._speech_end_time and not self._first_audio_time:
            self._first_audio_time = time.time()
            latency = (self._first_audio_time - self._speech_end_time) * 1000
            self.session.latency_samples.append(latency)
            metrics_collector.record_pipeline_latency(self.session.call_sid, latency)
            logger.info("pipeline_latency_ms", latency=round(latency, 1))

        # Enqueue audio instead of awaiting direct send
        await self.playback.enqueue_audio(audio_b64)

    async def _on_tts_started(self) -> None:
        self.state = OrchestratorState.SPEAKING
        self.vad.set_ai_speaking_state(True)
        logger.debug("tts_generation_started")

        await event_bus.emit(EventType.AI_SPEAKING, {
            "call_sid": self.session.call_sid,
        })

    async def _on_tts_complete(self) -> None:
        self.state = OrchestratorState.IDLE
        self._state_lock = asyncio.Lock()
        self.session.status = CallStatus.ACTIVE
        self.vad.set_ai_speaking_state(False)
        self._speech_end_time = None
        self._first_audio_time = None
        logger.debug("tts_generation_finished")

    async def _on_tts_error(self, error: str) -> None:
        logger.error("tts_service_error", error=error)

    # ── Pipeline & Interruption ───────────────────────────────

    def _trigger_interruption(self) -> None:
        """Called by VAD or Interim when barge-in occurs."""
        if self.state == OrchestratorState.INTERRUPTING or self.interrupter.is_interrupting:
            return

        self.state = OrchestratorState.INTERRUPTING
        self.session.interruption_count += 1
        self.session.status = CallStatus.USER_SPEAKING
        
        # Clear both the internal playback queue AND Twilio's audio buffer
        self.playback.clear_queue()
        asyncio.create_task(self._clear_twilio_audio())
        asyncio.create_task(self._execute_interruption())

    async def _execute_interruption(self) -> None:
        """Full interruption sequence with event emission."""
        await self.interrupter.execute_interruption(self._current_llm_task)

        await event_bus.emit(EventType.INTERRUPTION_DETECTED, {
            "call_sid": self.session.call_sid,
            "count": self.session.interruption_count,
        })
        metrics_collector.record_interruption(self.session.call_sid)

        self._speech_end_time = None
        self._first_audio_time = None
        self.state = OrchestratorState.LISTENING

    async def _generate_and_speak_greeting(self) -> None:
        try:
            await asyncio.sleep(0.3)
            self.state = OrchestratorState.PROCESSING
            text_buffer = ""

            try:
                async for chunk in self.conversation_manager.generate_greeting():
                    if not self._running or self.state == OrchestratorState.INTERRUPTING:
                        return

                    text_buffer += chunk
                    if self.buffer.should_flush_to_tts(text_buffer):
                        try:
                            await self.tts.send_text(text_buffer)
                            self.session.ai_transcript_parts.append({
                                "role": "assistant",
                                "text": text_buffer,
                                "timestamp": time.time(),
                            })
                        except Exception as tts_error:
                            logger.error("tts_greeting_send_error", error=str(tts_error))
                            # Store the text even if TTS fails
                            self.session.ai_transcript_parts.append({
                                "role": "assistant",
                                "text": text_buffer,
                                "timestamp": time.time(),
                            })
                        text_buffer = ""

                if text_buffer:
                    try:
                        await self.tts.send_text(text_buffer)
                        self.session.ai_transcript_parts.append({
                            "role": "assistant",
                            "text": text_buffer,
                            "timestamp": time.time(),
                        })
                    except Exception as tts_error:
                        logger.error("tts_final_greeting_error", error=str(tts_error))
                        self.session.ai_transcript_parts.append({
                            "role": "assistant",
                            "text": text_buffer,
                            "timestamp": time.time(),
                        })

                await self.tts.flush()
            except Exception as llm_error:
                logger.error("greeting_llm_error", error=str(llm_error))
                # Store any partial greeting
                if text_buffer:
                    self.session.ai_transcript_parts.append({
                        "role": "assistant",
                        "text": text_buffer,
                        "timestamp": time.time(),
                    })
                # Continue anyway - greeting failure shouldn't drop the call
        except Exception as e:
            logger.error("greeting_failed", error=str(e))

    async def _generate_and_speak(self, user_text: str) -> None:
        try:
            self.state = OrchestratorState.PROCESSING
            text_buffer = ""
            full_response = ""
            llm_start = time.time()

            try:
                async for chunk in self.conversation_manager.process_utterance(user_text):
                    if not self._running or self.state == OrchestratorState.INTERRUPTING:
                        return

                    text_buffer += chunk
                    full_response += chunk

                    if self.buffer.should_flush_to_tts(text_buffer):
                        try:
                            await self.tts.send_text(text_buffer)

                            # Emit real-time AI transcript part
                            await event_bus.emit(EventType.TRANSCRIPT_PART, {
                                "call_sid": self.session.call_sid,
                                "role": "assistant",
                                "text": text_buffer
                            })
                        except Exception as tts_error:
                            logger.error("tts_stream_error", error=str(tts_error))
                            # Fallback: continue with text buffer but don't send to TTS
                            self.session.ai_transcript_parts.append({
                                "role": "assistant",
                                "text": text_buffer,
                                "timestamp": time.time(),
                            })
                            text_buffer = ""
                            continue

                        text_buffer = ""

            except asyncio.CancelledError:
                logger.debug("llm_generation_cancelled_during_stream")
                raise
            except Exception as llm_error:
                logger.error("llm_stream_error", error=str(llm_error))
                # Store partial response if any
                if text_buffer:
                    self.session.ai_transcript_parts.append({
                        "role": "assistant",
                        "text": text_buffer,
                        "timestamp": time.time(),
                    })
                raise

            # Flush remaining text buffer
            if text_buffer:
                try:
                    await self.tts.send_text(text_buffer)
                except Exception as tts_error:
                    logger.error("tts_final_send_error", error=str(tts_error))
                    self.session.ai_transcript_parts.append({
                        "role": "assistant",
                        "text": text_buffer,
                        "timestamp": time.time(),
                    })

            # Flush TTS stream
            try:
                await self.tts.flush()
            except Exception as flush_error:
                logger.error("tts_flush_error", error=str(flush_error))

            # Track LLM latency
            llm_duration = (time.time() - llm_start) * 1000
            metrics_collector.record_llm_latency(self.session.call_sid, llm_duration)

            if full_response:
                self.session.ai_transcript_parts.append({
                    "role": "assistant",
                    "text": full_response,
                    "timestamp": time.time(),
                })

        except asyncio.CancelledError:
            pass
        except Exception as e:
            logger.error("response_pipeline_failed", error=str(e))
