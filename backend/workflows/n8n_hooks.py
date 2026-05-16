"""
Callisha — n8n Workflow Integration
Sends webhooks to n8n after call events for automation (calendar, WhatsApp, email).
"""

import httpx
from typing import Optional

from database.supabase_client import supabase_manager
from models.schemas import CallEndedWebhookPayload, CallSession, ExtractedInfo, Appointment
from utils.logging import get_logger

logger = get_logger("workflows")

# Retry config
MAX_RETRIES = 3
RETRY_DELAY_SECONDS = 2


async def send_webhook(url: str, payload: dict, event_name: str = "webhook") -> bool:
    """
    Send a webhook to n8n with retry logic.
    Returns True if successful.
    """
    for attempt in range(1, MAX_RETRIES + 1):
        try:
            async with httpx.AsyncClient(timeout=10.0) as client:
                response = await client.post(url, json=payload)

                if response.status_code in (200, 201, 204):
                    logger.info(
                        "webhook_sent",
                        event=event_name,
                        url=url,
                        status=response.status_code,
                    )
                    return True
                else:
                    logger.warning(
                        "webhook_non_200",
                        event=event_name,
                        status=response.status_code,
                        body=response.text[:200],
                        attempt=attempt,
                    )

        except httpx.TimeoutException:
            logger.warning("webhook_timeout", event=event_name, attempt=attempt)
        except httpx.ConnectError:
            logger.warning("webhook_connection_failed", event=event_name, attempt=attempt)
        except Exception as e:
            logger.error("webhook_error", event=event_name, error=str(e), attempt=attempt)

        if attempt < MAX_RETRIES:
            import asyncio
            await asyncio.sleep(RETRY_DELAY_SECONDS * attempt)

    logger.error("webhook_all_retries_failed", event=event_name, url=url)
    return False

# ── Expanded Automation Workflows ───────────────────────────────────────────

async def trigger_appointment_confirmation(session: CallSession) -> bool:
    """Send WhatsApp confirmation for newly booked appointment."""
    settings = get_settings()
    url = f"{settings.n8n_base_url}/webhook/whatsapp-confirmation"
    payload = {
        "call_sid": session.call_sid,
        "phone": session.caller_number,
        "entities": session.extracted_entities
    }
    return await send_webhook(url, payload, event_name="whatsapp_confirmation")

async def trigger_lead_notification(session: CallSession) -> bool:
    """Send summary to clinic for a high-value lead or inquiry."""
    settings = get_settings()
    url = f"{settings.n8n_base_url}/webhook/lead-notification"
    payload = {
        "call_sid": session.call_sid,
        "phone": session.caller_number,
        "entities": session.extracted_entities
    }
    return await send_webhook(url, payload, event_name="lead_notification")

async def trigger_missed_call_recovery(caller_number: str) -> bool:
    """Trigger an immediate WhatsApp/SMS follow up for a missed call."""
    settings = get_settings()
    url = f"{settings.n8n_base_url}/webhook/missed-call-recovery"
    payload = {
        "phone": caller_number,
        "timestamp": __import__("time").time()
    }
    return await send_webhook(url, payload, event_name="missed_call_recovery")

async def trigger_follow_up_scheduling(session: CallSession) -> bool:
    """If caller needs a call back, schedule a follow-up via n8n."""
    settings = get_settings()
    url = f"{settings.n8n_base_url}/webhook/follow-up-schedule"
    payload = {
        "call_sid": session.call_sid,
        "phone": session.caller_number,
        "entities": session.extracted_entities
    }
    return await send_webhook(url, payload, event_name="follow_up_schedule")


async def trigger_call_ended_workflow(
    session: CallSession,
    transcript: str,
    extracted: ExtractedInfo,
    appointment: Optional[Appointment] = None,
) -> bool:
    """
    Trigger the user's unique n8n call-ended workflow.
    """
    if not supabase_manager.client:
        return False

    # 1. Fetch user's n8n webhook URL
    try:
        # Get user_id from agent
        agent_res = supabase_manager.client.table("agents").select("user_id").eq("id", session.agent_id).single().execute()
        user_id = agent_res.data["user_id"]
        
        # Get webhook URL from user
        user_res = supabase_manager.client.table("users").select("n8n_webhook_url").eq("id", user_id).single().execute()
        webhook_url = user_res.data.get("n8n_webhook_url")
        
        if not webhook_url:
            logger.info("no_webhook_configured_for_user", user_id=user_id)
            return False

        payload = CallEndedWebhookPayload(
            call_sid=session.call_sid,
            caller_number=session.caller_number,
            called_number=session.called_number,
            duration_seconds=session.duration_seconds,
            transcript=transcript,
            extracted_info=extracted,
            appointment=appointment,
            started_at=session.started_at.isoformat(),
            ended_at=session.ended_at.isoformat() if session.ended_at else "",
            interruption_count=session.interruption_count,
            avg_latency_ms=(
                sum(session.latency_samples) / len(session.latency_samples)
                if session.latency_samples else None
            ),
        )

        return await send_webhook(
            url=webhook_url,
            payload=payload.model_dump(),
            event_name="call_ended",
        )
    except Exception as e:
        logger.error("failed_to_trigger_n8n", error=str(e))
        return False


async def trigger_appointment_workflow(appointment: Appointment) -> bool:
    """Trigger the n8n appointment booking workflow."""
    settings = get_settings()

    return await send_webhook(
        url=settings.n8n_webhook_appointment,
        payload=appointment.model_dump(),
        event_name="appointment_booked",
    )


async def trigger_missed_call_workflow(
    caller_number: str,
    called_number: str,
    call_sid: str,
) -> bool:
    """Trigger the n8n missed call follow-up workflow."""
    settings = get_settings()

    payload = {
        "call_sid": call_sid,
        "caller_number": caller_number,
        "called_number": called_number,
        "event": "missed_call",
    }

    return await send_webhook(
        url=settings.n8n_webhook_missed_call,
        payload=payload,
        event_name="missed_call",
    )
