"""
Callisha — Supabase Database Client
Provides an async interface for logging calls, transcripts, and appointments.
"""

from typing import Optional, Dict, Any
from supabase import create_client, Client
from config.settings import get_settings
from utils.logging import get_logger

logger = get_logger("database")

class SupabaseManager:
    def __init__(self):
        self.settings = get_settings()
        self.client: Optional[Client] = None
        
        if self.settings.supabase_url and self.settings.supabase_service_key:
            try:
                self.client = create_client(
                    self.settings.supabase_url,
                    self.settings.supabase_service_key
                )
                logger.info("supabase_client_initialized")
            except Exception as e:
                logger.error("supabase_init_failed", error=str(e))
        else:
            logger.warning("supabase_credentials_missing_db_logging_disabled")

    def log_call_start(self, call_sid: str, caller_number: str, called_number: str) -> bool:
        """Create a new call record when a call begins."""
        if not self.client:
            return False
            
        try:
            data = {
                "call_sid": call_sid,
                "caller_number": caller_number,
                "called_number": called_number,
                "status": "in-progress"
            }
            self.client.table("calls").insert(data).execute()
            return True
        except Exception as e:
            logger.error("supabase_log_call_start_failed", error=str(e))
            return False

    def update_call_end(self, call_sid: str, duration: float, transcript: str, summary: str, entities: Dict[str, Any], knowledge_sources: list[dict] = None) -> bool:
        """Update call record with final transcript and extracted data."""
        if not self.client:
            return False
            
        try:
            data = {
                "status": "completed",
                "duration_seconds": int(duration),
                "transcript": transcript,
                "call_summary": summary,
                "customer_intent": entities.get("intent"),
                "booking_status": "booked" if entities.get("calendar_event_id") else "none",
                "knowledge_sources": knowledge_sources or [],
                "ended_at": "now()"
            }
            self.client.table("calls").update(data).eq("call_sid", call_sid).execute()
            return True
        except Exception as e:
            logger.error("supabase_update_call_failed", error=str(e))
            return False

    def get_recent_calls(self, limit: int = 50) -> list:
        """Fetch recent call logs."""
        if not self.client:
            # MVP fallback data if DB is disconnected
            return [
                {
                    "id": "mock_1",
                    "created_at": "2026-05-15T10:42:00Z",
                    "caller_number": "+1 (555) 019-1432",
                    "duration_seconds": 134,
                    "customer_intent": "Booking",
                    "status": "completed",
                    "booking_status": "booked"
                },
                {
                    "id": "mock_2",
                    "created_at": "2026-05-15T09:15:00Z",
                    "caller_number": "+1 (555) 019-8871",
                    "duration_seconds": 65,
                    "customer_intent": "FAQ (Location)",
                    "status": "completed",
                    "booking_status": "none"
                }
            ]
        try:
            res = self.client.table("calls").select("*").order("created_at", desc=True).limit(limit).execute()
            return res.data
        except Exception as e:
            logger.error("supabase_fetch_calls_failed", error=str(e))
            return []

supabase_manager = SupabaseManager()

# Standalone functions for convenience
def save_call_record(call_sid: str, caller_number: str, called_number: str) -> bool:
    return supabase_manager.log_call_start(call_sid, caller_number, called_number)

def save_transcript(call_sid: str, transcript: str) -> bool:
    # Assuming update_call_end handles transcript
    return True  # Placeholder

def save_appointment(call_sid: str, appointment_data: Dict[str, Any]) -> bool:
    # Placeholder
    return True

def save_extracted_info(call_sid: str, entities: Dict[str, Any]) -> bool:
    # Placeholder
    return True
