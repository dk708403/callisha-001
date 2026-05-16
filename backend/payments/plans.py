"""
Callisha — Razorpay SaaS Plans Config
"""

PLANS = {
    "starter": {
        "id": "plan_starter_001",
        "name": "Starter",
        "price_inr": 4999,
        "included_minutes": 500,
        "overage_rate_inr": 10,  # Per minute
        "features": ["1 Phone Number", "Basic Prompts", "Email Support"]
    },
    "growth": {
        "id": "plan_growth_001",
        "name": "Growth",
        "price_inr": 14999,
        "included_minutes": 2000,
        "overage_rate_inr": 8,
        "features": ["3 Phone Numbers", "Custom AI Voices", "n8n Webhooks", "Priority Support"]
    },
    "enterprise": {
        "id": "plan_enterprise_001",
        "name": "Enterprise",
        "price_inr": "Custom",
        "included_minutes": "Unlimited",
        "overage_rate_inr": "Custom",
        "features": ["Unlimited Numbers", "White-Glove Onboarding", "Dedicated Account Manager"]
    }
}
