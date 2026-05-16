"""
Callisha — Audio Transcoding
Handles conversion between Twilio's mulaw/8kHz and OpenAI's PCM16/24kHz formats.
"""

import base64
import audioop
from utils.logging import get_logger

logger = get_logger("audio")


def mulaw_to_pcm16(mulaw_b64: str) -> bytes:
    """
    Convert Twilio mulaw (base64, 8kHz, mono) to PCM16 (raw bytes, 24kHz, mono).
    
    Pipeline: base64 decode → mulaw→PCM16 → 8kHz→24kHz
    """
    try:
        # Decode base64
        mulaw_bytes = base64.b64decode(mulaw_b64)

        # Convert mulaw to PCM16 (16-bit linear)
        pcm_8k = audioop.ulaw2lin(mulaw_bytes, 2)

        # Resample 8kHz → 24kHz (OpenAI Realtime expects 24kHz)
        pcm_24k, _ = audioop.ratecv(pcm_8k, 2, 1, 8000, 24000, None)

        return pcm_24k
    except Exception as e:
        logger.error("mulaw_to_pcm16_failed", error=str(e))
        return b""


def pcm16_to_mulaw(pcm16_bytes: bytes) -> str:
    """
    Convert OpenAI PCM16 (raw bytes, 24kHz, mono) to Twilio mulaw (base64, 8kHz, mono).
    
    Pipeline: 24kHz→8kHz → PCM16→mulaw → base64 encode
    """
    try:
        # Resample 24kHz → 8kHz (Twilio expects 8kHz)
        pcm_8k, _ = audioop.ratecv(pcm16_bytes, 2, 1, 24000, 8000, None)

        # Convert PCM16 to mulaw
        mulaw_bytes = audioop.lin2ulaw(pcm_8k, 2)

        # Base64 encode for Twilio
        return base64.b64encode(mulaw_bytes).decode("utf-8")
    except Exception as e:
        logger.error("pcm16_to_mulaw_failed", error=str(e))
        return ""


def pcm16_bytes_to_base64(pcm16_bytes: bytes) -> str:
    """Encode raw PCM16 bytes to base64 for OpenAI Realtime API."""
    return base64.b64encode(pcm16_bytes).decode("utf-8")


def base64_to_pcm16_bytes(b64_string: str) -> bytes:
    """Decode base64 string to raw PCM16 bytes from OpenAI Realtime API."""
    return base64.b64decode(b64_string)
