import { createFileRoute } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import { 
  CreditCard, Zap, Clock, ShieldCheck, 
  ArrowUpRight, Download, AlertTriangle, Check, Loader2
} from "lucide-react";
import { useAppStore } from "@/store/useAppStore";

export const Route = createFileRoute("/_dashboard/billing")({
  component: BillingPage,
});

function GlassCard({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={`relative overflow-hidden rounded-2xl bg-white/60 backdrop-blur-xl border border-white/80 shadow-[0_8px_30px_rgb(0,0,0,0.04)] dark:bg-slate-900/60 dark:border-white/10 ${className}`}>
      {children}
    </div>
  );
}

function BillingPage() {
  const { usage, fetchInitialData, isLoading } = useAppStore();

  useEffect(() => {
    fetchInitialData();
  }, []);

  if (isLoading && usage.minutesLimit === 1000) {
    return (
      <div className="space-y-8 animate-pulse p-8">
        <div className="h-8 w-64 bg-slate-200 rounded" />
        <div className="grid gap-6 md:grid-cols-3">
          <div className="h-48 bg-slate-100 rounded-2xl" />
          <div className="md:col-span-2 h-48 bg-slate-100 rounded-2xl" />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-in fade-in duration-500 pb-20">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Billing & Usage</h1>
          <p className="text-muted-foreground mt-1">Manage your plan, payment methods, and monitor AI consumption.</p>
        </div>
        <button className="inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-indigo-500/25 transition-all hover:shadow-indigo-500/40 relative overflow-hidden group">
          <div className="absolute inset-0 bg-gradient-to-r from-indigo-600 to-purple-600 group-hover:from-indigo-500 group-hover:to-purple-500 transition-colors" />
          <Zap className="h-4 w-4 relative z-10" />
          <span className="relative z-10">Upgrade Plan</span>
        </button>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        {/* CURRENT PLAN */}
        <GlassCard className="p-6 flex flex-col justify-between border-indigo-100 bg-indigo-50/30">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="text-xs font-bold text-indigo-600 uppercase tracking-widest">Current Plan</div>
              <span className="px-2 py-1 bg-white rounded-md text-[10px] font-bold border border-indigo-100 shadow-sm">Monthly</span>
            </div>
            <div className="text-3xl font-bold capitalize">{usage.minutesLimit > 500 ? 'Growth' : 'Starter'}</div>
            <div className="text-sm text-muted-foreground">{usage.minutesLimit > 500 ? '$99' : '$29'} / month</div>
          </div>
          <div className="mt-8 pt-6 border-t border-indigo-100/50">
             <div className="flex items-center gap-2 text-xs font-semibold text-indigo-600">
               Next billing date: June 15, 2026
             </div>
          </div>
        </GlassCard>

        {/* MINUTES USAGE */}
        <GlassCard className="p-6 md:col-span-2">
           <div className="flex items-center justify-between mb-6">
              <div className="space-y-1">
                <h3 className="font-bold">AI Minutes Used</h3>
                <p className="text-xs text-muted-foreground">Real-time consumption from backend</p>
              </div>
              <div className="text-right">
                <span className="text-2xl font-bold">{Math.round(usage.minutesUsed)}</span>
                <span className="text-muted-foreground text-sm"> / {usage.minutesLimit} mins</span>
              </div>
           </div>
           
           <div className="w-full bg-slate-100 dark:bg-slate-800 rounded-full h-3 overflow-hidden">
              <div 
                className="h-full bg-gradient-to-r from-indigo-500 to-purple-500 rounded-full transition-all duration-1000" 
                style={{ width: `${Math.min((usage.minutesUsed / usage.minutesLimit) * 100, 100)}%` }}
              />
           </div>

           <div className="grid grid-cols-3 gap-4 mt-8">
              <div className="text-center">
                 <div className="text-[10px] font-bold text-muted-foreground uppercase mb-1">Active Agents</div>
                 <div className="text-lg font-bold">{usage.activeAgents}</div>
              </div>
              <div className="text-center border-l border-r border-border/50">
                 <div className="text-[10px] font-bold text-muted-foreground uppercase mb-1">Avg Cost / Call</div>
                 <div className="text-lg font-bold">$0.34</div>
              </div>
              <div className="text-center">
                 <div className="text-[10px] font-bold text-muted-foreground uppercase mb-1">Savings vs BPO</div>
                 <div className="text-lg font-bold text-emerald-600">84%</div>
              </div>
           </div>
        </GlassCard>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* PAYMENT METHODS */}
        <div className="lg:col-span-2 space-y-6">
           <GlassCard className="p-6">
              <div className="flex items-center justify-between mb-6">
                 <h3 className="font-bold">Payment Methods</h3>
                 <button className="text-xs font-bold text-indigo-600 hover:underline">+ Add New</button>
              </div>
              <div className="p-4 rounded-xl border border-border bg-white/40 flex items-center justify-between">
                 <div className="flex items-center gap-4">
                    <div className="h-10 w-16 bg-slate-100 rounded-lg flex items-center justify-center font-bold text-slate-400">VISA</div>
                    <div>
                       <div className="text-sm font-bold">•••• 4242</div>
                       <div className="text-xs text-muted-foreground">Expires 12/28</div>
                    </div>
                 </div>
                 <span className="text-[10px] font-bold px-2 py-1 bg-emerald-500/10 text-emerald-600 rounded-md">Primary</span>
              </div>
           </GlassCard>

           {/* INVOICES */}
           <GlassCard className="p-6">
              <h3 className="font-bold mb-6">Recent Invoices</h3>
              <div className="space-y-1">
                 {[
                   { id: "INV-2026-001", date: "May 15, 2026", amount: "$29.00", status: "Paid" },
                 ].map((inv, i) => (
                   <div key={i} className="flex items-center justify-between p-4 rounded-xl hover:bg-slate-50/50 transition-colors group">
                      <div className="flex items-center gap-4">
                         <div className="h-10 w-10 rounded-lg bg-slate-100 flex items-center justify-center text-slate-400 group-hover:bg-indigo-50 group-hover:text-indigo-600 transition-colors">
                            <Download className="h-5 w-5" />
                         </div>
                         <div>
                            <div className="text-sm font-bold">{inv.id}</div>
                            <div className="text-xs text-muted-foreground">{inv.date}</div>
                         </div>
                      </div>
                      <div className="text-right">
                         <div className="text-sm font-bold">{inv.amount}</div>
                         <div className="text-[10px] font-bold text-emerald-600 uppercase">{inv.status}</div>
                      </div>
                   </div>
                 ))}
                 {usage.minutesUsed === 0 && (
                   <div className="text-center py-8 text-xs text-muted-foreground italic">No invoices yet.</div>
                 )}
              </div>
           </GlassCard>
        </div>

        {/* UPGRADE TEASERS */}
        <div className="space-y-6">
           <GlassCard className="p-6 bg-gradient-to-br from-slate-900 to-indigo-950 text-white border-none shadow-xl">
              <div className="h-12 w-12 rounded-2xl bg-white/10 flex items-center justify-center mb-6">
                 <Zap className="h-6 w-6 text-amber-400" />
              </div>
              <h3 className="text-xl font-bold mb-2">Growth Plan</h3>
              <p className="text-sm text-slate-300 leading-relaxed mb-6">
                 Get 3000 minutes, custom voice cloning, and direct API access for your scaled operations.
              </p>
              <ul className="space-y-3 mb-8">
                 <li className="flex items-center gap-2 text-xs text-slate-200">
                    <div className="h-4 w-4 rounded-full bg-emerald-500/20 flex items-center justify-center"><Check className="h-2.5 w-2.5 text-emerald-400" /></div>
                    3000 AI Minutes
                 </li>
                 <li className="flex items-center gap-2 text-xs text-slate-200">
                    <div className="h-4 w-4 rounded-full bg-emerald-500/20 flex items-center justify-center"><Check className="h-2.5 w-2.5 text-emerald-400" /></div>
                    Custom Voice Cloning
                 </li>
                 <li className="flex items-center gap-2 text-xs text-slate-200">
                    <div className="h-4 w-4 rounded-full bg-emerald-500/20 flex items-center justify-center"><Check className="h-2.5 w-2.5 text-emerald-400" /></div>
                    Premium Support
                 </li>
              </ul>
              <button className="w-full py-3 bg-white text-indigo-950 font-bold rounded-xl hover:bg-indigo-50 transition-colors">
                 Upgrade for $99/mo
              </button>
           </GlassCard>

           {usage.minutesUsed > usage.minutesLimit * 0.8 && (
             <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-amber-700 flex gap-3">
                <AlertTriangle className="h-5 w-5 shrink-0" />
                <div>
                   <div className="text-xs font-bold uppercase">Usage Warning</div>
                   <p className="text-[10px] mt-1">You have used {Math.round((usage.minutesUsed / usage.minutesLimit) * 100)}% of your monthly minutes.</p>
                </div>
             </div>
           )}
        </div>
      </div>
    </div>
  );
}
