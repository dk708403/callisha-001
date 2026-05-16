"""
Callisha — Voice Activity Detection (VAD) Wrapper
Manages state around speech detection and turn-taking.
"""

from typing import Optional, Callable
from utils.logging import get_logger

logger = get_logger("vad")

class VADManager:
    """
    Manages VAD state and logic.
    Currently wraps Deepgram's VAD events but allows for future WebRTC/Silero integration.
    """
    def __init__(self, on_interruption: Callable[[], None]):
        self._is_speaking = False
        self._on_interruption = on_interruption
        self._ai_is_speaking = False

    def handle_speech_started(self) -> None:
        """Called when user starts speaking."""
        self._is_speaking = True
        logger.debug("vad_user_started")
        
        # If AI is currently speaking, this is an interruption
        if self._ai_is_speaking:
            logger.info("vad_interruption_detected")
            self._on_interruption()

    def handle_speech_stopped(self) -> None:
        """Called when user stops speaking."""
        self._is_speaking = False
        logger.debug("vad_user_stopped")

    def set_ai_speaking_state(self, is_speaking: bool) -> None:
        """Update whether the AI is currently playing audio."""
        self._ai_is_speaking = is_speaking

    @property
    def is_user_speaking(self) -> bool:
        return self._is_speaking
