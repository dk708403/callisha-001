"""
Callisha — Redis State Store
===========================
Provides high-speed distributed session management for realtime calls.
Ensures session persistence across server restarts and horizontal scaling.
"""

import json
import redis.asyncio as redis
from typing import Optional, Any, Dict
from config.settings import get_settings
from utils.logging import get_logger

logger = get_logger("redis")

class RedisManager:
    def __init__(self):
        self.settings = get_settings()
        self._redis: Optional[redis.Redis] = None
        self.connected = False

    async def connect(self):
        """Initialize connection to Redis (Upstash or local)."""
        if not self.settings.redis_url:
            logger.warning("redis_url_missing_in_memory_fallback_only")
            return

        try:
            self._redis = redis.from_url(
                self.settings.redis_url,
                decode_responses=True,
                socket_timeout=5.0,
                retry_on_timeout=True
            )
            await self._redis.ping()
            self.connected = True
            logger.info("redis_connected", url=self.settings.redis_url[:20] + "...")
        except Exception as e:
            logger.error("redis_connection_failed", error=str(e))
            self.connected = False

    async def disconnect(self):
        if self._redis:
            await self._redis.close()

    async def set_session(self, call_sid: str, session_data: Dict[str, Any], expiry: int = 3600):
        """Store call session data with 1-hour expiration."""
        if not self.connected: return
        try:
            key = f"call:{call_sid}"
            await self._redis.set(key, json.dumps(session_data), ex=expiry)
        except Exception as e:
            logger.error("redis_set_session_failed", call_sid=call_sid, error=str(e))

    async def get_session(self, call_sid: str) -> Optional[Dict[str, Any]]:
        """Retrieve session data from Redis."""
        if not self.connected: return None
        try:
            key = f"call:{call_sid}"
            data = await self._redis.get(key)
            return json.loads(data) if data else None
        except Exception as e:
            logger.error("redis_get_session_failed", call_sid=call_sid, error=str(e))
            return None

    async def delete_session(self, call_sid: str):
        if not self.connected: return
        await self._redis.delete(f"call:{call_sid}")

    async def update_session_field(self, call_sid: str, field: str, value: Any):
        """Update a specific field in the session JSON without overwriting everything."""
        if not self.connected: return
        try:
            session = await self.get_session(call_sid)
            if session:
                session[field] = value
                await self.set_session(call_sid, session)
        except Exception as e:
            logger.error("redis_update_field_failed", field=field, error=str(e))

    # ── Pub/Sub for Realtime Events ──
    async def publish_event(self, channel: str, message: Dict[str, Any]):
        """Publish events for cross-server synchronization."""
        if not self.connected: return
        await self._redis.publish(channel, json.dumps(message))

redis_manager = RedisManager()
