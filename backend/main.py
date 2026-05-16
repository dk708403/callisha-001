"""
Callisha AI Voice Receptionist — Main Application
==================================================

Architecture: STT (Deepgram) → LLM (GPT-4o) → TTS (ElevenLabs)

Pipeline:
    Customer Call → Twilio → Deepgram STT → GPT-4o → ElevenLabs TTS → Caller

Run:
    uvicorn main:app --host 0.0.0.0 --port 8000 --reload
"""

import time
import asyncio
from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from config.settings import get_settings
from integrations_twilio import incoming_calls
from websocket import media_handler, dashboard_handler
from database.supabase_client import supabase_manager
from database.redis_client import redis_manager
from utils.logging import setup_logging, get_logger
import sentry_sdk
from integrations_twilio.incoming_calls import router as twilio_voice_router
from integrations_twilio.webhooks import router as twilio_status_router
from websocket.media_handler import router as ws_router

# SaaS APIs
from api.auth.router import router as auth_router
from api.organizations.router import router as orgs_router
from api.agents.router import router as agents_router
from api.calls.router import router as calls_router
from api.appointments.router import router as appointments_router
from api.workflows.router import router as workflows_router
from api.billing.router import router as billing_router
from api.analytics.router import router as analytics_router
from api.knowledge.router import router as knowledge_router

from services.session_manager import session_manager
from models.schemas import HealthResponse
from utils.events import event_bus, EventType
from utils.metrics import metrics_collector

# ── Initialize Logging ──────────────────────────────────────
setup_logging()
logger = get_logger("main")

# ── Initialize Sentry ───────────────────────────────────────
settings = get_settings()
if settings.sentry_dsn:
    sentry_sdk.init(
        dsn=settings.sentry_dsn,
        traces_sample_rate=1.0,
        profiles_sample_rate=1.0,
        environment=settings.environment
    )
    logger.info("sentry_initialized")

# ── Track Uptime ────────────────────────────────────────────
_start_time = time.time()


# ── Lifecycle Management ────────────────────────────────────

@asynccontextmanager
async def lifespan(app: FastAPI):
    """Async lifecycle — startup and shutdown hooks."""
    settings = get_settings()
    logger.info("app_startup")
    
    # 1. Start the dashboard event broadcaster
    asyncio.create_task(dashboard_handler.start_event_broadcaster())
    
    # 2. Connect to Redis
    await redis_manager.connect()
    
    logger.info(
        "server_starting",
        host=settings.host,
        port=settings.port,
        debug=settings.debug,
        public_url=settings.server_public_url,
    )

    # Validate critical configuration
    warnings = []
    if not settings.openai_api_key:
        warnings.append("OPENAI_API_KEY not set — LLM brain will not work")
    if not settings.deepgram_api_key:
        warnings.append("DEEPGRAM_API_KEY not set — speech-to-text will not work")
    if not settings.elevenlabs_api_key:
        warnings.append("ELEVENLABS_API_KEY not set — text-to-speech will not work")
    if not settings.twilio_account_sid:
        warnings.append("TWILIO_ACCOUNT_SID not set — telephony will not work")
    if not settings.supabase_url:
        warnings.append("SUPABASE_URL not set — database storage will not work")

    for w in warnings:
        logger.warning("config_warning", message=w)

    logger.info("server_ready", warnings=len(warnings))

    yield  # Server is running

    # Shutdown
    await redis_manager.disconnect()
    logger.info(
        "server_shutting_down",
        active_calls=session_manager.active_count,
        uptime_seconds=round(time.time() - _start_time, 1),
    )


# ── FastAPI App ─────────────────────────────────────────────

app = FastAPI(
    title="Callisha AI Voice Receptionist",
    description="AI-powered phone receptionist: Deepgram STT → GPT-4o → ElevenLabs TTS",
    version="0.2.0",
    lifespan=lifespan,
)

