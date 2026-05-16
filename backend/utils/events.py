"""
Callisha — Centralized Event System
====================================

Event bus for internal system events.
All components emit events here for observability, logging, and future webhook triggers.

Required events:
    CALL_STARTED, CALL_CONNECTED, USER_SPEAKING, AI_SPEAKING,
    INTERRUPTION_DETECTED, BOOKING_STARTED, BOOKING_COMPLETED,
    CALL_ENDED, SESSION_CLEANED
"""

import asyncio
import time
from enum import Enum
from typing import Callable, Awaitable, Optional
from collections import defaultdict

from utils.logging import get_logger

logger = get_logger("events")


class EventType(str, Enum):
    """All realtime system events."""
    CALL_STARTED = "CALL_STARTED"
    CALL_CONNECTED = "CALL_CONNECTED"
    USER_SPEAKING = "USER_SPEAKING"
    AI_SPEAKING = "AI_SPEAKING"
    INTERRUPTION_DETECTED = "INTERRUPTION_DETECTED"
    BOOKING_STARTED = "BOOKING_STARTED"
    BOOKING_COMPLETED = "BOOKING_COMPLETED"
    CALL_ENDED = "CALL_ENDED"
    SESSION_CLEANED = "SESSION_CLEANED"
    STT_ERROR = "STT_ERROR"
    TTS_ERROR = "TTS_ERROR"
    LLM_ERROR = "LLM_ERROR"
    WEBSOCKET_RECONNECT = "WEBSOCKET_RECONNECT"
    PIPELINE_LATENCY = "PIPELINE_LATENCY"


class EventBus:
    """
    Simple async event bus for internal system events.
    
    Features:
    - Async event emission
    - Multiple listeners per event
    - Event history for debugging
    - Error isolation (one bad listener doesn't break others)
    """

    def __init__(self, max_history: int = 500):
        self._listeners: dict[EventType, list[Callable]] = defaultdict(list)
        self._history: list[dict] = []
        self._max_history = max_history

    def on(self, event_type: EventType, callback: Callable) -> None:
        """Register a listener for an event type."""
        self._listeners[event_type].append(callback)

    def off(self, event_type: EventType, callback: Callable) -> None:
        """Remove a listener."""
        if callback in self._listeners[event_type]:
            self._listeners[event_type].remove(callback)

    async def emit(self, event_type: EventType, data: Optional[dict] = None) -> None:
        """
        Emit an event to all registered listeners.
        Each listener is called with (event_type, data, timestamp).
        Errors in individual listeners are caught and logged.
        """
        timestamp = time.time()
        event_record = {
            "type": event_type.value,
            "data": data or {},
            "timestamp": timestamp,
        }

        # Store in history
        self._history.append(event_record)
        if len(self._history) > self._max_history:
            self._history = self._history[-self._max_history:]

        # Log the event
        logger.info(
            "event_emitted",
            event=event_type.value,
            call_sid=data.get("call_sid", "") if data else "",
        )

        # Notify all listeners
        for listener in self._listeners.get(event_type, []):
            try:
                result = listener(event_type, data, timestamp)
                if asyncio.iscoroutine(result):
                    await result
            except Exception as e:
                logger.error(
                    "event_listener_error",
                    event=event_type.value,
                    error=str(e),
                )

    def get_recent_events(self, limit: int = 50, event_type: Optional[EventType] = None) -> list[dict]:
        """Get recent events, optionally filtered by type."""
        events = self._history
        if event_type:
            events = [e for e in events if e["type"] == event_type.value]
        return events[-limit:]

    def get_event_counts(self) -> dict[str, int]:
        """Get count of each event type in history."""
        counts: dict[str, int] = {}
        for event in self._history:
            t = event["type"]
            counts[t] = counts.get(t, 0) + 1
        return counts

    def clear_history(self) -> None:
        """Clear event history."""
        self._history.clear()


# Global event bus instance
event_bus = EventBus()
