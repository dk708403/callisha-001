import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { 
  Plug, Zap, Share2, ExternalLink, 
  MessageSquare, Layout, Database, Check
} from "lucide-react";

export const Route = createFileRoute("/_dashboard/integrations")({
  component: IntegrationsPage,
});

function GlassCard({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={`relative overflow-hidden rounded-2xl bg-white/60 backdrop-blur-xl border border-white/80 shadow-[0_8px_30px_rgb(0,0,0,0.04)] dark:bg-slate-900/60 dark:border-white/10 ${className}`}>
      {children}
    </div>
  );
}

const CATEGORIES = ["All", "CRM", "Productivity", "Messaging", "AI Tooling"] as const;

function IntegrationsPage() {
  const [activeCategory, setActiveCategory] = useState<typeof CATEGORIES[number]>("All");

  return (
    <div className="space-y-8 animate-in fade-in duration-500 pb-20">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Integrations</h1>
          <p className="text-muted-foreground mt-1">Connect Callisha to your existing workflows and automate your business.</p>
        </div>
        <div className="flex items-center gap-2 bg-white/50 p-1.5 rounded-xl border border-border/50">
           {CATEGORIES.map(cat => (
             <button 
               key={cat} 
               onClick={() => setActiveCategory(cat)}
               className={`px-4 py-2 text-xs font-semibold rounded-lg transition-all ${activeCategory === cat ? 'bg-indigo-600 text-white shadow-md' : 'text-muted-foreground hover:bg-white/80 hover:text-foreground'}`}
             >
               {cat}
             </button>
           ))}
        </div>
      </div>

      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {[
          { name: "n8n", desc: "Advanced workflow automation.", icon: "N", status: "Connected", category: "AI Tooling", color: "bg-orange-500" },
          { name: "HubSpot", desc: "Sync leads and call summaries.", icon: "H", status: "Available", category: "CRM", color: "bg-orange-600" },
          { name: "WhatsApp", desc: "Automated follow-up messages.", icon: "W", status: "Active", category: "Messaging", color: "bg-emerald-500" },
          { name: "Google Calendar", desc: "Real-time appointment booking.", icon: "G", status: "Active", category: "Productivity", color: "bg-blue-500" },
          { name: "Slack", desc: "Real-time call alerts.", icon: "S", status: "Available", category: "Messaging", color: "bg-purple-600" },
          { name: "Salesforce", desc: "Enterprise CRM sync.", icon: "SF", status: "Premium", category: "CRM", color: "bg-sky-500" },
          { name: "GoHighLevel", desc: "All-in-one marketing sync.", icon: "GHL", status: "Connected", category: "CRM", color: "bg-blue-600" },
          { name: "Zapier", desc: "5000+ app connections.", icon: "Z", status: "Available", category: "AI Tooling", color: "bg-orange-400" },
          { name: "Notion", desc: "Sync transcripts to pages.", icon: "N", status: "Available", category: "Productivity", color: "bg-slate-900" },
        ].filter(i => activeCategory === "All" || i.category === activeCategory).map((integ, i) => (
          <GlassCard key={i} className="p-6 group cursor-pointer hover:border-indigo-200 transition-all">
             <div className="flex items-center justify-between mb-6">
                <div className={`h-12 w-12 rounded-2xl ${integ.color} text-white flex items-center justify-center font-bold text-xl shadow-lg group-hover:scale-110 transition-transform`}>
                   {integ.icon}
                </div>
                <div className={`text-[10px] font-bold px-2.5 py-1 rounded-full uppercase tracking-wider ${integ.status === 'Active' || integ.status === 'Connected' ? 'bg-emerald-500/10 text-emerald-600 border border-emerald-500/20' : integ.status === 'Premium' ? 'bg-amber-500/10 text-amber-600 border border-amber-500/20' : 'bg-slate-100 text-muted-foreground'}`}>
                   {integ.status}
                </div>
             </div>
             <div className="space-y-1">
                <h3 className="font-bold text-lg">{integ.name}</h3>
                <p className="text-sm text-muted-foreground line-clamp-2">{integ.desc}</p>
             </div>
             <div className="mt-8 pt-6 border-t border-border/50 flex items-center justify-between">
                <div className="text-[10px] font-bold text-muted-foreground uppercase">{integ.category}</div>
                <button className="flex items-center gap-1.5 text-xs font-bold text-indigo-600 hover:gap-2 transition-all">
                   {integ.status === 'Available' ? 'Connect' : 'Configure'} <ExternalLink className="h-3 w-3" />
                </button>
             </div>
          </GlassCard>
        ))}
      </div>

      {/* WEBHOOKS SECTION */}
      <div className="pt-10">
        <div className="flex items-center gap-3 mb-6">
           <div className="h-10 w-10 rounded-xl bg-indigo-500/10 flex items-center justify-center text-indigo-600">
              <Zap className="h-5 w-5" />
           </div>
           <div>
              <h2 className="text-xl font-bold">Custom Webhooks</h2>
              <p className="text-sm text-muted-foreground">Receive real-time payloads for custom internal systems.</p>
           </div>
        </div>
        
        <GlassCard className="p-8 space-y-6">
           <div className="grid gap-6 md:grid-cols-2">
              <div className="space-y-4">
                 <div className="space-y-2">
                    <label className="text-xs font-bold text-muted-foreground uppercase tracking-widest">Post-Call Webhook URL</label>
                    <div className="relative">
                       <input 
                         type="text" 
                         placeholder="https://your-api.com/webhook" 
                         className="w-full px-4 py-3 rounded-xl border border-border bg-white/40 outline-none focus:ring-2 focus:ring-indigo-500/20 transition-all"
                       />
                       <button className="absolute right-2 top-2 px-3 py-1 bg-indigo-600 text-white text-[10px] font-bold rounded-lg hover:bg-indigo-700 transition-colors">Save</button>
                    </div>
                 </div>
                 <div className="space-y-2 text-xs text-muted-foreground">
                    <div className="flex items-center gap-2"><Check className="h-3 w-3 text-emerald-500" /> Sent immediately after call completion</div>
                    <div className="flex items-center gap-2"><Check className="h-3 w-3 text-emerald-500" /> Includes transcript and sentiment</div>
                    <div className="flex items-center gap-2"><Check className="h-3 w-3 text-emerald-500" /> Supports retry logic (3 attempts)</div>
                 </div>
              </div>
              <div className="rounded-2xl bg-slate-900 p-6 text-emerald-400 font-mono text-[10px] overflow-hidden relative">
                 <div className="absolute top-3 right-3 text-slate-500 uppercase tracking-widest font-sans font-bold">JSON Sample</div>
                 <pre>{`{
  "call_sid": "CA123...",
  "duration": 142,
  "transcript": "Hello, I...",
  "summary": "User asked...",
  "sentiment": "Positive",
  "entities": {
    "name": "John Doe",
    "appointment": "10:00 AM"
  }
}`}</pre>
              </div>
           </div>
        </GlassCard>
      </div>
    </div>
  );
}
