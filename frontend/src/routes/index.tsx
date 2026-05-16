import React from "react";
import { Link, createFileRoute } from "@tanstack/react-router";
import { Navbar } from "@/components/marketing/Navbar";
import { Footer } from "@/components/marketing/Footer";
import { Section } from "@/components/marketing/Section";
import { CallMockup } from "@/components/marketing/CallMockup";
import {
  PhoneIncoming, PhoneOutgoing, Languages, Database, CalendarCheck, UserCheck,
  BarChart3, Mic, Users2, Sparkles, ShieldCheck, Headphones, Check, ArrowRight,
} from "lucide-react";
import { PLANS } from "@/config/plans";
import { APP_CONTENT, VOICES } from "@/config/content";


export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "CALLISHA — AI Voice Agents for Indian Businesses" },
      { name: "description", content: "Automate inbound and outbound calls — bookings, follow-ups, reminders, support and sales. Hindi + English voice agents built for India." },
      { property: "og:title", content: "CALLISHA — AI Voice Agents for Indian Businesses" },
      { property: "og:description", content: "AI phone agents that handle calls like real humans. Built for Indian clinics, sales teams and SMBs." },
    ],
  }),
  component: Landing,
});

function Landing() {
  return (
    <div>
      <Navbar />
      <Hero />
      <SocialProof />
      <Features />
      <HowItWorks />
      <VoiceDemo />
      <Integrations />
      <PricingPreview />
      <Testimonials />
      <FAQ />
      <FinalCTA />
      <Footer />
    </div>
  );
}

function Hero() {
  return (
    <section className="relative overflow-hidden">
      <div className="absolute inset-0 -z-10 grid-bg opacity-60" />
      <div className="mx-auto grid max-w-7xl gap-14 px-6 py-16 lg:grid-cols-2 lg:py-24">
        <div className="animate-fade-up">
          <div className="inline-flex items-center gap-2 rounded-full border border-border bg-white/70 px-3 py-1 text-xs font-medium text-muted-foreground">
            <span className="h-1.5 w-1.5 animate-pulse rounded-full" style={{ background: "var(--brand)" }} />
            New · Hindi + English voice agents, live now
          </div>
          <h1 className="mt-5 text-balance text-5xl font-semibold leading-[1.05] tracking-tight sm:text-6xl">
            {APP_CONTENT.branding.tagline.split(" ").map((w, i) => i > 4 ? <span key={i} className="gradient-text">{w} </span> : w + " ")}
          </h1>
          <p className="mt-5 max-w-xl text-pretty text-lg text-muted-foreground">
            {APP_CONTENT.branding.description}
          </p>
          <div className="mt-7 flex flex-wrap items-center gap-3">
            <Link to="/signup" className="btn-brand inline-flex items-center gap-2 rounded-xl px-5 py-3 text-sm font-medium">
              Start free trial <ArrowRight className="h-4 w-4" />
            </Link>
            <Link to="/contact" className="btn-ghost-brand inline-flex items-center gap-2 rounded-xl px-5 py-3 text-sm font-medium">
              Book a demo
            </Link>
          </div>
          <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-muted-foreground">
            <Badge icon={<ShieldCheck className="h-3.5 w-3.5" />} label="GDPR & DPDP ready" />
            <Badge icon={<Headphones className="h-3.5 w-3.5" />} label="Indian accent optimised" />
            <Badge icon={<Sparkles className="h-3.5 w-3.5" />} label="Setup in 10 minutes" />
          </div>
        </div>
        <div className="relative">
          <CallMockup />
        </div>
      </div>
    </section>
  );
}

function Badge({ icon, label }: { icon: React.ReactNode; label: string }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-white/70 px-2.5 py-1 ring-1 ring-border">
      {icon} {label}
    </span>
  );
}

function SocialProof() {
  const stats = APP_CONTENT.socialProof.stats;
  return (
    <section className="mx-auto max-w-7xl px-6">
      <div className="glass rounded-2xl p-6 sm:p-8">
        <div className="grid items-center gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {stats.map((s) => (
            <div key={s.label}>
              <div className="text-3xl font-semibold tracking-tight">{s.value}</div>
              <div className="mt-1 text-sm text-muted-foreground">{s.label}</div>
            </div>
          ))}
        </div>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-x-10 gap-y-3 opacity-70">
          {APP_CONTENT.socialProof.clients.map((n) => (
            <div key={n} className="text-sm font-semibold tracking-wider text-muted-foreground">{n.toUpperCase()}</div>
          ))}
        </div>
      </div>
    </section>
  );
}

