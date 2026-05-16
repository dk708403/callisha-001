"""
Callisha — Twilio Call Manager
Service for interacting with the Twilio REST API to modify active calls.
"""

from twilio.rest import Client
from config.settings import get_settings
from utils.logging import get_logger

logger = get_logger("twilio_manager")

def transfer_active_call(call_sid: str, transfer_number: str) -> bool:
    """
    Interrupt an active Twilio media stream and redirect the call to a human number.
    Used for emergency escalation and human handoffs.
    """
    settings = get_settings()
    
    if not settings.twilio_account_sid or not settings.twilio_auth_token:
        logger.error("twilio_credentials_missing_for_transfer")
        return False
        
    try:
        client = Client(settings.twilio_account_sid, settings.twilio_auth_token)
        
        # TwiML to execute on the active call (overrides current stream)
        twiml = f"""
        <Response>
            <Say voice="alice">Please hold while I transfer your call to our front desk.</Say>
            <Dial>{transfer_number}</Dial>
        </Response>
        """
        
        call = client.calls(call_sid).update(twiml=twiml)
        logger.info("call_transferred", call_sid=call_sid, status=call.status)
        return True
        
    except Exception as e:
        logger.error("call_transfer_failed", error=str(e))
        return False


def end_active_call(call_sid: str) -> bool:
    """End a call programmatically via REST API."""
    settings = get_settings()
    try:
        client = Client(settings.twilio_account_sid, settings.twilio_auth_token)
        client.calls(call_sid).update(status='completed')
        logger.info("call_ended_programmatically", call_sid=call_sid)
        return True
    except Exception as e:
        logger.error("call_end_failed", error=str(e))
        return False
