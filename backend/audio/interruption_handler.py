"""
Callisha — Interruption Handler
Manages the logic to halt LLM and TTS immediately.
"""

import asyncio
from typing import Optional
from utils.logging import get_logger

logger = get_logger("interruption_handler")

class InterruptionHandler:
    """Handles the complex flow of stopping generation during a barge-in."""

    def __init__(self, llm_brain, tts_client, buffer_manager):
        self.llm = llm_brain
        self.tts = tts_client
        self.buffer = buffer_manager
        self._is_interrupting = False

    @property
    def is_interrupting(self) -> bool:
        return self._is_interrupting

    async def execute_interruption(self, current_llm_task: Optional[asyncio.Task]) -> None:
        """
        Execute full interruption sequence.
        1. Set flag
        2. Cancel LLM
        3. Interrupt TTS
        4. Clear buffers
        """
        if self._is_interrupting:
            return

        self._is_interrupting = True
        logger.info("executing_interruption")

        # 1. Cancel LLM generation
        if current_llm_task and not current_llm_task.done():
            self.llm.cancel_generation()
            current_llm_task.cancel()
            try:
                await current_llm_task
            except asyncio.CancelledError:
                pass

        # 2. Interrupt TTS (closes and reconnects)
        await self.tts.interrupt()

        # 3. Clear transcript buffer
        self.buffer.clear()

        self._is_interrupting = False
        logger.debug("interruption_complete")
