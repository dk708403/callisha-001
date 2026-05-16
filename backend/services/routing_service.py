"""
Callisha — Multi-tenant Routing Engine
======================================
Determines which AI agent and configuration should handle an incoming call
based on the destination phone number.
"""

from typing import Optional, Dict, Any
from database.supabase_client import supabase_manager
from utils.logging import get_logger
from models.schemas import AgentConfig

logger = get_logger("routing")

class RoutingService:
    def __init__(self):
        self.supabase = supabase_manager.client

    async def resolve_agent_for_number(self, dialed_number: str) -> Optional[AgentConfig]:
        """
        Look up the agent configuration assigned to a specific phone number.
        Returns AgentConfig if found, else None.
        """
        if not self.supabase:
            logger.warning("routing_failed_no_supabase")
            return None

        try:
            # 1. Lookup the number in the phone_numbers table
            res = self.supabase.table("phone_numbers") \
                .select("agent_id, user_id") \
                .eq("phone_number", dialed_number) \
                .eq("is_active", True) \
                .single() \
                .execute()

            if not res.data:
                logger.info("routing_number_not_found", number=dialed_number)
                return None

            agent_id = res.data["agent_id"]
            if not agent_id:
                logger.warning("routing_number_unassigned", number=dialed_number)
                return None

            # 2. Fetch the full agent configuration
            agent_res = self.supabase.table("agents") \
                .select("*") \
                .eq("id", agent_id) \
                .single() \
                .execute()

            if agent_res.data:
                logger.info("routing_resolved", number=dialed_number, agent=agent_res.data.get("agent_name"))
                return AgentConfig(**agent_res.data)

        except Exception as e:
            logger.error("routing_error", number=dialed_number, error=str(e))
        
        return None

routing_service = RoutingService()
