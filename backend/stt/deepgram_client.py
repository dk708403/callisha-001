"""
Callisha — Deepgram Streaming STT Client
Real-time speech-to-text via Deepgram's WebSocket API.

Key design:
- Accepts raw mulaw audio from Twilio (no transcoding needed)
- Sends interim + final transcripts via callbacks
- Emits SpeechStarted events for interruption detection
- Emits UtteranceEnd for turn completion detection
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
    Streaming STT client. One instance per active call.
    Accepts raw mulaw/8kHz bytes from Twilio and produces text transcripts.
    """

    def __init__(
        self,
        on_transcript: Optional[Callable[[str, bool], Awaitable[None]]] = None,
        on_speech_started: Optional[Callable[[], Awaitable[None]]] = None,
        on_utterance_end: Optional[Callable[[str], Awaitable[None]]] = None,
    ):
        self.settings = get_settings()
        self.ws: Optional[ClientConnection] = None
        self._running = False
        self._receive_task: Optional[asyncio.Task] = None
        self._keepalive_task: Optional[asyncio.Task] = None

        self.on_transcript = on_transcript
        self.on_speech_started = on_speech_started
        self.on_utterance_end = on_utterance_end

        self._utterance_buffer: list[str] = []

    async def connect(self) -> bool:
        """Connect to Deepgram streaming API."""
        try:
            params = (
                f"?encoding=mulaw"
                f"&sample_rate=8000"
                f"&channels=1"
                f"&model={self.settings.deepgram_model}"
                f"&language={self.settings.deepgram_language}"
                f"&punctuate=true"
                f"&interim_results=true"
                f"&utterance_end_ms={self.settings.deepgram_utterance_end_ms}"
                f"&vad_events=true"
                f"&endpointing={self.settings.deepgram_endpointing_ms}"
                f"&smart_format=true"
            )
            url = f"{DEEPGRAM_WS_URL}{params}"
            headers = {"Authorization": f"Token {self.settings.deepgram_api_key}"}

            self.ws = await websockets.connect(
                url, additional_headers=headers, ping_interval=20, ping_timeout=10,
            )
            self._running = True
            self._receive_task = asyncio.create_task(self._receive_loop())
            self._keepalive_task = asyncio.create_task(self._keepalive_loop())
            logger.info("deepgram_connected", model=self.settings.deepgram_model)
            return True
        except Exception as e:
            logger.error("deepgram_connection_failed", error=str(e))
            return False

    async def send_audio(self, mulaw_bytes: bytes) -> None:
        """Send raw mulaw audio bytes to Deepgram."""
        if self._running and self.ws:
            try:
                await self.ws.send(mulaw_bytes)
            except Exception as e:
                logger.error("deepgram_send_failed", error=str(e))

    async def disconnect(self) -> None:
        """Close the Deepgram connection."""
        self._running = False
        if self._keepalive_task and not self._keepalive_task.done():
            self._keepalive_task.cancel()
        if self._receive_task and not self._receive_task.done():
            self._receive_task.cancel()
        if self.ws:
            try:
                await self.ws.send(json.dumps({"type": "CloseStream"}))
                await self.ws.close()
            except Exception:
                pass
            self.ws = None
        logger.info("deepgram_disconnected")

    def clear_utterance_buffer(self) -> None:
        """Clear accumulated utterance text (after interruption)."""
        self._utterance_buffer.clear()

    async def _receive_loop(self) -> None:
        try:
            async for raw in self.ws:
                if not self._running:
                    break
                try:
                    event = json.loads(raw)
                    await self._handle_event(event)
                except json.JSONDecodeError:
                    pass
                except Exception as e:
                    logger.error("deepgram_event_error", error=str(e))
        except websockets.ConnectionClosed:
            logger.warning("deepgram_connection_closed")
        except asyncio.CancelledError:
            pass
        except Exception as e:
            logger.error("deepgram_receive_error", error=str(e))

    async def _handle_event(self, event: dict) -> None:
        event_type = event.get("type", "")

        if event_type == "Results":
            channel = event.get("channel", {})
            alternatives = channel.get("alternatives", [])
            if not alternatives:
                return
            transcript = alternatives[0].get("transcript", "").strip()
            is_final = event.get("is_final", False)
            speech_final = event.get("speech_final", False)

            if transcript:
                if self.on_transcript:
                    await self.on_transcript(transcript, is_final)
                if is_final:
                    self._utterance_buffer.append(transcript)
                if speech_final and self._utterance_buffer:
                    full_text = " ".join(self._utterance_buffer)
                    self._utterance_buffer.clear()
                    if self.on_utterance_end:
                        await self.on_utterance_end(full_text)

        elif event_type == "SpeechStarted":
            logger.debug("speech_started")
            if self.on_speech_started:
                await self.on_speech_started()

        elif event_type == "UtteranceEnd":
            if self._utterance_buffer:
                full_text = " ".join(self._utterance_buffer)
                self._utterance_buffer.clear()
                if self.on_utterance_end:
                    await self.on_utterance_end(full_text)

        elif event_type == "Error":
            logger.error("deepgram_error", message=event.get("message"))

    async def _keepalive_loop(self) -> None:
        try:
            while self._running:
                await asyncio.sleep(8)
                if self.ws and self._running:
                    await self.ws.send(json.dumps({"type": "KeepAlive"}))
        except asyncio.CancelledError:
            pass
        except Exception:
            pass
