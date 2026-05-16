"""
Callisha — GPT-4o LLM Brain
============================

The reasoning engine for AI voice conversations.

Responsibilities:
- Maintain conversation memory (chat history)
- Generate contextual responses via GPT-4o streaming
- Handle appointment booking logic
- Extract entities during conversation
- Support response cancellation (for interruptions)

Target latency: < 500ms to first token.
Uses streaming (SSE) to deliver tokens as fast as possible to TTS.
"""

import asyncio
import time
from typing import Optional, Callable, Awaitable, AsyncGenerator

from openai import AsyncOpenAI

from config.settings import get_settings
from prompts.system_prompt import build_system_prompt
from models.schemas import AgentConfig
from services.knowledge_service import knowledge_service
from utils.logging import get_logger

logger = get_logger("llm")


class GPTBrain:
    """
    Conversational LLM brain using GPT-4o.
    Manages chat history and streams responses for low-latency TTS.

    One instance per active phone call.
    """

    def __init__(self, agent_config: AgentConfig):
        self.settings = get_settings()
        self.agent_config = agent_config
        self.client = AsyncOpenAI(api_key=self.settings.openai_api_key)

        # Build system prompt
        self.system_prompt = build_system_prompt(agent_config)

        # Conversation memory — full message history
        self.messages: list[dict] = [
            {"role": "system", "content": self.system_prompt}
        ]

        # Cancellation flag for current generation
        self._cancel_event = asyncio.Event()

        # Track whether the AI has greeted the caller
        self._greeted = False

    async def generate_greeting(self) -> AsyncGenerator[str, None]:
        """
        Generate the initial greeting when a caller connects.
        Uses the agent's configured greeting as a seed.
        """
        # Add a user message to trigger the greeting
        self.messages.append({
            "role": "user",
            "content": "The caller just connected to the phone line. Greet them now.",
        })

        self._greeted = True

        async for chunk in self._stream_response(self.messages):
            yield chunk

    async def generate_response(self, user_text: str) -> AsyncGenerator[str, None]:
        """
        Generate a streaming response to the user's speech.
        Yields text chunks as they arrive from GPT-4o.

        Args:
            user_text: The transcribed text from the caller.
        """
        if not user_text.strip():
            return

        # Add user message to conversation memory
        self.messages.append({
            "role": "user",
            "content": user_text,
        })

        # ── RAG Step: Retrieve Business Knowledge ──
        # Fetch relevant context based on user's query
        business_context, sources = knowledge_service.get_relevant_context(
            agent_id=str(self.agent_config.id), 
            query=user_text
        )

        # Record sources in session for post-call audit
        if sources:
            # We add new sources without duplicates if possible, or just append
            for s in sources:
                if s not in self.session.knowledge_sources:
                    self.session.knowledge_sources.append(s)

        # Build dynamic system message with retrieved context
        if business_context:
            context_instruction = f"\n\nUSE THE FOLLOWING BUSINESS KNOWLEDGE TO ANSWER:\n{business_context}\n\nIf the answer is not in this context, say you don't know."
            # We insert this as a temporary system message or append to the last user message
            # For GPT-4o, adding it to the system prompt or as a context message works well.
            # Here we append it to a copy of messages to avoid bloating history
            messages_with_context = self.messages[:-1] + [
                {"role": "system", "content": f"BUSINESS KNOWLEDGE CONTEXT:{context_instruction}"},
                {"role": "user", "content": user_text}
            ]
        else:
            messages_with_context = self.messages

        logger.debug("llm_generating", user_text=user_text[:100], history_len=len(self.messages))

        full_response = ""
        async for chunk in self._stream_response(messages_with_context):
            full_response += chunk
            yield chunk

        # Store the full AI response in memory
        if full_response:
            self.messages.append({
                "role": "assistant",
                "content": full_response,
            })

    def cancel_generation(self) -> None:
        """
        Cancel the current response generation.
        Called when the user interrupts the AI.
        """
        self._cancel_event.set()
        logger.debug("llm_generation_cancelled")

    def get_conversation_transcript(self) -> str:
        """
        Get the full conversation as a formatted transcript.
        Excludes the system prompt.
        """
        lines = []
        for msg in self.messages[1:]:  # Skip system prompt
            if msg["role"] == "user":
                # Skip the synthetic greeting trigger
                if "just connected to the phone line" in msg.get("content", ""):
                    continue
                lines.append(f"Caller: {msg['content']}")
            elif msg["role"] == "assistant":
                lines.append(f"Receptionist: {msg['content']}")
        return "\n".join(lines)

    def trim_memory(self, max_messages: int = 40) -> None:
        """
        Trim conversation memory to prevent context overflow.
        Keeps system prompt + last N messages.
        """
        if len(self.messages) > max_messages + 1:  # +1 for system prompt
            # Keep system prompt and last max_messages
            self.messages = [self.messages[0]] + self.messages[-(max_messages):]
            logger.debug("memory_trimmed", remaining=len(self.messages))

    # ── Internal Methods ────────────────────────────────────

    async def _stream_response(self, messages: list[dict]) -> AsyncGenerator[str, None]:
        """
        Stream tokens from GPT-4o.
        Yields text chunks suitable for passing to TTS.
        """
        self._cancel_event.clear()
        start_time = time.time()
        first_token_received = False

        try:
            stream = await self.client.chat.completions.create(
                model=self.settings.llm_model,
                messages=messages,
                temperature=0.7,
                max_tokens=256,  # Keep responses short for phone conversations
                stream=True,
            )

            async for event in stream:
                # Check cancellation
                if self._cancel_event.is_set():
                    logger.debug("llm_stream_cancelled_mid_generation")
                    await stream.close()
                    return

                if not first_token_received:
                    first_token_received = True
                    latency = (time.time() - start_time) * 1000
                    logger.info("llm_first_token_latency_ms", latency=round(latency, 1))

                choice = event.choices[0] if event.choices else None
                if choice and choice.delta and choice.delta.content:
                    yield choice.delta.content

        except asyncio.CancelledError:
            logger.debug("llm_stream_task_cancelled")
        except Exception as e:
            logger.error("llm_stream_error", error=str(e))
