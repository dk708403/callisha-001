"""
Callisha — Admin Configuration API
Backend routes for tenant/clinic configuration (MVP).
"""

import json
from pathlib import Path
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import List, Optional

router = APIRouter(prefix="/admin", tags=["admin"])

KNOWLEDGE_FILE = Path(__file__).parent.parent / "knowledge" / "clinic_profile.json"

# Models for the API
class ServiceItem(BaseModel):
    name: str
    duration_minutes: int
    price: str

class FAQItem(BaseModel):
    question: str
    answer: str

class ClinicConfig(BaseModel):
    business_name: str
    hours: dict
    services: List[ServiceItem]
    faq: List[FAQItem]
    emergency_protocol: str
    voice_id: Optional[str] = "21m00Tcm4TlvDq8ikWAM"
    transfer_number: Optional[str] = None


@router.get("/config")
async def get_clinic_config():
    """Get the current knowledge base config."""
    if not KNOWLEDGE_FILE.exists():
        raise HTTPException(status_code=404, detail="Config not found")
    
    data = json.loads(KNOWLEDGE_FILE.read_text())
    return data


@router.post("/config")
async def update_clinic_config(config: ClinicConfig):
    """Update the clinic knowledge base (MVP approach using JSON file)."""
    # Write to local JSON file
    KNOWLEDGE_FILE.write_text(json.dumps(config.model_dump(), indent=2))
    
    # In a full multi-tenant DB setup, we would save to Supabase `knowledge_base` and `agents` tables.
    return {"status": "success", "message": "Configuration updated successfully"}


@router.get("/calls")
async def get_recent_calls():
    """Get a list of recent calls and their transcripts/summaries."""
    # Stub: Fetch from Supabase 'calls' table
    return {
        "calls": [
            {
                "id": "mock-uuid-1",
                "customer_phone": "+1234567890",
                "status": "completed",
                "intent": "booking",
                "duration_seconds": 145,
                "created_at": "2026-05-15T12:00:00Z"
            }
        ]
    }


@router.get("/appointments")
async def get_appointments():
    """Get upcoming appointments."""
    # Stub: Fetch from Supabase 'appointments' table
    return {
        "appointments": []
    }
