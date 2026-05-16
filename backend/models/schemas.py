"""
Callisha — Data Models
Pydantic models for calls, agents, appointments, and API schemas.
"""

from pydantic import BaseModel, Field
from typing import Optional
from datetime import datetime
from enum import Enum


# ── Enums ────────────────────────────────────────────────────

class CallStatus(str, Enum):
    RINGING = "ringing"
    ACTIVE = "active"
    AI_SPEAKING = "ai_speaking"
    USER_SPEAKING = "user_speaking"
    INTERRUPTED = "interrupted"
    ENDED = "ended"
    FAILED = "failed"


class AppointmentStatus(str, Enum):
    PENDING = "pending"
    CONFIRMED = "confirmed"
    CANCELLED = "cancelled"


# ── Agent Configuration ─────────────────────────────────────

class AgentConfig(BaseModel):
    """Configuration for an AI receptionist agent."""
    id: Optional[str] = None
    clinic_id: Optional[str] = None
    business_name: str = "Dental Clinic"
    greeting: str = "Hello! Thank you for calling. How can I help you today?"
    voice: str = "21m00Tcm4TlvDq8ikWAM"  # ElevenLabs voice ID (default: Rachel)
    language: str = "en"
    booking_rules: str = "Available Monday to Friday, 9 AM to 5 PM. Appointments are 30 minutes."
    faq_knowledge: str = ""
    fallback_response: str = "I'm sorry, I didn't quite catch that. Could you please repeat?"
    transfer_phrase: str = "Let me transfer you to a team member."
    transfer_number: Optional[str] = None
    system_prompt_override: Optional[str] = None


# ── Call Models ──────────────────────────────────────────────

class CallSession(BaseModel):
    """Represents an active call session."""
    call_sid: str
    stream_sid: Optional[str] = None
    caller_number: str = ""
    called_number: str = ""
    clinic_id: Optional[str] = None
    agent_config: AgentConfig = Field(default_factory=AgentConfig)
    status: CallStatus = CallStatus.RINGING
    started_at: datetime = Field(default_factory=datetime.utcnow)
    ended_at: Optional[datetime] = None
    transcript_parts: list[dict] = Field(default_factory=list)
    ai_transcript_parts: list[dict] = Field(default_factory=list)
    duration_seconds: float = 0.0
    interruption_count: int = 0
    latency_samples: list[float] = Field(default_factory=list)
    extracted_entities: dict = Field(default_factory=dict)
    knowledge_sources: list[dict] = Field(default_factory=list)
    last_activity_timestamp: float = Field(default_factory=lambda: 0.0)


# ── Extracted Data ───────────────────────────────────────────

class ExtractedInfo(BaseModel):
    """Structured data extracted from a call transcript."""
    customer_name: Optional[str] = None
    phone_number: Optional[str] = None
    appointment_date: Optional[str] = None
    appointment_time: Optional[str] = None
    service_type: Optional[str] = None
    doctor_or_staff: Optional[str] = None
    intent: Optional[str] = None
    urgency: Optional[str] = None
    notes: Optional[str] = None
    requires_followup: bool = False


# ── Appointment ──────────────────────────────────────────────

class Appointment(BaseModel):
    """Appointment record."""
    id: Optional[str] = None
    call_sid: str
    clinic_id: Optional[str] = None
    customer_name: Optional[str] = None
    patient_phone: Optional[str] = None
    appointment_date: Optional[str] = None
    appointment_time: Optional[str] = None
    status: AppointmentStatus = AppointmentStatus.PENDING
    notes: Optional[str] = None
    created_at: datetime = Field(default_factory=datetime.utcnow)


# ── API Schemas ──────────────────────────────────────────────

class HealthResponse(BaseModel):
    status: str = "ok"
    version: str = "0.1.0"
    uptime_seconds: float = 0.0


class CallEndedWebhookPayload(BaseModel):
    """Payload sent to n8n when a call ends."""
    call_sid: str
    caller_number: str
    called_number: str
    duration_seconds: float
    transcript: str
    extracted_info: ExtractedInfo
    appointment: Optional[Appointment] = None
    started_at: str
    ended_at: str
    interruption_count: int
    avg_latency_ms: Optional[float] = None
