import { LucideIcon } from "lucide-react";

export interface PlanFeature {
  label: string;
  included: boolean;
  isNew?: boolean;
  bold?: boolean;
}

export interface PlanConfig {
  id: string;
  name: string;
  description: string;
  priceMonthly: number | "Custom";
  priceYearly: number | "Custom";
  minutesIncluded: number | "Unlimited";
  overageRate?: string;
  tagline: string;
  ctaText: string;
  ctaLink: string;
  popular?: boolean;
  features: string[]; // For simple lists
  detailedFeatures?: PlanFeature[]; // For comparison tables
}

export interface AppContent {
  branding: {
    name: string;
    tagline: string;
    description: string;
  };
  socialProof: {
    stats: { value: string; label: string }[];
    clients: string[];
  };
  faqs: { q: string; a: string }[];
  integrations: { name: string; icon: string; desc: string; status: string }[];
}

export interface VoiceConfig {
  id: string;
  name: string;
  languages: string[];
  tone: string;
  color: string;
  sampleText: string;
}
