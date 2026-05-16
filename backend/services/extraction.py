"""
Callisha — Information Extraction Service
Post-call LLM pipeline to extract structured data from transcripts.
"""

import json
from typing import Optional
from openai import AsyncOpenAI

from config.settings import get_settings
from models.schemas import ExtractedInfo, Appointment
from utils.logging import get_logger

logger = get_logger("extraction")

EXTRACTION_PROMPT = """You are an information extraction system. Analyze the following phone call transcript between a caller and an AI receptionist.

Extract the following information. If a field is not mentioned or unclear, set it to null.

Return a JSON object with these fields:
{
    "customer_name": "string or null",
    "phone_number": "string or null",
    "appointment_date": "string (YYYY-MM-DD format) or null",
    "appointment_time": "string (HH:MM format, 24hr) or null",
    "service_type": "string or null",
    "doctor_or_staff": "string or null",
    "intent": "string - one of: booking, faq, emergency, transfer, rescheduling, cancellation, other",
    "urgency": "string - one of: low, medium, high, emergency",
    "notes": "string - brief summary of key points discussed",
    "requires_followup": "boolean - true if the caller needs a callback or unresolved issue"
}

Return ONLY the JSON object, no other text.

TRANSCRIPT:
{transcript}
"""


async def extract_call_info(transcript: str) -> ExtractedInfo:
    """
    Extract structured information from a call transcript using GPT-4o-mini.
    """
    settings = get_settings()

    if not transcript.strip():
        logger.warning("extraction_skipped_empty_transcript")
        return ExtractedInfo()

    try:
        client = AsyncOpenAI(api_key=settings.openai_api_key)

        response = await client.chat.completions.create(
            model=settings.openai_extraction_model,
            messages=[
                {
                    "role": "system",
                    "content": "You are a precise information extraction system. Always return valid JSON.",
                },
                {
                    "role": "user",
                    "content": EXTRACTION_PROMPT.format(transcript=transcript),
                },
            ],
            temperature=0.1,
            max_tokens=500,
            response_format={"type": "json_object"},
        )

        raw_json = response.choices[0].message.content
        data = json.loads(raw_json)

        extracted = ExtractedInfo(
            customer_name=data.get("customer_name"),
            phone_number=data.get("phone_number"),
            appointment_date=data.get("appointment_date"),
            appointment_time=data.get("appointment_time"),
            service_type=data.get("service_type"),
            doctor_or_staff=data.get("doctor_or_staff"),
            intent=data.get("intent"),
            urgency=data.get("urgency"),
            notes=data.get("notes"),
            requires_followup=data.get("requires_followup", False),
        )

        logger.info(
            "extraction_complete",
            intent=extracted.intent,
            has_appointment=bool(extracted.appointment_date),
            requires_followup=extracted.requires_followup,
        )
        return extracted

    except json.JSONDecodeError as e:
        logger.error("extraction_json_error", error=str(e))
        return ExtractedInfo(notes="Extraction failed - invalid JSON response")
    except Exception as e:
        logger.error("extraction_failed", error=str(e))
        return ExtractedInfo(notes=f"Extraction failed: {str(e)}")


def build_appointment_from_extraction(
    call_sid: str,
    caller_phone: str,
    extracted: ExtractedInfo,
    clinic_id: Optional[str] = None,
) -> Optional[Appointment]:
    """
    Create an Appointment record from extracted info, if booking data is present.
    """
    if not extracted.appointment_date and not extracted.appointment_time:
        return None

    if extracted.intent not in ("booking", None):
        return None

    return Appointment(
        call_sid=call_sid,
        clinic_id=clinic_id,
        customer_name=extracted.customer_name,
        patient_phone=extracted.phone_number or caller_phone,
        appointment_date=extracted.appointment_date,
        appointment_time=extracted.appointment_time,
        notes=extracted.notes,
    )
