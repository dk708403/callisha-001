"""
Callisha — Production Security Layers
====================================
Implements Twilio signature validation and request authentication.
Prevents spoofing and unauthorized infrastructure consumption.
"""

from fastapi import Request, HTTPException, Header
from twilio.request_validator import RequestValidator
from config.settings import get_settings
from utils.logging import get_logger
from functools import wraps
import hmac
import hashlib

logger = get_logger("security")

async def validate_twilio_request(request: Request):
    """
    Validates that an incoming request is actually from Twilio.
    Verifies the X-Twilio-Signature header.
    """
    settings = get_settings()
    
    # Skip validation in dev if configured, but production MUST validate
    if not settings.twilio_auth_token:
        logger.warning("security_skipped_missing_auth_token")
        return True

    signature = request.headers.get("X-Twilio-Signature")
    if not signature:
        logger.warning("security_blocked_missing_signature")
        raise HTTPException(status_code=403, detail="Missing Twilio Signature")

    validator = RequestValidator(settings.twilio_auth_token)
    
    # Reconstruct the full URL
    url = str(request.url)
    
    # Twilio validation requires the POST params
    form_data = await request.form()
    params = {k: v for k, v in form_data.items()}

    if not validator.validate(url, params, signature):
        logger.error("security_blocked_invalid_signature", url=url)
        raise HTTPException(status_code=403, detail="Invalid Twilio Signature")

    return True

def twilio_auth_required(func):
    """Decorator for FastAPI endpoints to enforce Twilio signature validation."""
    @wraps(func)
    async def wrapper(*args, **kwargs):
        request: Request = kwargs.get("request")
        if request:
            await validate_twilio_request(request)
        return await func(*args, **kwargs)
    return wrapper
