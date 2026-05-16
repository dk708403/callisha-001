"""
Callisha — Playback Manager
Manages the audio queue and streaming to the caller.
"""

import asyncio
from typing import Optional, Callable, Awaitable
from utils.logging import get_logger

logger = get_logger("playback")

class PlaybackManager:
    """
    Manages the queue of audio chunks going to Twilio.
    Allows for immediate clearing of the queue on interruption.
    """

    def __init__(self, send_audio_callback: Callable[[str], Awaitable[None]]):
        self._send_audio = send_audio_callback
        self._queue: asyncio.Queue = asyncio.Queue()
        self._worker_task: Optional[asyncio.Task] = None
        self._running = False

    def start(self) -> None:
        """Start the playback worker."""
        if self._running:
            return
        self._running = True
        self._worker_task = asyncio.create_task(self._playback_loop())

    async def stop(self) -> None:
        """Stop the playback worker."""
        self._running = False
        self.clear_queue()
        if self._worker_task:
            self._worker_task.cancel()
            try:
                await self._worker_task
            except asyncio.CancelledError:
                pass

    async def enqueue_audio(self, mulaw_b64: str) -> None:
        """Add audio chunk to playback queue."""
        if self._running:
            await self._queue.put(mulaw_b64)

    def clear_queue(self) -> None:
        """Instantly clear all pending audio chunks (for interruption)."""
        while not self._queue.empty():
            try:
                self._queue.get_nowait()
                self._queue.task_done()
            except asyncio.QueueEmpty:
                break
        logger.debug("playback_queue_cleared")

    async def _playback_loop(self) -> None:
        """Continuously send audio from queue to caller."""
        try:
            while self._running:
                chunk = await self._queue.get()
                try:
                    await self._send_audio(chunk)
                except Exception as e:
                    logger.error("playback_failed", error=str(e))
                finally:
                    self._queue.task_done()
        except asyncio.CancelledError:
            pass
