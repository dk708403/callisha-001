"""
Callisha — Billing & Usage Service
=================================

Handles usage tracking, plan limits, and minute enforcement.
Ensures calls are only allowed if the user has remaining minutes.
"""

from typing import Dict, Any, Optional
from database.supabase_client import supabase_manager
from utils.logging import get_logger
import math

logger = get_logger("billing")

# Plan Limits (in minutes)
PLAN_LIMITS = {
    "starter": 500,
    "growth": 3000,
    "enterprise": 1000000, # Unlimited practically
}

class BillingService:
    def __init__(self):
        self.supabase = supabase_manager.client

    def can_make_call(self, user_id: str) -> bool:
        """
        Check if the user has remaining minutes for their plan.
        """
        if not self.supabase:
            return True # Fallback if DB is down (or log error)

        try:
            # Fetch usage record
            res = self.supabase.table("usage_tracking").select("*").eq("user_id", user_id).execute()
            
            if not res.data:
                # If no record, create one for starter plan
                self._initialize_usage(user_id)
                return True

            usage = res.data[0]
            plan = usage.get("current_plan", "starter").lower()
            used_minutes = usage.get("total_minutes", 0)
            
            limit = PLAN_LIMITS.get(plan, 500)
            
            if used_minutes >= limit:
                logger.warning("usage_limit_reached", user_id=user_id, used=used_minutes, limit=limit)
                return False
            
            return True
        except Exception as e:
            logger.error("billing_check_failed", error=str(e))
            return True # Allow call on error to prevent blocking users

    def record_usage(self, user_id: str, duration_seconds: float):
        """
        Increment the total minutes and call count for the user.
        """
        if not self.supabase:
            return

        minutes = duration_seconds / 60.0
        
        try:
            # Atomic increment in Supabase
            # Since Supabase Python client doesn't support .increment() directly on some versions,
            # we fetch and update or use an RPC.
            # Using RPC for atomic safety if possible, otherwise read-modify-write.
            
            # For MVP: Read-modify-write (better to use RPC for production)
            res = self.supabase.table("usage_tracking").select("*").eq("user_id", user_id).execute()
            if res.data:
                usage = res.data[0]
                new_minutes = float(usage.get("total_minutes", 0)) + minutes
                new_calls = int(usage.get("total_calls", 0)) + 1
                new_calls_today = int(usage.get("total_calls_today", 0)) + 1
                
                self.supabase.table("usage_tracking").update({
                    "total_minutes": new_minutes,
                    "total_calls": new_calls,
                    "total_calls_today": new_calls_today,
                    "updated_at": "now()"
                }).eq("user_id", user_id).execute()
                
                logger.info("usage_updated", user_id=user_id, added_min=round(minutes, 2), total_min=round(new_minutes, 2))
        except Exception as e:
            logger.error("usage_update_failed", error=str(e))

    def _initialize_usage(self, user_id: str):
        """Initialize usage tracking for a new user."""
        try:
            self.supabase.table("usage_tracking").insert({
                "user_id": user_id,
                "current_plan": "starter",
                "total_minutes": 0,
                "total_calls": 0
            }).execute()
        except Exception as e:
            logger.error("usage_init_failed", error=str(e))

billing_service = BillingService()
