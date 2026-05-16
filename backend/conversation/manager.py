"""
Callisha — Conversation Manager
Handles business logic, conversation state, LLM routing, and continuous extraction.
Sits between the Audio Orchestrator and the LLM.
"""

import asyncio
import time
from typing import AsyncGenerator

from llm.gpt_brain import GPTBrain
from services.extraction import extract_call_info
from services.calendar import calendar_manager
from services.twilio_manager import transfer_active_call
from workflows.n8n_hooks import trigger_appointment_confirmation
from models.schemas import CallSession, CallStatus
from utils.logging import get_logger

logger = get_logger("conversation")


class ConversationManager:
    """
    Manages the high-level flow of the conversation.
    Decouples business logic (booking, emergency) from audio streaming.
    """

    def __init__(self, session: CallSession):
        self.session = session
        self.llm = GPTBrain(agent_config=session.agent_config)

    async def generate_greeting(self) -> AsyncGenerator[str, None]:
        """Generate greeting and yield text chunks."""
        async for chunk in self.llm.generate_greeting():
            yield chunk

    async def process_utterance(self, user_text: str) -> AsyncGenerator[str, None]:
        """Process user text, yield LLM chunks, and trigger background logic."""
        
        # 1. Yield response chunks from LLM
        async for chunk in self.llm.generate_response(user_text):
            yield chunk
            
        # 2. After LLM finishes generation, trim memory and run extraction
        self.llm.trim_memory()
        asyncio.create_task(self._run_continuous_extraction())

    def cancel_generation(self):
        """Pass cancellation command down to LLM layer."""
        self.llm.cancel_generation()

    def get_transcript(self) -> str:
        """Get the full raw transcript from LLM memory."""
        return self.llm.get_conversation_transcript()

    async def _run_continuous_extraction(self) -> None:
        """Extract structured data in the background and execute workflows."""
        try:
            transcript = self.get_transcript()
            if len(transcript) < 50:
                return
                
            info = await extract_call_info(transcript)
            self.session.extracted_entities = info.model_dump()
            logger.debug("background_extraction_complete", intent=info.intent)
            
            # ── 1. Escalation / Emergency Handling ──
            if info.intent in ["emergency", "transfer"]:
                logger.warning("escalation_detected", intent=info.intent)
                transfer_number = self.session.agent_config.transfer_number or "+18005550000"
                transfer_active_call(self.session.call_sid, transfer_number)
            
            # ── 2. Booking Engine ──
            if info.intent == "booking" and info.appointment_date and info.appointment_time:
                if self.session.status != CallStatus.COMPLETED:
                    if not self.session.extracted_entities.get("calendar_event_id"):
                        logger.info("booking_data_complete", date=info.appointment_date, time=info.appointment_time)
                        
                        is_available = calendar_manager.check_availability(info.appointment_date, info.appointment_time)
                        if is_available:
                            event_id = calendar_manager.book_appointment(
                                name=info.customer_name or "Unknown Patient",
                                phone=info.phone_number or self.session.caller_number,
                                date_str=info.appointment_date,
                                time_str=info.appointment_time,
                                service=info.service_type or "General"
                            )
                            if event_id:
                                self.session.extracted_entities["calendar_event_id"] = event_id
                                # Trigger WhatsApp via n8n
                                asyncio.create_task(trigger_appointment_confirmation(self.session))
                        else:
                            logger.warning("calendar_slot_unavailable", date=info.appointment_date, time=info.appointment_time)

        except Exception as e:
            logger.error("continuous_extraction_failed", error=str(e))
