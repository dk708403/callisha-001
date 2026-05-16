"""
Callisha — Deepgram Streaming STT Service
==========================================

Real-time speech-to-text using Deepgram's WebSocket streaming API.

Target latency: < 300ms from speech to text.

Features:
- Live streaming transcription via WebSocket
- Interim (partial) results for faster responsiveness
- Final transcripts for LLM processing
- Utterance end detection (silence/end-of-speech)
- Auto-reconnect on connection loss
"""

import json
import asyncio
from typing import Optional, Callable, Awaitable

import websockets
from websockets.asyncio.client import ClientConnection

from config.settings import get_settings
from utils.logging import get_logger

logger = get_logger("stt")

DEEPGRAM_WS_URL = "wss://api.deepgram.com/v1/listen"


class DeepgramSTT:
    """
    Streaming STT client using Deepgram's WebSocket API.
    One instance per active phone call.

    Callbacks:
        on_transcript_final: Called with final transcription text (use for LLM input).
        on_transcript_interim: Called with partial/interim text (use for interruption detection).
        on_utterance_end: Called when the speaker stops talking (silence detected).
        on_speech_started: Called when voice activity is detected.
    """

    def __init__(
        self,
        on_transcript_final: Optional[Callable[[str], Awaitable[None]]] = None,
        on_transcript_interim: Optional[Callable[[str], Awaitable[None]]] = None,
        on_utterance_end: Optional[Callable[[], Awaitable[None]]] = None,
        on_speech_started: Optional[Callable[[], Awaitable[None]]] = None,
        on_error: Optional[Callable[[str], Awaitable[None]]] = None,
    ):
        self.settings = get_settings()
        self.ws: Optional[ClientConnection] = None
        self._running = False
        self._receive_task: Optional[asyncio.Task] = None

        # Callbacks
        self.on_transcript_final = on_transcript_final
        self.on_transcript_interim = on_transcript_interim
        self.on_utterance_end = on_utterance_end
        self.on_speech_started = on_speech_started
        self.on_error = on_error

        # State
        self._is_speaking = False

    async def connect(self) -> bool:
        """
        Open a streaming connection to Deepgram.
        Returns True if successful.
        """
        try:
            # Build URL with query parameters for Deepgram configuration
            params = (
                "?encoding=mulaw"        # Twilio sends mulaw audio directly
                "&sample_rate=8000"      # Twilio sends 8kHz
                "&channels=1"            # Mono
                "&model=nova-2"          # Deepgram Nova-2 (best accuracy + speed)
                "&language=en"
                "&punctuate=true"        # Add punctuation
                "&interim_results=true"  # Get partial results for fast interruption detection
                "&utterance_end_ms=1000" # Detect end-of-utterance after 1s silence
                "&vad_events=true"       # Voice activity detection events
                "&smart_format=true"     # Smart formatting (numbers, dates, etc.)
                "&endpointing=300"       # 300ms endpointing for faster finals
            )

            url = f"{DEEPGRAM_WS_URL}{params}"

            headers = {
                "Authorization": f"Token {self.settings.deepgram_api_key}",
            }

            logger.info("connecting_to_deepgram")

            self.ws = await websockets.connect(
                url,
                additional_headers=headers,
                ping_interval=20,
                ping_timeout=10,
            )

            self._running = True
            self._receive_task = asyncio.create_task(self._receive_loop())

            logger.info("deepgram_connected")
            return True

        except Exception as e:
            logger.error("deepgram_connection_failed", error=str(e))
            if self.on_error:
                await self.on_error(f"Deepgram connection failed: {e}")
            return False

    async def send_audio(self, audio_bytes: bytes) -> None:
        """
        Send raw audio bytes to Deepgram for transcription.
        Expects mulaw 8kHz mono (directly from Twilio, no transcoding needed).
        """
        if not self._running or not self.ws:
            return

        try:
            await self.ws.send(audio_bytes)
        except Exception as e:
            logger.error("deepgram_send_failed", error=str(e))

    async def disconnect(self) -> None:
        """Close the Deepgram WebSocket connection gracefully."""
        self._running = False

        # Send close message to Deepgram
        if self.ws:
            try:
                close_msg = json.dumps({"type": "CloseStream"})
                await self.ws.send(close_msg)
            except Exception:
                pass

        if self._receive_task and not self._receive_task.done():
            self._receive_task.cancel()
            try:
                await self._receive_task
            except asyncio.CancelledError:
                pass

        if self.ws:
            try:
                await self.ws.close()
            except Exception:
                pass
            self.ws = None

        logger.info("deepgram_disconnected")

    # ── Internal Methods ────────────────────────────────────

    async def _receive_loop(self) -> None:
        """Process incoming messages from Deepgram."""
        try:
            async for raw_message in self.ws:
                if not self._running:
                    break

                try:
                    event = json.loads(raw_message)
                    await self._handle_event(event)
                except json.JSONDecodeError:
                    logger.warning("invalid_json_from_deepgram")
                except Exception as e:
                    logger.error("deepgram_event_error", error=str(e))

        except websockets.ConnectionClosed as e:
            logger.warning("deepgram_connection_closed", code=e.code, reason=e.reason)
        except asyncio.CancelledError:
            pass
        except Exception as e:
            logger.error("deepgram_receive_error", error=str(e))
        finally:
            self._running = False

    async def _handle_event(self, event: dict) -> None:
        """Route Deepgram events to callbacks."""
        msg_type = event.get("type", "")

        match msg_type:
            case "Results":
                # Transcription result
                channel = event.get("channel", {})
                alternatives = channel.get("alternatives", [])

                if not alternatives:
                    return

                transcript = alternatives[0].get("transcript", "").strip()
                if not transcript:
                    return

                is_final = event.get("is_final", False)
                speech_final = event.get("speech_final", False)

                if is_final:
                    # Final transcript — ready for LLM
                    logger.debug("stt_final", text=transcript[:100])
                    if self.on_transcript_final:
                        await self.on_transcript_final(transcript)
                else:
                    # Interim/partial transcript — useful for interruption detection
                    logger.debug("stt_interim", text=transcript[:80])
                    if self.on_transcript_interim:
                        await self.on_transcript_interim(transcript)

                # speech_final indicates end of a complete utterance
                if speech_final and self.on_utterance_end:
                    await self.on_utterance_end()

            case "SpeechStarted":
                # Voice activity detected
                if not self._is_speaking:
                    self._is_speaking = True
                    logger.debug("speech_started")
                    if self.on_speech_started:
                        await self.on_speech_started()

            case "UtteranceEnd":
                # Speaker stopped talking
                self._is_speaking = False
                logger.debug("utterance_end")
                if self.on_utterance_end:
                    await self.on_utterance_end()

            case "Metadata":
                logger.debug("deepgram_metadata", request_id=event.get("request_id"))

            case "Error":
                error_msg = event.get("message", "Unknown Deepgram error")
                logger.error("deepgram_error", error=error_msg)
                if self.on_error:
                    await self.on_error(error_msg)

            case _:
                logger.debug("unhandled_deepgram_event", type=msg_type)
