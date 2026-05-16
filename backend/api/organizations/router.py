"""
Callisha — Organizations API
Routes for managing SaaS tenants/clinics.
"""

from fastapi import APIRouter

router = APIRouter(prefix="/api/organizations", tags=["organizations"])

@router.get("/")
async def list_organizations():
    """Stub: get list of orgs for the user."""
    return {"organizations": []}
