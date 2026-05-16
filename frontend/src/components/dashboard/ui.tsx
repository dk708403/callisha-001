import type { ReactNode } from "react";

export function PageHeader({ title, description, actions }: { title: string; description?: string; actions?: ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
        {description && <p className="mt-1 text-sm text-muted-foreground">{description}</p>}
      </div>
      {actions && <div className="flex items-center gap-2">{actions}</div>}
    </div>
  );
}

export function Card({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`rounded-2xl border border-border bg-white/70 p-5 backdrop-blur ${className}`}>{children}</div>;
}

export function Stat({ label, value, delta, tone = "up" }: { label: string; value: string; delta?: string; tone?: "up" | "down" }) {
  return (
    <Card>
      <div className="text-xs font-medium uppercase tracking-wider text-muted-foreground">{label}</div>
      <div className="mt-2 flex items-baseline gap-2">
        <div className="text-2xl font-semibold tracking-tight">{value}</div>
        {delta && <div className={`text-xs font-medium ${tone === "up" ? "text-[oklch(0.5_0.14_150)]" : "text-destructive"}`}>{delta}</div>}
      </div>
    </Card>
  );
}

export function Sparkline({ data, color = "var(--brand)" }: { data: number[]; color?: string }) {
  const max = Math.max(...data, 1);
  const min = Math.min(...data);
  const w = 100, h = 30;
  const pts = data.map((v, i) => `${(i / (data.length - 1)) * w},${h - ((v - min) / (max - min || 1)) * h}`).join(" ");
  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="h-10 w-full" preserveAspectRatio="none">
      <polyline points={pts} fill="none" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function BarChart({ data, color = "var(--brand)" }: { data: { l: string; v: number }[]; color?: string }) {
  const max = Math.max(...data.map((d) => d.v), 1);
  return (
    <div className="flex h-48 items-end gap-2">
      {data.map((d) => (
        <div key={d.l} className="flex flex-1 flex-col items-center gap-2">
          <div className="flex w-full flex-1 items-end">
            <div className="w-full rounded-t-lg" style={{ height: `${(d.v / max) * 100}%`, background: color, opacity: 0.85 }} />
          </div>
          <div className="text-[10px] text-muted-foreground">{d.l}</div>
        </div>
      ))}
    </div>
  );
}

export function StatusDot({ status }: { status: "live" | "ended" | "missed" }) {
  const map = {
    live: { bg: "oklch(0.95 0.04 150)", fg: "oklch(0.45 0.12 150)", l: "Live" },
    ended: { bg: "oklch(0.95 0.01 255)", fg: "oklch(0.4 0.02 260)", l: "Ended" },
    missed: { bg: "oklch(0.96 0.05 25)", fg: "oklch(0.5 0.18 25)", l: "Missed" },
  } as const;
  const s = map[status];
  return <span className="inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-[11px] font-medium" style={{ background: s.bg, color: s.fg }}><span className="h-1.5 w-1.5 rounded-full" style={{ background: s.fg }} />{s.l}</span>;
}
