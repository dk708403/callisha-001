"""
Callisha — Usage Tracking
Tracks AI cost metrics per organization.
"""

from database.supabase_client import supabase_manager
from utils.logging import get_logger

logger = get_logger("usage")

def log_call_usage(organization_id: str, duration_seconds: int, llm_tokens: int = 0) -> None:
    """
    Log usage metrics after a call to monitor margins.
    Calculates cost for Twilio, Deepgram, GPT-4o, and ElevenLabs.
    """
    # Rough cost estimates per minute (for internal margin tracking)
    TWILIO_COST_PER_MIN = 0.015
    DEEPGRAM_COST_PER_MIN = 0.004
    ELEVENLABS_COST_PER_MIN = 0.06
    
    minutes = max(1, duration_seconds / 60.0)
    
    estimated_cost_usd = (TWILIO_COST_PER_MIN + DEEPGRAM_COST_PER_MIN + ELEVENLABS_COST_PER_MIN) * minutes
    
    logger.info(
        "usage_logged", 
        org_id=organization_id, 
        duration_sec=duration_seconds, 
        est_cost_usd=round(estimated_cost_usd, 3)
    )
    
    # In production, write to a `usage_metrics` table in Supabase
    if supabase_manager.client:
        try:
            supabase_manager.client.table("usage_metrics").insert({
                "organization_id": organization_id,
                "duration_seconds": duration_seconds,
                "cost_usd": estimated_cost_usd
            }).execute()
        except Exception as e:
            logger.error("usage_db_log_failed", error=str(e))
