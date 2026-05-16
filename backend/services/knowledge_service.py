"""
Callisha — Knowledge Retrieval Service
======================================

Handles semantic search across business documents stored in pgvector.
Used by the LLM Brain to fetch context during phone conversations.
"""

from typing import List, Dict, Any
import openai
from database.supabase_client import supabase_manager
from utils.logging import get_logger
from config.settings import get_settings

logger = get_logger("knowledge")

class KnowledgeService:
    def __init__(self):
        self.settings = get_settings()
        self.client = openai.OpenAI(api_key=self.settings.openai_api_key)
        self.supabase = supabase_manager.client

    def get_relevant_context(self, agent_id: str, query: str, limit: int = 3) -> tuple[str, list[dict]]:
        """
        Perform semantic search and return (combined text chunks, list of source metadata).
        """
        if not self.supabase:
            logger.warning("knowledge_retrieval_failed_no_supabase")
            return "", []

        try:
            # 1. Generate query embedding
            response = self.client.embeddings.create(
                model="text-embedding-3-small",
                input=query
            )
            query_embedding = response.data[0].embedding

            # 2. Search pgvector via Supabase RPC
            # Note: match_knowledge_chunks is the function defined in schema.sql
            res = self.supabase.rpc(
                "match_knowledge_chunks",
                {
                    "query_embedding": query_embedding,
                    "match_threshold": 0.5,
                    "match_count": limit,
                    "p_agent_id": agent_id
                }
            ).execute()

            chunks = res.data
            if not chunks:
                logger.debug("no_relevant_chunks_found", query=query[:50])
                return "", []

            # 3. Combine chunks into context string
            context = "\n\n".join([c["content"] for c in chunks])
            
            # 4. Prepare source metadata
            sources = [
                {
                    "content": c["content"],
                    "similarity": c.get("similarity"),
                    "metadata": c.get("metadata")
                } for c in chunks
            ]
            
            logger.info("knowledge_retrieved", chunks_count=len(chunks), query=query[:50])
            return context, sources

        except Exception as e:
            logger.error("knowledge_search_error", error=str(e))
            return "", []

knowledge_service = KnowledgeService()
