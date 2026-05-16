"""
Callisha — Twilio Call Status Webhooks
Handles Twilio status callbacks (ringing, answered, completed).
"""

from fastapi import APIRouter, Request, Response
from database.supabase_client import supabase_manager
from utils.logging import get_logger

logger = get_logger("twilio_status")
router = APIRouter(prefix="/twilio", tags=["twilio"])

@router.post("/status")
async def handle_call_status(request: Request):
    """Twilio Call Status Webhook (asynchronous updates)."""
    form_data = await request.form()
    
    call_sid = form_data.get("CallSid")
    status = form_data.get("CallStatus")
    duration = form_data.get("CallDuration", 0)
    
    logger.info("call_status_update", call_sid=call_sid, status=status, duration=duration)
    
    if status in ["completed", "failed", "busy", "no-answer", "canceled"]:
        # Update final status in Supabase if needed
        pass
        
    return Response(status_code=200)
