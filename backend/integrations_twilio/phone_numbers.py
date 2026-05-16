"""
Callisha — Twilio Phone Number Manager
Allocates and provisions Twilio phone numbers for SaaS tenants.
"""

from twilio.rest import Client
from config.settings import get_settings
from utils.logging import get_logger

logger = get_logger("twilio_numbers")

def search_available_numbers(area_code: str = "415") -> list:
    """Search for available phone numbers in a specific area code."""
    settings = get_settings()
    client = Client(settings.twilio_account_sid, settings.twilio_auth_token)
    
    try:
        numbers = client.available_phone_numbers('US').local.list(area_code=area_code, limit=5)
        return [{"phone_number": n.phone_number, "friendly_name": n.friendly_name} for n in numbers]
    except Exception as e:
        logger.error("number_search_failed", error=str(e))
        return []

def provision_number(phone_number: str, webhook_url: str) -> bool:
    """Purchase a number and configure its webhook."""
    settings = get_settings()
    client = Client(settings.twilio_account_sid, settings.twilio_auth_token)
    
    try:
        incoming_phone_number = client.incoming_phone_numbers.create(
            phone_number=phone_number,
            voice_url=f"{webhook_url}/twilio/voice",
            voice_method="POST",
            status_callback=f"{webhook_url}/twilio/status",
            status_callback_method="POST"
        )
        logger.info("number_provisioned", sid=incoming_phone_number.sid, number=phone_number)
        return True
    except Exception as e:
        logger.error("number_provision_failed", error=str(e))
        return False