const FEATURES = [
  { icon: PhoneIncoming, title: "AI Inbound Calls", desc: "Pick up every call instantly — bookings, support, FAQs, qualification." },
  { icon: PhoneOutgoing, title: "AI Outbound Campaigns", desc: "Run reminder, follow-up and lead campaigns at scale, on autopilot." },
  { icon: Languages, title: "Hindi + English + Hinglish", desc: "Indian accents tuned for natural conversation across regions." },
  { icon: Database, title: "CRM Integrations", desc: "Two-way sync with HubSpot, Zoho, Salesforce and Google Sheets." },
  { icon: CalendarCheck, title: "Appointment Booking", desc: "Real-time calendar checks, confirmations and reschedules." },
  { icon: UserCheck, title: "Lead Qualification", desc: "Score leads, capture intent and route only hot leads to humans." },
  { icon: BarChart3, title: "Analytics Dashboard", desc: "Outcomes, sentiment, peak hours and conversion at a glance." },
  { icon: Mic, title: "Recordings & Transcripts", desc: "Searchable transcripts and recordings for every conversation." },
  { icon: Users2, title: "Multi-agent Setup", desc: "Different agents for sales, support, reminders — all in one place." },
];

function Features() {
  return (
    <Section
      eyebrow="Features"
      title={<>Everything you need to <span className="gradient-text">automate calls</span></>}
      description="A complete AI calling stack — designed to feel like a teammate, not a tool."
    >
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {FEATURES.map((f) => (
          <div key={f.title} className="group glass rounded-2xl p-5 transition-all hover:-translate-y-0.5 hover:shadow-md">
            <div className="grid h-10 w-10 place-items-center rounded-xl text-white" style={{ background: "var(--gradient-brand)" }}>
              <f.icon className="h-5 w-5" />
            </div>
            <div className="mt-4 text-base font-semibold">{f.title}</div>
            <p className="mt-1.5 text-sm text-muted-foreground">{f.desc}</p>
          </div>
        ))}
      </div>
    </Section>
  );
}

function HowItWorks() {
  const steps = [
    { n: "01", t: "Connect your business", d: "Plug in your CRM, calendar and call number. We import context in minutes." },
    { n: "02", t: "Train your AI agent", d: "Pick a voice, drop scripts or FAQs, set workflows. No code required." },
    { n: "03", t: "Go live, instantly", d: "Aanya answers and makes calls 24/7 — synced to your tools in real time." },
  ];
  return (
    <Section eyebrow="How it works" title="Live in under 10 minutes" description="Three simple steps from signup to your first automated call.">
      <div className="grid gap-4 md:grid-cols-3">
        {steps.map((s, i) => (
          <div key={s.n} className="relative glass rounded-2xl p-6">
            <div className="text-xs font-medium text-muted-foreground">STEP {s.n}</div>
            <div className="mt-2 text-lg font-semibold">{s.t}</div>
            <p className="mt-2 text-sm text-muted-foreground">{s.d}</p>
            {i < steps.length - 1 && <div className="absolute right-0 top-1/2 hidden h-px w-10 -translate-y-1/2 translate-x-full bg-border md:block" />}
          </div>
        ))}
      </div>
    </Section>
  );
}

function VoiceDemo() {
  const voices = VOICES;
  return (
    <Section eyebrow="Voice demo" title="Try Indian-accent voices" description="Sample agents tuned for natural Indian conversations.">
      <div className="grid gap-4 md:grid-cols-3">
        {voices.slice(0, 3).map((v) => (
          <div key={v.name} className="glass rounded-2xl p-5">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-base font-semibold">{v.name}</div>
                <div className="text-xs text-muted-foreground">{v.languages.join(" · ")}</div>
              </div>
              <button className="grid h-10 w-10 place-items-center rounded-full text-white shadow-md" style={{ background: v.color }} aria-label={`Play ${v.name}`}>
                <svg viewBox="0 0 24 24" className="h-4 w-4" fill="currentColor"><path d="M8 5v14l11-7z" /></svg>
              </button>
            </div>
            <div className="mt-4 flex h-12 items-center gap-[3px]">
              {Array.from({ length: 36 }).map((_, i) => (
                <span key={i} className="wave-bar w-[2.5px] rounded-full" style={{ height: `${10 + ((i * 7) % 32)}px`, background: v.color, animationDelay: `${i * 50}ms` }} />
              ))}
            </div>
            <div className="mt-3 rounded-lg bg-secondary/70 p-3 text-xs text-muted-foreground">
              "{v.sampleText}"
            </div>
            <div className="mt-1 text-[11px] text-muted-foreground">Tone: {v.tone}</div>
          </div>
        ))}
      </div>
    </Section>
  );
}

function Integrations() {
  const items = APP_CONTENT.integrations.map(i => i.name);
  return (
    <Section eyebrow="Integrations" title="Plug into the tools you already use" description="Two-way sync keeps every call, lead and booking up to date.">
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((n) => (
          <div key={n} className="glass flex items-center justify-between rounded-xl px-4 py-3.5 transition hover:-translate-y-0.5">
            <div className="flex items-center gap-3">
              <div className="grid h-9 w-9 place-items-center rounded-lg bg-secondary text-xs font-semibold">{n.slice(0,2).toUpperCase()}</div>
              <div className="text-sm font-medium">{n}</div>
            </div>
            <span className="rounded-full bg-[oklch(0.95_0.04_150)] px-2 py-0.5 text-[10px] font-medium text-[oklch(0.45_0.12_150)]">Connected</span>
          </div>
        ))}
      </div>
    </Section>
  );
}