# ── Middleware ──────────────────────────────────────────────

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ── Routes ──────────────────────────────────────────────────

app.include_router(twilio_voice_router)
app.include_router(twilio_status_router)
app.include_router(ws_router)

# Internal APIs
app.include_router(auth_router)
app.include_router(orgs_router)
app.include_router(agents_router)
app.include_router(incoming_calls.router)
app.include_router(media_handler.router)
app.include_router(dashboard_handler.router)
app.include_router(calls_router)
app.include_router(appointments_router)
app.include_router(workflows_router)
app.include_router(billing_router)
app.include_router(analytics_router)
app.include_router(knowledge_router)


@app.get("/", tags=["health"])
async def root():
    """Root endpoint."""
    return {
        "name": "Callisha AI Voice Receptionist",
        "version": "0.2.0",
        "architecture": "Deepgram STT → GPT-4o LLM → ElevenLabs TTS",
        "status": "running",
    }


@app.get("/health", response_model=HealthResponse, tags=["health"])
async def health_check():
    """Health check."""
    return HealthResponse(
        status="ok",
        version="0.2.0",
        uptime_seconds=round(time.time() - _start_time, 1),
    )


@app.get("/status", tags=["health"])
async def status():
    """Detailed status with pipeline configuration."""
    settings = get_settings()
    return {
        "status": "ok",
        "version": "0.2.0",
        "uptime_seconds": round(time.time() - _start_time, 1),
        "active_calls": session_manager.active_count,
        "pipeline": {
            "stt": {
                "provider": "Deepgram",
                "model": settings.deepgram_model,
                "configured": bool(settings.deepgram_api_key),
            },
            "llm": {
                "provider": "OpenAI",
                "model": settings.llm_model,
                "configured": bool(settings.openai_api_key),
            },
            "tts": {
                "provider": "ElevenLabs",
                "model": settings.elevenlabs_model_id,
                "voice_id": settings.elevenlabs_voice_id,
                "output_format": "ulaw_8000",
                "configured": bool(settings.elevenlabs_api_key),
            },
        },
        "telephony": {
            "provider": "Twilio",
            "configured": bool(settings.twilio_account_sid),
        },
        "database": {
            "provider": "Supabase",
            "configured": bool(settings.supabase_url),
            "connected": bool(supabase_manager.client),
        },
        "cache": {
            "provider": "Redis",
            "configured": bool(settings.redis_url),
            "connected": redis_manager.connected,
        },
        "monitoring": {
            "provider": "Sentry",
            "configured": bool(settings.sentry_dsn),
            "environment": settings.environment,
        },
        "automation": {
            "provider": "n8n",
            "configured": bool(settings.n8n_base_url),
        },
        "public_url": settings.server_public_url,
    }


@app.get("/metrics", tags=["observability"])
async def get_metrics():
    """Get system metrics for all calls."""
    return {
        "aggregate": metrics_collector.get_aggregate_summary(),
        "active_calls": metrics_collector.get_active_calls_summary(),
    }


@app.get("/events", tags=["observability"])
async def get_events(limit: int = 50, event_type: str = None):
    """Get recent system events."""
    et = None
    if event_type:
        try:
            et = EventType(event_type)
        except ValueError:
            pass
    return {
        "events": event_bus.get_recent_events(limit=limit, event_type=et),
        "counts": event_bus.get_event_counts(),
    }


@app.get("/active-calls", tags=["observability"])
async def get_active_calls():
    """Get all active call sessions."""
    return {
        "count": session_manager.active_count,
        "calls": session_manager.get_all_active_summary(),
    }


# ── Direct Run ──────────────────────────────────────────────

if __name__ == "__main__":
    import uvicorn

    settings = get_settings()
    uvicorn.run(
        "main:app",
        host=settings.host,
        port=settings.port,
        reload=settings.debug,
        log_level=settings.log_level.lower(),
    )
