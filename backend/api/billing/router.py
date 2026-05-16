from fastapi import APIRouter, HTTPException, Depends
from database.supabase_client import supabase_manager
from api.auth.router import get_current_user # Assuming this exists or using a dummy for now

router = APIRouter(prefix="/api/billing", tags=["billing"])

@router.get("/usage")
async def get_usage_metrics(user_id: str = "default_user"):
    """Get current billing period usage metrics from Supabase."""
    try:
        res = supabase_manager.client.table("usage_tracking").select("*").eq("user_id", user_id).execute()
        if not res.data:
            return {
                "total_minutes": 0,
                "total_calls": 0,
                "current_plan": "starter",
                "limit_minutes": 500
            }
        
        usage = res.data[0]
        plan = usage.get("current_plan", "starter")
        
        # Mapping plan to limits
        limits = {"starter": 500, "growth": 3000, "enterprise": 1000000}
        
        return {
            "total_minutes": round(usage.get("total_minutes", 0), 2),
            "total_calls": usage.get("total_calls", 0),
            "current_plan": plan,
            "limit_minutes": limits.get(plan.lower(), 500),
            "updated_at": usage.get("updated_at")
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
