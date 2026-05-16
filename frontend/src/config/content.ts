import { AppContent, VoiceConfig } from "@/types/config";

export const APP_CONTENT: AppContent = {
  branding: {
    name: "CALLISHA",
    tagline: "AI Voice Agents that handle calls like real humans",
    description: "Automate bookings, follow-ups, reminders, support and sales calls with AI voice agents built for India — fluent in Hindi, English and Hinglish."
  },
  socialProof: {
    stats: [
      { value: "20,000+", label: "Calls handled / month" },
      { value: "85%", label: "Automation rate" },
      { value: "<300ms", label: "Voice response latency" },
      { value: "24/7", label: "AI availability" }
    ],
    clients: ["Apollo Clinics", "Lenskart Care", "Urban Homes", "PolicyKart", "EduPro", "Zylo Motors"]
  },
  faqs: [
    { 
      q: "How do AI minutes work?", 
      a: "AI minutes are calculated based on the total duration of active conversations your AI agents handle. We track them in real-time on your dashboard." 
    },
    { 
      q: "Can I upgrade anytime?", 
      a: "Yes, you can upgrade your plan at any time. The difference in pricing will be prorated for the remainder of your billing cycle." 
    },
    { 
      q: "Does CALLISHA support Hindi?", 
      a: "Absolutely. We are built for India. Our agents are fluent in Hindi, English, and Hinglish, optimized for local accents." 
    },
    { 
      q: "Can AI transfer calls to humans?", 
      a: "Yes. In the Pro and Business plans, you can set triggers for the AI to seamlessly hand off calls to your human team based on specific intent or complexity." 
    },
    { 
      q: "What integrations are supported?", 
      a: "We support Google Sheets, HubSpot, Zoho, Salesforce out of the box, plus thousands of apps via Zapier and custom Webhooks." 
    },
    { 
      q: "Can I upload clinic PDFs?", 
      a: "Yes. You can upload clinical manuals, FAQs, and procedures as PDFs to train your AI agents on your specific business knowledge." 
    },
    { 
      q: "Is onboarding included?", 
      a: "Business plans include white-glove onboarding. Starter and Pro plans have access to our detailed setup documentation and email support." 
    }
  ],
  integrations: [
    { name: "Google Sheets", icon: "📅", desc: "Sync appointments automatically.", status: "Connected" },
    { name: "HubSpot", icon: "CRM", desc: "Push leads and call data to GHL.", status: "Not Connected" },
    { name: "Salesforce", icon: "SF", desc: "Enterprise CRM sync.", status: "Not Connected" },
    { name: "Zoho CRM", icon: "Z", desc: "Popular Indian CRM sync.", status: "Not Connected" },
    { name: "WhatsApp", icon: "💬", desc: "Send follow-up messages via AI.", status: "Connected" },
    { name: "Slack", icon: "S", desc: "Get real-time alerts for calls.", status: "Not Connected" },
    { name: "Zapier", icon: "Z", desc: "Automate anything with 5000+ apps.", status: "Active" },
    { name: "Twilio", icon: "T", desc: "Phone system for your agents.", status: "Configured" }
  ]
};

export const VOICES: VoiceConfig[] = [
  { 
    id: "rachel", 
    name: "Rachel", 
    languages: ["English", "Hindi"], 
    tone: "Professional, Warm", 
    color: "var(--gradient-brand)",
    sampleText: "Namaste, this is Rachel. How can I help you today?"
  },
  { 
    id: "drew", 
    name: "Drew", 
    languages: ["English", "Hinglish"], 
    tone: "Friendly, Casual", 
    color: "linear-gradient(135deg, oklch(0.65 0.18 220), oklch(0.62 0.2 285))",
    sampleText: "Hi there, I'm Drew. Looking to book an appointment?"
  },
  { 
    id: "clyde", 
    name: "Clyde", 
    languages: ["English"], 
    tone: "Authoritative, Clear", 
    color: "linear-gradient(135deg, oklch(0.7 0.16 200), oklch(0.6 0.18 262))",
    sampleText: "Hello, this is Clyde. I'm here to assist with your query."
  },
  { 
    id: "bella", 
    name: "Bella", 
    languages: ["Hindi", "Marathi"], 
    tone: "Soft, Reassuring", 
    color: "linear-gradient(135deg, oklch(0.8 0.12 30), oklch(0.7 0.15 60))",
    sampleText: "Namaste, main Bella hoon. Main aapki kya madad kar sakti hoon?"
  }
];
