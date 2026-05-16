"""
Callisha — Twilio Incoming Calls Webhook
Handles the initial TwiML response for inbound calls.
"""

from fastapi import APIRouter, Request, Response
from twilio.twiml.voice_response import VoiceResponse, Connect
from config.settings import get_settings
from utils.logging import get_logger
from services.routing_service import routing_service
from services.session_manager import session_manager
from utils.security import validate_twilio_request

logger = get_logger("twilio")
router = APIRouter(prefix="/twilio", tags=["twilio"])

@router.post("/voice")
async def handle_incoming_call(request: Request):
    """
    Twilio Voice Webhook.
    Validates signature and routes to the correct agent.
    """
    # 1. Security Check: Validate Twilio Signature
    await validate_twilio_request(request)

    settings = get_settings()
    form_data = await request.form()
    
    call_sid = form_data.get("CallSid", "unknown")
    caller = form_data.get("From", "unknown")
    called = form_data.get("To", "unknown")
    
    logger.info("incoming_call", call_sid=call_sid, caller=caller, called=called)

    # 2. Routing: Resolve Agent Config
    agent_config = await routing_service.resolve_agent_for_number(called)
    
    # 3. Session Initialization (Pre-cache in SessionManager)
    session_manager.create_session(
        call_sid=call_sid,
        caller_number=caller,
        called_number=called,
        agent_config=agent_config
    )

    response = VoiceResponse()
    
    # 1. Provide a short initial pause (helps with connection latency)
    response.pause(length=1)
    
    # 2. Connect to the WebSocket stream
    connect = Connect()
    connect.stream(
        url=f"wss://{settings.server_public_url.replace('https://', '').replace('http://', '')}/ws/media-stream",
        track="inbound_and_outbound"
    )
    response.append(connect)

    return Response(content=str(response), media_type="application/xml")
