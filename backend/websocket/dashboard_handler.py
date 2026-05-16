"""
Callisha — Dashboard WebSocket Handler
=====================================

Broadcasts live call events (transcripts, state changes, metrics)
to the administrative dashboard for real-time monitoring.
"""

from fastapi import APIRouter, WebSocket, WebSocketDisconnect
from typing import List, Dict, Any
import asyncio
import json

from utils.logging import get_logger
from utils.events import event_bus, EventType

logger = get_logger("dashboard_ws")
router = APIRouter()

class DashboardConnectionManager:
    def __init__(self):
        self.active_connections: List[WebSocket] = []

    async def connect(self, websocket: WebSocket):
        await websocket.accept()
        self.active_connections.append(websocket)
        logger.info("dashboard_ui_connected", count=len(self.active_connections))

    def disconnect(self, websocket: WebSocket):
        if websocket in self.active_connections:
            self.active_connections.remove(websocket)
            logger.info("dashboard_ui_disconnected", count=len(self.active_connections))

    async def broadcast(self, message: Dict[str, Any]):
        if not self.active_connections:
            return
            
        dead_connections = []
        payload = json.dumps(message)
        
        for connection in self.active_connections:
            try:
                await connection.send_text(payload)
            except Exception:
                dead_connections.append(connection)
        
        for dead in dead_connections:
            self.disconnect(dead)

manager = DashboardConnectionManager()

@router.websocket("/ws/dashboard")
async def dashboard_websocket(websocket: WebSocket, token: str = None):
    """
    WebSocket for the frontend dashboard.
    Requires a valid user token for authentication.
    """
    if not token:
        # Check query params
        token = websocket.query_params.get("token")
        
    if not token:
        await websocket.close(code=4001) # Unauthorized
        return

    # TODO: Verify JWT token with Supabase
    # For now, we allow if token exists, but in production, we must verify the signature
    
    await manager.connect(websocket)
    try:
        while True:
            await websocket.receive_text()
    except WebSocketDisconnect:
        manager.disconnect(websocket)
    except Exception as e:
        logger.error("dashboard_ws_error", error=str(e))
        manager.disconnect(websocket)

# ── Event Listeners ──

async def start_event_broadcaster():
    """Subscribe to internal events and broadcast them to connected dashboards."""
    logger.info("event_broadcaster_starting")
    
    # Listen to all events and forward them
    async def forward_event(event_type: EventType, data: Any):
        await manager.broadcast({
            "type": event_type.value,
            "data": data
        })

    # Subscribe to key events
    for event_type in EventType:
        event_bus.on(event_type, forward_event)
