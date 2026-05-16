export function CallMockup() {
  const bars = Array.from({ length: 28 });
  return (
    <div className="relative">
      <div className="absolute -inset-8 -z-10 rounded-[36px] opacity-60 blur-3xl" style={{ background: "var(--gradient-brand)" }} />
      <div className="glass-strong relative rounded-3xl p-5 sm:p-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="relative">
              <div className="grid h-11 w-11 place-items-center rounded-full text-white" style={{ background: "var(--gradient-brand)" }}>
                <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 16.92V21a1 1 0 0 1-1.11 1A19.86 19.86 0 0 1 2 4.11 1 1 0 0 1 3 3h4.09a1 1 0 0 1 1 .75c.2.96.5 1.9.9 2.78a1 1 0 0 1-.23 1.09L7.21 9.17a16 16 0 0 0 7.62 7.62l1.55-1.55a1 1 0 0 1 1.09-.23c.88.4 1.82.7 2.78.9a1 1 0 0 1 .75 1Z"/></svg>
              </div>
              <span className="absolute -right-0.5 -top-0.5 h-3 w-3 rounded-full bg-[oklch(0.7_0.16_150)] ring-2 ring-white" />
            </div>
            <div>
              <div className="text-sm font-semibold">Aanya · Booking Agent</div>
              <div className="text-xs text-muted-foreground">Live call · 00:42</div>
            </div>
          </div>
          <div className="rounded-full bg-[oklch(0.95_0.04_150)] px-2.5 py-1 text-[11px] font-medium text-[oklch(0.45_0.12_150)]">
            On call
          </div>
        </div>

        <div className="mt-5 flex h-20 items-center justify-center gap-[3px] rounded-2xl bg-secondary/60 px-4">
          {bars.map((_, i) => (
            <span
              key={i}
              className="wave-bar w-[3px] rounded-full"
              style={{
                height: `${20 + (i % 6) * 8}px`,
                background: "var(--gradient-brand)",
                animationDelay: `${(i % 10) * 70}ms`,
              }}
            />
          ))}
        </div>

        <div className="mt-4 space-y-2.5">
          <Bubble role="ai" text="Namaste! This is Aanya from Smile Dental. Calling to confirm your appointment for tomorrow at 4 PM." />
          <Bubble role="user" text="Yes, can we reschedule to 6 PM?" />
          <Bubble role="ai" text="Sure, 6 PM is available. I've updated your booking and sent a WhatsApp confirmation." typing />
        </div>

        <div className="mt-5 grid grid-cols-3 gap-2 text-center">
          <Stat label="Intent" value="Reschedule" />
          <Stat label="Sentiment" value="Positive" tone="good" />
          <Stat label="Action" value="Booked · 6 PM" />
        </div>
      </div>

      <div className="animate-float absolute -left-6 top-10 hidden rounded-2xl glass px-3 py-2 text-xs shadow-md md:block">
        <div className="font-medium">CRM synced</div>
        <div className="text-muted-foreground">HubSpot · Lead updated</div>
      </div>
      <div className="animate-float absolute -right-4 bottom-8 hidden rounded-2xl glass px-3 py-2 text-xs shadow-md md:block" style={{ animationDelay: "1.2s" }}>
        <div className="font-medium">+1 booking</div>
        <div className="text-muted-foreground">Auto-confirmed · WhatsApp</div>
      </div>
    </div>
  );
}

function Bubble({ role, text, typing }: { role: "ai" | "user"; text: string; typing?: boolean }) {
  const isAi = role === "ai";
  return (
    <div className={`flex ${isAi ? "justify-start" : "justify-end"}`}>
      <div className={`max-w-[80%] rounded-2xl px-3.5 py-2 text-sm ${isAi ? "bg-secondary text-foreground" : "text-white"} ${isAi ? "" : ""}`} style={!isAi ? { background: "var(--gradient-brand)" } : undefined}>
        {text}
        {typing && <span className="ml-1 inline-flex gap-0.5 align-middle">
          <i className="h-1 w-1 animate-bounce rounded-full bg-current" />
          <i className="h-1 w-1 animate-bounce rounded-full bg-current" style={{ animationDelay: "120ms" }} />
          <i className="h-1 w-1 animate-bounce rounded-full bg-current" style={{ animationDelay: "240ms" }} />
        </span>}
      </div>
    </div>
  );
}

function Stat({ label, value, tone }: { label: string; value: string; tone?: "good" }) {
  return (
    <div className="rounded-xl border border-border/70 bg-white/70 px-2 py-2">
      <div className="text-[10px] uppercase tracking-wider text-muted-foreground">{label}</div>
      <div className={`text-xs font-semibold ${tone === "good" ? "text-[oklch(0.5_0.14_150)]" : ""}`}>{value}</div>
    </div>
  );
}
