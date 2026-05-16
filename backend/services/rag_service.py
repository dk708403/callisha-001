import os
from typing import List, Dict, Any
from io import BytesIO
from pypdf import PdfReader
import tiktoken
from openai import OpenAI
from supabase import create_client, Client
from config.settings import get_settings
import structlog

settings = get_settings()

logger = structlog.get_logger(__name__)

class RAGService:
    def __init__(self):
        self.openai = OpenAI(api_key=settings.openai_api_key)
        self.supabase: Client = create_client(
            settings.supabase_url,
            settings.supabase_service_key # Use service key for background processing
        )
        self.tokenizer = tiktoken.get_encoding("cl100k_base")

    async def process_knowledge_file(self, file_id: str, agent_id: str):
        """
        Main entry point for processing a knowledge file.
        1. Fetch file info
        2. Download from storage
        3. Extract text
        4. Chunk
        5. Embed & Store
        """
        try:
            # 1. Fetch file info
            file_data = self.supabase.table("knowledge_files").select("*").eq("id", file_id).single().execute()
            if not file_data.data:
                raise Exception(f"File {file_id} not found")
            
            file_info = file_data.data
            file_url = file_info["file_url"]

            # Update status
            self.supabase.table("knowledge_files").update({"processing_status": "extracting"}).eq("id", file_id).execute()

            # 2. Download from storage
            response = self.supabase.storage.from_("knowledge-files").download(file_url)
            file_bytes = BytesIO(response)

            # 3. Extract text
            text = ""
            if file_url.endswith(".pdf"):
                reader = PdfReader(file_bytes)
                for page in reader.pages:
                    text += page.extract_text() + "\n"
            else:
                text = response.decode("utf-8")

            # Clean text
            text = " ".join(text.split())

            # 4. Chunk text
            self.supabase.table("knowledge_files").update({"processing_status": "chunking"}).eq("id", file_id).execute()
            chunks = self._chunk_text(text)

            # 5. Embed & Store
            self.supabase.table("knowledge_files").update({"processing_status": "embedding"}).eq("id", file_id).execute()
            
            # Batch process embeddings
            batch_size = 20
            for i in range(0, len(chunks), batch_size):
                batch = chunks[i:i+batch_size]
                embeddings = self._generate_embeddings(batch)
                
                records = []
                for j, chunk_text in enumerate(batch):
                    records.append({
                        "agent_id": agent_id,
                        "chunk_text": chunk_text,
                        "embedding": embeddings[j],
                        "metadata": {"source_file": file_info["file_name"], "chunk_index": i + j}
                    })
                
                self.supabase.table("embeddings").insert(records).execute()

            # Final update
            self.supabase.table("knowledge_files").update({"processing_status": "processed"}).eq("id", file_id).execute()
            logger.info("Knowledge file processed successfully", file_id=file_id, chunks=len(chunks))

        except Exception as e:
            logger.error("Failed to process knowledge file", error=str(e), file_id=file_id)
            self.supabase.table("knowledge_files").update({"processing_status": "error"}).eq("id", file_id).execute()
            raise

    def _chunk_text(self, text: str, chunk_size: int = 800, overlap: int = 100) -> List[str]:
        """Simple semantic chunking by character count with overlap."""
        chunks = []
        start = 0
        while start < len(text):
            end = start + chunk_size
            # Try to find a good breaking point (period, newline, etc.)
            if end < len(text):
                # Search for the last period in the lookback area
                lookback = text[end-100:end]
                last_period = lookback.rfind(".")
                if last_period != -1:
                    end = end - 100 + last_period + 1
            
            chunk = text[start:end].strip()
            if chunk:
                chunks.append(chunk)
            
            start = end - overlap
            if start < 0: start = 0
            if end >= len(text): break
            
        return chunks

    def _generate_embeddings(self, texts: List[str]) -> List[List[float]]:
        """Generate embeddings using OpenAI batch API."""
        response = self.openai.embeddings.create(
            model="text-embedding-3-small",
            input=texts
        )
        return [data.embedding for data in response.data]

    async def query(self, agent_id: str, question: str, match_count: int = 5) -> List[Dict[str, Any]]:
        """Semantic search query."""
        # 1. Generate query embedding
        query_embedding_res = self.openai.embeddings.create(
            model="text-embedding-3-small",
            input=question
        )
        query_embedding = query_embedding_res.data[0].embedding

        # 2. RPC call to match_embeddings (pgvector function)
        result = self.supabase.rpc(
            "match_embeddings",
            {
                "query_embedding": query_embedding,
                "match_threshold": 0.5,
                "match_count": match_count,
                "target_agent_id": agent_id
            }
        ).execute()

        return result.data or []

    async def get_rag_response(self, agent_id: str, question: str) -> Dict[str, Any]:
        """Full RAG pipeline: retrieval + generation."""
        # 1. Retrieve context
        chunks = await self.query(agent_id, question)
        context = "\n---\n".join([c["chunk_text"] for c in chunks])

        # 2. Generate response with strict system prompt
        system_prompt = (
            "You are an AI voice assistant for a business. "
            "Only answer using the provided business knowledge context below.\n\n"
            f"CONTEXT:\n{context}\n\n"
            "If the information is unavailable in the context, politely say: 'I could not find that information.' "
            "Never invent details. Never hallucinate pricing, timings, or appointments."
        )

        response = self.openai.chat.completions.create(
            model="gpt-4o-mini",
            messages=[
                {"role": "system", "content": system_prompt},
                {"role": "user", "content": question}
            ],
            temperature=0, # Deterministic for accuracy
            max_tokens=300
        )

        return {
            "answer": response.choices[0].message.content,
            "retrieved_chunks": chunks
        }
