"""
Callisha — Calls API
Routes for retrieving call logs, transcripts, and summaries.
"""

from fastapi import APIRouter
from database.supabase_client import supabase_manager

router = APIRouter(prefix="/api/calls", tags=["calls"])

@router.get("/")
async def list_calls():
    """Get list of recent calls from Supabase."""
    calls = supabase_manager.get_recent_calls(limit=50)
    return {"calls": calls}
