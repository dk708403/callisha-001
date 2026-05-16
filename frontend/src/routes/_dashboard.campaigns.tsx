import { createFileRoute } from "@tanstack/react-router";
import { Card, PageHeader } from "@/components/dashboard/ui";
import { Plus, Upload, Play, Pause } from "lucide-react";

export const Route = createFileRoute("/_dashboard/campaigns")({ component: CampaignsPage });

const CAMPAIGNS = [
  { name: "Diwali Reminder Drive", status: "Running", agent: "Vikram", contacts: 4820, done: 3210, conv: "32%" },
  { name: "Q4 Lead Qualification", status: "Running", agent: "Arjun", contacts: 1240, done: 802, conv: "18%" },
  { name: "Appointment Confirmations", status: "Paused", agent: "Aanya", contacts: 612, done: 612, conv: "94%" },
  { name: "Renewal Follow-ups", status: "Draft", agent: "Meera", contacts: 240, done: 0, conv: "—" },
];

function CampaignsPage() {
  return (
    <div>
      <PageHeader
        title="Campaigns"
        description="Run outbound AI calling campaigns at scale."
        actions={
          <>
            <button className="btn-ghost-brand inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-sm font-medium"><Upload className="h-4 w-4" /> Import contacts</button>
            <button className="btn-brand inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-sm font-medium"><Plus className="h-4 w-4" /> New campaign</button>
          </>
        }
      />
      <div className="grid gap-4">
        {CAMPAIGNS.map((c) => {
          const pct = c.contacts ? Math.round((c.done / c.contacts) * 100) : 0;
          const running = c.status === "Running";
          return (
            <Card key={c.name}>
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <div className="text-base font-semibold">{c.name}</div>
                  <div className="text-xs text-muted-foreground">Agent · {c.agent}</div>
                </div>
                <div className="flex items-center gap-6 text-sm">
                  <div className="text-right"><div className="text-xs text-muted-foreground">Contacts</div><div className="font-semibold">{c.contacts.toLocaleString("en-IN")}</div></div>
                  <div className="text-right"><div className="text-xs text-muted-foreground">Completed</div><div className="font-semibold">{c.done.toLocaleString("en-IN")}</div></div>
                  <div className="text-right"><div className="text-xs text-muted-foreground">Conversion</div><div className="font-semibold">{c.conv}</div></div>
                  <span className={`rounded-full px-2.5 py-1 text-[11px] font-medium ${c.status === "Running" ? "bg-[oklch(0.95_0.04_150)] text-[oklch(0.45_0.12_150)]" : c.status === "Paused" ? "bg-[oklch(0.96_0.05_75)] text-[oklch(0.5_0.15_75)]" : "bg-secondary text-muted-foreground"}`}>{c.status}</span>
                  <button className="grid h-9 w-9 place-items-center rounded-xl btn-brand">{running ? <Pause className="h-4 w-4 text-white" /> : <Play className="h-4 w-4 text-white" />}</button>
                </div>
              </div>
              <div className="mt-4 h-1.5 w-full overflow-hidden rounded-full bg-secondary">
                <div className="h-full rounded-full" style={{ width: `${pct}%`, background: "var(--gradient-brand)" }} />
              </div>
              <div className="mt-1.5 text-xs text-muted-foreground">{pct}% completed</div>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
