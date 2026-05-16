import { PlanConfig } from "@/types/config";

export const PLANS: PlanConfig[] = [
  {
    id: "starter",
    name: "Starter",
    description: "Perfect for small clinics & solo businesses",
    priceMonthly: 4999,
    priceYearly: 3999,
    minutesIncluded: 1000,
    overageRate: "₹4/min",
    tagline: "Launch your first AI receptionist",
    ctaText: "Start Free Trial",
    ctaLink: "/signup",
    features: [
      "1 AI Voice Agent",
      "1,000 AI call minutes",
      "PDF Knowledge Base upload",
      "Appointment booking workflows",
      "Hindi + English support",
      "Call Transcripts & Summaries",
      "Google Sheets integration"
    ]
  },
  {
    id: "pro",
    name: "Pro",
    description: "For growing clinics & businesses",
    priceMonthly: 14999,
    priceYearly: 11999,
    minutesIncluded: 5000,
    overageRate: "₹3/min",
    tagline: "Scale customer communication",
    popular: true,
    ctaText: "Launch AI Agents",
    ctaLink: "/signup",
    features: [
      "5 AI Voice Agents",
      "5,000 AI call minutes",
      "CRM integrations",
      "Human call transfer",
      "AI Sentiment Detection",
      "API Access",
      "Priority Support"
    ]
  },
  {
    id: "business",
    name: "Business",
    description: "For high-volume operations & enterprises",
    priceMonthly: "Custom",
    priceYearly: "Custom",
    minutesIncluded: "Unlimited",
    overageRate: "Custom",
    tagline: "Enterprise Infrastructure",
    ctaText: "Talk to Sales",
    ctaLink: "/contact",
    features: [
      "Unlimited AI Agents",
      "High-volume minutes",
      "Dedicated Infrastructure",
      "Private Integrations",
      "Custom Security Controls",
      "Dedicated Account Manager"
    ]
  }
];
