"""
Callisha — Agents API
Routes for configuring AI agent profiles (prompts, voices).
"""

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
import json
import os

router = APIRouter(prefix="/api/agents", tags=["agents"])

KNOWLEDGE_BASE_PATH = "knowledge/clinic_profile.json"

class AgentConfigUpdate(BaseModel):
    greeting_phrase: str
    transfer_number: str
    business_hours: str
    faqs: str
    voice_id: str = "rachel"

@router.get("/")
async def list_agents():
    """Stub: get agents for the organization."""
    return {"agents": [{"id": "agent_001", "name": "Default Receptionist"}]}

@router.get("/config")
async def get_agent_config():
    """Get the current AI knowledge base configuration."""
    try:
        if os.path.exists(KNOWLEDGE_BASE_PATH):
            with open(KNOWLEDGE_BASE_PATH, "r") as f:
                return json.load(f)
        return {}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/config")
async def update_agent_config(config: AgentConfigUpdate):
    """Save the AI configuration to the JSON profile."""
    try:
        os.makedirs(os.path.dirname(KNOWLEDGE_BASE_PATH), exist_ok=True)
        with open(KNOWLEDGE_BASE_PATH, "w") as f:
            json.dump(config.model_dump(), f, indent=2)
        return {"status": "success", "message": "Knowledge base updated successfully"}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
