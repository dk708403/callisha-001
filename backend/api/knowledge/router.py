from fastapi import APIRouter, HTTPException, BackgroundTasks
from pydantic import BaseModel
from typing import List, Dict, Any
from services.rag_service import RAGService
import structlog

logger = structlog.get_logger(__name__)
router = APIRouter(prefix="/knowledge", tags=["knowledge"])
rag_service = RAGService()

class ProcessRequest(BaseModel):
    file_id: str
    agent_id: str

class QueryRequest(BaseModel):
    agent_id: str
    question: str

@router.post("/process")
async def process_file(request: ProcessRequest, background_tasks: BackgroundTasks):
    """Trigger background processing of an uploaded file."""
    background_tasks.add_task(
        rag_service.process_knowledge_file, 
        request.file_id, 
        request.agent_id
    )
    return {"status": "processing", "message": "Knowledge extraction started in background"}

@router.post("/query")
async def query_knowledge(request: QueryRequest):
    """Query the knowledge base using RAG."""
    try:
        response = await rag_service.get_rag_response(
            request.agent_id, 
            request.question
        )
        return response
    except Exception as e:
        logger.error("query_failed", error=str(e))
        raise HTTPException(status_code=500, detail=str(e))