function PricingPreview() {
  return (
    <Section eyebrow="Pricing" title="Simple, India-first pricing" description="Start free. Pay only for the minutes you use.">
      <div className="grid gap-4 lg:grid-cols-3">
        {PLANS.map((p) => (
          <div key={p.name} className={`glass relative rounded-2xl p-6 ${p.popular ? "ring-2 ring-[color:var(--brand)]" : ""}`}>
            {p.popular && (
              <div className="absolute -top-3 left-6 rounded-full px-2.5 py-0.5 text-[11px] font-semibold text-white" style={{ background: "var(--gradient-brand)" }}>
                Most popular
              </div>
            )}
            <div className="text-sm font-semibold">{p.name}</div>
            <div className="mt-2 flex items-baseline gap-1">
              <span className="text-4xl font-semibold tracking-tight">₹{p.priceMonthly.toLocaleString()}</span>
              <span className="text-sm text-muted-foreground">/mo</span>
            </div>
            <p className="mt-1 text-sm text-muted-foreground">{p.tagline}</p>
            <Link to={p.ctaLink} className={`mt-5 inline-flex w-full items-center justify-center rounded-xl px-4 py-2.5 text-sm font-medium ${p.popular ? "btn-brand" : "btn-ghost-brand"}`}>{p.ctaText}</Link>
            <ul className="mt-5 space-y-2 text-sm">
              {p.features.map((f) => (
                <li key={f} className="flex items-start gap-2"><Check className="mt-0.5 h-4 w-4 text-[oklch(0.5_0.14_150)]" /> <span className="text-muted-foreground">{f}</span></li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="mt-6 text-center">
        <Link to="/pricing" className="text-sm font-medium text-foreground underline-offset-4 hover:underline">See full pricing →</Link>
      </div>
    </Section>
  );
}

// Removed legacy PLANS array - now imported from @/config/plans

function Testimonials() {
  const items = [
    { name: "Dr. Riya Mehta", role: "Founder, Smile Dental", quote: "Callisha books and confirms 90% of our appointments. Front-desk load dropped overnight.", initials: "RM" },
    { name: "Karthik Iyer", role: "Sales Head, PolicyKart", quote: "Outbound qualification got 3x faster. Our agents only talk to hot leads now.", initials: "KI" },
    { name: "Ananya Verma", role: "Ops, Urban Homes", quote: "The Hindi voice is so natural that customers don't realise it's AI.", initials: "AV" },
  ];
  return (
    <Section eyebrow="Testimonials" title="Loved by Indian operators">
      <div className="grid gap-4 md:grid-cols-3">
        {items.map((t) => (
          <div key={t.name} className="glass rounded-2xl p-6">
            <div className="text-sm leading-relaxed text-foreground/90">"{t.quote}"</div>
            <div className="mt-5 flex items-center gap-3">
              <div className="grid h-10 w-10 place-items-center rounded-full text-white" style={{ background: "var(--gradient-brand)" }}>{t.initials}</div>
              <div>
                <div className="text-sm font-semibold">{t.name}</div>
                <div className="text-xs text-muted-foreground">{t.role}</div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </Section>
  );
}

function FAQ() {
  const faqs = APP_CONTENT.faqs;
  return (
    <Section eyebrow="FAQ" title="Questions, answered">
      <div className="mx-auto max-w-3xl divide-y divide-border rounded-2xl glass">
        {faqs.map((f, i) => (
          <details key={i} className="group p-5 [&_summary::-webkit-details-marker]:hidden">
            <summary className="flex cursor-pointer items-center justify-between text-sm font-medium">
              {f.q}
              <span className="ml-4 grid h-6 w-6 place-items-center rounded-full bg-secondary text-muted-foreground transition group-open:rotate-45">+</span>
            </summary>
            <p className="mt-3 text-sm text-muted-foreground">{f.a}</p>
          </details>
        ))}
      </div>
    </Section>
  );
}

function FinalCTA() {
  return (
    <section className="mx-auto max-w-7xl px-6 pb-24">
      <div className="relative overflow-hidden rounded-3xl p-10 text-center sm:p-16" style={{ background: "var(--gradient-brand)" }}>
        <div className="absolute inset-0 grid-bg opacity-20" />
        <h3 className="relative text-balance text-3xl font-semibold tracking-tight text-white sm:text-4xl">
          Start automating calls today
        </h3>
        <p className="relative mx-auto mt-3 max-w-xl text-white/85">
          Set up your first AI voice agent in 10 minutes. No credit card required.
        </p>
        <div className="relative mt-6 flex flex-wrap justify-center gap-3">
          <Link to="/signup" className="inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-medium text-foreground shadow-md hover:opacity-95">
            Start free trial <ArrowRight className="h-4 w-4" />
          </Link>
          <Link to="/contact" className="inline-flex items-center gap-2 rounded-xl border border-white/40 px-5 py-3 text-sm font-medium text-white hover:bg-white/10">
            Schedule a demo
          </Link>
        </div>
      </div>
    </section>
  );
}
