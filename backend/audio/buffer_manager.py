"""
Callisha — Buffer Manager
Accumulates transcript parts and handles LLM response chunking.
"""

from typing import List
from utils.logging import get_logger

logger = get_logger("buffer_manager")

class BufferManager:
    """Manages text buffers for STT input and LLM output chunking."""
    
    def __init__(self):
        self._stt_buffer: List[str] = []

    def add_stt_text(self, text: str) -> None:
        """Add final transcript text to the buffer."""
        self._stt_buffer.append(text)

    def get_and_clear_stt_text(self) -> str:
        """Get all buffered text and clear the buffer."""
        text = " ".join(self._stt_buffer).strip()
        self._stt_buffer.clear()
        return text

    def has_stt_text(self) -> bool:
        """Check if there is accumulated text."""
        return len(self._stt_buffer) > 0

    def clear(self) -> None:
        """Clear all buffers (e.g., on interruption)."""
        self._stt_buffer.clear()

    @staticmethod
    def is_sentence_boundary(text: str) -> bool:
        """
        Check if text ends at a natural sentence boundary.
        Used for chunking LLM output into TTS-friendly segments.
        """
        text = text.strip()
        if not text:
            return False

        # Natural sentence endings
        if text[-1] in ".!?":
            return True

        # Comma or semicolon with enough text (clause boundary)
        if text[-1] in ",;:" and len(text) > 30:
            return True

        # Long text without punctuation — force a chunk
        if len(text) > 80:
            return True

        return False

    @staticmethod
    def should_flush_to_tts(text: str) -> bool:
        """
        Aggressive chunking for Fragment-to-Speech (FTS).
        Detects if we have enough tokens to start generating audio 
        without waiting for a full sentence.
        """
        text = text.strip()
        if not text:
            return False

        # 1. Any punctuation at the end is a good break point
        if text[-1] in ".!?;:":
            return True

        # 2. Comma after a reasonable number of characters
        if text[-1] == "," and len(text) > 20:
            return True

        # 3. If no punctuation but we have enough words (approx 15-20 words)
        # 100 characters is usually enough for a natural sounding phrase
        if len(text) > 100:
            return True

        return False
