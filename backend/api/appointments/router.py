"""
Callisha — Appointments API
Routes for managing booked appointments and calendar integrations.
"""

from fastapi import APIRouter

router = APIRouter(prefix="/api/appointments", tags=["appointments"])

@router.get("/")
async def list_appointments():
    """Stub: get list of upcoming appointments."""
    return {"appointments": []}
