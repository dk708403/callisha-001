"""
Callisha — Call Session Manager
Manages active call sessions and coordinates the Twilio ↔ AI pipeline.

Features:
- Session creation and lifecycle management
- Stream SID ↔ Call SID mapping
- Stale session detection and cleanup
- Session isolation for concurrent calls
"""

import asyncio
import time
from typing import Optional
from datetime import datetime

from models.schemas import CallSession, CallStatus, AgentConfig
from prompts.system_prompt import DEFAULT_AGENT
from services.billing_service import billing_service
from database.redis_client import redis_manager
from utils.logging import get_logger

logger = get_logger("sessions")

# Sessions older than this are considered stale (5 minutes with no activity)
STALE_SESSION_TIMEOUT_SECONDS = 300
# How often to run the cleanup task
CLEANUP_INTERVAL_SECONDS = 60


class SessionManager:
    """
    Manages all active call sessions.
    Maps Twilio stream SIDs to call sessions.
    Includes automatic stale session cleanup.
    """

    def __init__(self):
        self._sessions: dict[str, CallSession] = {}  # stream_sid → CallSession
        self._call_sid_map: dict[str, str] = {}       # call_sid → stream_sid
        self._cleanup_task: Optional[asyncio.Task] = None

    def start_cleanup_loop(self) -> None:
        """Start the periodic stale session cleanup task."""
        if self._cleanup_task is None or self._cleanup_task.done():
            self._cleanup_task = asyncio.create_task(self._cleanup_loop())
            logger.info("session_cleanup_loop_started")

    def create_session(
        self,
        call_sid: str,
        caller_number: str = "",
        called_number: str = "",
        agent_config: Optional[AgentConfig] = None,
    ) -> CallSession:
        """Create a new call session."""
        session = CallSession(
            call_sid=call_sid,
            caller_number=caller_number,
            called_number=called_number,
            agent_config=agent_config or DEFAULT_AGENT,
            status=CallStatus.RINGING,
            started_at=datetime.utcnow(),
            last_activity_timestamp=time.time(),
        )
        logger.info(
            "session_created",
            call_sid=call_sid,
            caller=caller_number,
        )
        
        # Sync to Redis
        asyncio.create_task(redis_manager.set_session(call_sid, session.model_dump(mode='json')))
        
        return session

    def register_stream(self, stream_sid: str, session: CallSession) -> None:
        """Register a Twilio media stream to a call session."""
        session.stream_sid = stream_sid
        self._sessions[stream_sid] = session
        self._call_sid_map[session.call_sid] = stream_sid

        # Sync update to Redis
        asyncio.create_task(redis_manager.update_session_field(session.call_sid, "stream_sid", stream_sid))

        # Start cleanup loop if not already running
        try:
            loop = asyncio.get_running_loop()
            self.start_cleanup_loop()
        except RuntimeError:
            pass  # No event loop — cleanup will start on next register

        logger.info(
            "stream_registered",
            stream_sid=stream_sid,
            call_sid=session.call_sid,
        )

    def get_session(self, stream_sid: str) -> Optional[CallSession]:
        """Get session by stream SID."""
        return self._sessions.get(stream_sid)

    def get_session_by_call_sid(self, call_sid: str) -> Optional[CallSession]:
        """Get session by call SID."""
        stream_sid = self._call_sid_map.get(call_sid)
        if stream_sid:
            return self._sessions.get(stream_sid)
        return None

    def end_session(self, stream_sid: str) -> Optional[CallSession]:
        """
        Mark a session as ended and remove from active sessions.
        Returns the ended session for post-processing.
        """
        session = self._sessions.pop(stream_sid, None)
        if session:
            session.status = CallStatus.ENDED
            session.ended_at = datetime.utcnow()
            session.duration_seconds = (
                session.ended_at - session.started_at
            ).total_seconds()
            self._call_sid_map.pop(session.call_sid, None)
            
            # Remove from Redis
            asyncio.create_task(redis_manager.delete_session(session.call_sid))
            
            # Record usage in billing system
            # Note: We use clinic_id as user_id mapping
            if session.agent_config and session.agent_config.clinic_id:
                billing_service.record_usage(
                    user_id=session.agent_config.clinic_id,
                    duration_seconds=session.duration_seconds
                )
            
            logger.info(
                "session_ended",
                call_sid=session.call_sid,
                duration=round(session.duration_seconds, 1),
                interruptions=session.interruption_count,
            )
        return session

    @property
    def active_count(self) -> int:
        """Number of active sessions."""
        return len(self._sessions)

    def get_all_active(self) -> list[CallSession]:
        """Get all active sessions."""
        return list(self._sessions.values())

    def get_all_active_summary(self) -> list[dict]:
        """Get a summary of all active sessions for the dashboard."""
        return [
            {
                "call_sid": s.call_sid,
                "caller_number": s.caller_number,
                "status": s.status.value,
                "started_at": s.started_at.isoformat(),
                "duration_seconds": (datetime.utcnow() - s.started_at).total_seconds(),
                "interruption_count": s.interruption_count,
            }
            for s in self._sessions.values()
        ]

    # ── Stale Session Cleanup ──────────────────────────────

    async def _cleanup_loop(self) -> None:
        """Periodically check for and remove stale sessions."""
        try:
            while True:
                await asyncio.sleep(CLEANUP_INTERVAL_SECONDS)
                self._cleanup_stale_sessions()
        except asyncio.CancelledError:
            pass

    def _cleanup_stale_sessions(self) -> None:
        """Remove sessions that have been inactive for too long."""
        now = time.time()
        stale_sids = []

        for stream_sid, session in self._sessions.items():
            last_activity = session.last_activity_timestamp
            if last_activity > 0 and (now - last_activity) > STALE_SESSION_TIMEOUT_SECONDS:
                stale_sids.append(stream_sid)

        for sid in stale_sids:
            session = self._sessions.pop(sid, None)
            if session:
                self._call_sid_map.pop(session.call_sid, None)
                logger.warning(
                    "stale_session_cleaned",
                    call_sid=session.call_sid,
                    stream_sid=sid,
                    idle_seconds=round(now - session.last_activity_timestamp, 1),
                )

        if stale_sids:
            logger.info("stale_sessions_cleaned", count=len(stale_sids))


# Global session manager instance
session_manager = SessionManager()
