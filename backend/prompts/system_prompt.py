"""
Callisha — System Prompt Builder
Constructs the AI receptionist system prompt from text files.
"""

import os
from pathlib import Path
from models.schemas import AgentConfig

PROMPTS_DIR = Path(__file__).parent

def load_prompt_file(filename: str) -> str:
    """Load a prompt from a text file."""
    filepath = PROMPTS_DIR / filename
    if filepath.exists():
        return filepath.read_text(encoding="utf-8").strip()
    return ""


def build_system_prompt(agent: AgentConfig) -> str:
    """Build a complete system prompt from agent configuration."""

    if agent.system_prompt_override:
        return agent.system_prompt_override

    # Basic mapping: choose prompt file based on business name or type
    business_lower = agent.business_name.lower()
    if "dental" in business_lower:
        base_prompt = load_prompt_file("dental_agent.txt")
    elif "gym" in business_lower or "fitness" in business_lower:
        base_prompt = load_prompt_file("gym_agent.txt")
    else:
        base_prompt = load_prompt_file("clinic_receptionist.txt")

    # If file not found, fallback to basic instructions
    if not base_prompt:
        base_prompt = f"You are a helpful AI receptionist for {agent.business_name}."

    prompt = f"""{base_prompt}

## Dynamic Configuration
Business Name: {agent.business_name}
Booking Rules: {agent.booking_rules}
FAQ Knowledge: {agent.faq_knowledge if agent.faq_knowledge else "None"}
"""
    return prompt.strip()


# Default agent configuration for testing — Optimized for Clinic Operations
DEFAULT_AGENT = AgentConfig(
    business_name="Bright Smile Dental Clinic",
    greeting="Hello! Thank you for calling Bright Smile Dental Clinic. This is Rachel, your AI receptionist. How can I help you today?",
    voice="21m00Tcm4TlvDq8ikWAM",  # ElevenLabs Rachel voice
    booking_rules="Mon-Fri 9-5, Sat 9-1. 30min regular, 60min procedures. Emergency slots available daily at 2:00 PM.",
    faq_knowledge="Location: 123 Main St. We accept Delta Dental, BlueCross, and Aetna. Emergency patients are prioritized.",
    fallback_response="I apologize, I want to make sure I get this right for your medical record. Could you please repeat that?",
    transfer_phrase="I'm going to connect you with our clinical coordinator right away to handle this for you.",
)

