"""
Callisha — ElevenLabs Streaming TTS Service
=============================================

Converts AI text responses into high-quality voice audio
using ElevenLabs' streaming text-to-speech API.

Target latency: < 400ms from text to first audio chunk.

Architecture:
- Uses ElevenLabs streaming WebSocket API for lowest latency
- Sends text in chunks (sentence-level) as they arrive from LLM
- Receives audio chunks progressively and forwards to caller
- Supports flush/interrupt for barge-in handling

Output format: mulaw 8kHz mono (directly compatible with Twilio, no transcoding)
"""

import json
import asyncio
import time
import base64
from typing import Optional, Callable, Awaitable

import websockets
from websockets.asyncio.client import ClientConnection

from config.settings import get_settings
from utils.logging import get_logger

logger = get_logger("tts")

ELEVENLABS_WS_URL = "wss://api.elevenlabs.io/v1/text-to-speech/{voice_id}/stream-input"


class ElevenLabsTTS:
    """
    Streaming TTS client using ElevenLabs WebSocket API.
    One instance per active phone call.

    Flow:
    1. Connect to ElevenLabs WebSocket
    2. Send text chunks as they arrive from LLM
    3. Receive audio chunks and forward to Twilio
    4. Flush when LLM response is complete
    5. Interrupt (close + reconnect) on barge-in

    Callbacks:
        on_audio_chunk: Called with base64-encoded mulaw audio ready for Twilio.
        on_generation_started: Called when TTS starts producing audio.
        on_generation_complete: Called when all audio for current text is done.
    """

    def __init__(
        self,
        on_audio_chunk: Optional[Callable[[str], Awaitable[None]]] = None,
        on_generation_started: Optional[Callable[[], Awaitable[None]]] = None,
        on_generation_complete: Optional[Callable[[], Awaitable[None]]] = None,
        on_error: Optional[Callable[[str], Awaitable[None]]] = None,
    ):
        self.settings = get_settings()
        self.ws: Optional[ClientConnection] = None
        self._running = False
        self._receive_task: Optional[asyncio.Task] = None

        # Callbacks
        self.on_audio_chunk = on_audio_chunk
        self.on_generation_started = on_generation_started
        self.on_generation_complete = on_generation_complete
        self.on_error = on_error

        # State
        self._first_audio_received = False
        self._generation_active = False
        self._last_text_send_time: Optional[float] = None

    async def connect(self) -> bool:
        """
        Open a streaming WebSocket connection to ElevenLabs TTS.
        Returns True if successful.
        """
        try:
            voice_id = self.settings.elevenlabs_voice_id
            url = ELEVENLABS_WS_URL.format(voice_id=voice_id)

            # Add query parameters
            params = (
                f"?model_id={self.settings.elevenlabs_model_id}"
                f"&output_format=ulaw_8000"  # mulaw 8kHz — directly Twilio-compatible!
            )

            logger.info(
                "connecting_to_elevenlabs",
                voice_id=voice_id,
                model=self.settings.elevenlabs_model_id,
            )

            self.ws = await websockets.connect(
                f"{url}{params}",
                ping_interval=20,
                ping_timeout=10,
            )

            self._running = True

            # Send the initial BOS (Beginning of Stream) message
            bos_message = {
                "text": " ",  # ElevenLabs requires an initial text to start the stream
                "voice_settings": {
                    "stability": self.settings.elevenlabs_stability,
                    "similarity_boost": self.settings.elevenlabs_similarity_boost,
                    "speed": self.settings.elevenlabs_speed,
                },
                "xi_api_key": self.settings.elevenlabs_api_key,
            }
            await self.ws.send(json.dumps(bos_message))

            # Start receiving audio in background
            self._receive_task = asyncio.create_task(self._receive_loop())

            logger.info("elevenlabs_connected", voice_id=voice_id)
            return True

        except Exception as e:
            logger.error("elevenlabs_connection_failed", error=str(e))
            if self.on_error:
                await self.on_error(f"ElevenLabs connection failed: {e}")
            return False

    async def send_text(self, text: str) -> None:
        """
        Send a text chunk to ElevenLabs for TTS generation.
        Call this progressively as LLM tokens arrive.

        For best results, send complete sentences or natural phrases.
        """
        if not self._running or not self.ws:
            return

        try:
            if not self._last_text_send_time:
                self._last_text_send_time = time.time()
                
            message = {
                "text": text,
                "try_trigger_generation": True,  # Try to start generating immediately
            }
            await self.ws.send(json.dumps(message))
            logger.debug("tts_text_sent", text_length=len(text))
        except Exception as e:
            logger.error("tts_send_failed", error=str(e))

    async def flush(self) -> None:
        """
        Signal end of text input — flush remaining audio.
        Call this when the LLM has finished generating the full response.
        """
        if not self._running or not self.ws:
            return

        try:
            flush_message = {
                "text": "",  # Empty string signals flush/EOS
            }
            await self.ws.send(json.dumps(flush_message))
            logger.debug("tts_flushed")
        except Exception as e:
            logger.error("tts_flush_failed", error=str(e))

    async def interrupt(self) -> None:
        """
        Interrupt current TTS generation (for barge-in handling).
        Disconnects and immediately reconnects for the next utterance.
        """
        logger.debug("tts_interrupting")
        self._generation_active = False
        self._first_audio_received = False

        # Close current connection
        await self._close_connection()

        # Reconnect immediately for next response
        await self.connect()

    async def disconnect(self) -> None:
        """Close the ElevenLabs connection gracefully."""
        self._running = False
        await self._close_connection()
        logger.info("elevenlabs_disconnected")

    async def _close_connection(self) -> None:
        """Internal: close WebSocket and cancel receive task."""
        self._running = False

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

    # ── Internal Methods ────────────────────────────────────

    async def _receive_loop(self) -> None:
        """Process incoming audio chunks from ElevenLabs."""
        try:
            async for raw_message in self.ws:
                if not self._running:
                    break

                try:
                    event = json.loads(raw_message)
                    await self._handle_event(event)
                except json.JSONDecodeError:
                    logger.warning("invalid_json_from_elevenlabs")
                except Exception as e:
                    logger.error("elevenlabs_event_error", error=str(e))

        except websockets.ConnectionClosed as e:
            logger.warning("elevenlabs_connection_closed", code=e.code, reason=e.reason)
        except asyncio.CancelledError:
            pass
        except Exception as e:
            logger.error("elevenlabs_receive_error", error=str(e))
        finally:
            self._running = False

    async def _handle_event(self, event: dict) -> None:
        """Handle events from ElevenLabs WebSocket."""
        audio_b64 = event.get("audio")
        is_final = event.get("isFinal", False)
        alignment = event.get("alignment")

        if audio_b64:
            # Audio chunk received — forward to caller
            if not self._first_audio_received:
                self._first_audio_received = True
                self._generation_active = True
                
                if self._last_text_send_time:
                    latency = (time.time() - self._last_text_send_time) * 1000
                    logger.info("tts_first_audio_latency_ms", latency=round(latency, 1))
                    self._last_text_send_time = None
                
                logger.debug("tts_first_audio_received")
                if self.on_generation_started:
                    await self.on_generation_started()

            if self.on_audio_chunk:
                # Audio is already in mulaw 8kHz format (we requested ulaw_8000)
                # Pass directly — no transcoding needed!
                await self.on_audio_chunk(audio_b64)

        if is_final:
            # All audio for this text has been generated
            self._generation_active = False
            self._first_audio_received = False
            logger.debug("tts_generation_complete")
            if self.on_generation_complete:
                await self.on_generation_complete()

        # Handle error responses
        if "error" in event:
            error_msg = event.get("message", str(event.get("error")))
            logger.error("elevenlabs_tts_error", error=error_msg)
            if self.on_error:
                await self.on_error(error_msg)

    @property
    def is_generating(self) -> bool:
        """Whether TTS is currently producing audio."""
        return self._generation_active
