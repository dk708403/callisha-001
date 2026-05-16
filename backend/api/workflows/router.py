"""
Callisha — Workflows API
Routes for configuring n8n automation webhooks per tenant.
"""

from fastapi import APIRouter

router = APIRouter(prefix="/api/workflows", tags=["workflows"])

@router.get("/")
async def list_workflows():
    """Stub: get list of active workflows."""
    return {"workflows": []}
