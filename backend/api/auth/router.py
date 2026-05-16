"""
Callisha — Auth API
Routes for managing Supabase Auth integrations (MVP).
"""

from fastapi import APIRouter

router = APIRouter(prefix="/api/auth", tags=["auth"])

@router.get("/me")
async def get_current_user():
    """Stub: get current authenticated user."""
    return {"status": "ok"}
