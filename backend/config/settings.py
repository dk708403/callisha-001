"""
Callisha AI Voice Receptionist — Configuration
Centralized settings using Pydantic Settings with .env support.

Architecture: Twilio → FastAPI → Deepgram STT → GPT-4o → ElevenLabs TTS → Caller
"""

from pydantic_settings import BaseSettings
from pydantic import Field
from functools import lru_cache


class Settings(BaseSettings):
    """Application settings loaded from environment variables."""

    # ── Server ──────────────────────────────────────────────
    host: str = Field(default="0.0.0.0", description="Server host")
    port: int = Field(default=8000, description="Server port")
    debug: bool = Field(default=False, description="Debug mode")
    log_level: str = Field(default="INFO", description="Log level")
    server_public_url: str = Field(default="http://localhost:8000", description="Public URL for webhooks")
    environment: str = Field(default="development", description="Current environment (development, staging, production)")

    # ── OpenAI (LLM Brain — GPT-4o) ────────────────────────
    openai_api_key: str = Field(default="", description="OpenAI API key")
    llm_model: str = Field(default="gpt-4o", description="LLM model for conversation")
    openai_extraction_model: str = Field(default="gpt-4o-mini", description="Model for post-call extraction")

    # ── Deepgram (Speech-to-Text) ───────────────────────────
    deepgram_api_key: str = Field(default="", description="Deepgram API key for STT")
    deepgram_model: str = Field(default="nova-2", description="Deepgram model")
    deepgram_language: str = Field(default="en", description="Deepgram language")
    deepgram_utterance_end_ms: int = Field(default=1000, description="Silence ms before utterance end")
    deepgram_endpointing_ms: int = Field(default=300, description="Endpointing threshold ms")

    # ── ElevenLabs (Text-to-Speech) ─────────────────────────
    elevenlabs_api_key: str = Field(default="", description="ElevenLabs API key")
    elevenlabs_voice_id: str = Field(default="21m00Tcm4TlvDq8ikWAM", description="ElevenLabs voice ID (default: Rachel)")
    elevenlabs_model_id: str = Field(default="eleven_turbo_v2_5", description="ElevenLabs model (turbo for low latency)")
    elevenlabs_stability: float = Field(default=0.5, description="Voice stability (0-1)")
    elevenlabs_similarity_boost: float = Field(default=0.75, description="Voice similarity boost (0-1)")
    elevenlabs_speed: float = Field(default=1.0, description="Speech speed multiplier")

    # ── Twilio ──────────────────────────────────────────────
    twilio_account_sid: str = Field(default="", description="Twilio Account SID")
    twilio_auth_token: str = Field(default="", description="Twilio Auth Token")
    twilio_phone_number: str = Field(default="", description="Twilio phone number")

    # ── Supabase ────────────────────────────────────────────
    supabase_url: str = Field(default="", description="Supabase project URL")
    supabase_key: str = Field(default="", description="Supabase anon key")
    supabase_service_key: str = Field(default="", description="Supabase service role key")

    # ── n8n ─────────────────────────────────────────────────
    n8n_base_url: str = Field(default="http://localhost:5678", description="n8n base URL")
    n8n_webhook_call_ended: str = Field(default="http://localhost:5678/webhook/call-ended")
    n8n_webhook_appointment: str = Field(default="http://localhost:5678/webhook/appointment-booked")
    n8n_webhook_missed_call: str = Field(default="http://localhost:5678/webhook/missed-call")

    # ── Infrastructure (Redis / Sentry) ─────────────────────
    redis_url: str = Field(default="redis://localhost:6379/0", description="Redis connection URL")
    sentry_dsn: str = Field(default="", description="Sentry DSN for error monitoring")

    model_config = {
        "env_file": ".env",
        "env_file_encoding": "utf-8",
        "case_sensitive": False,
    }


@lru_cache()
def get_settings() -> Settings:
    """Cached settings instance — loaded once."""
    return Settings()
