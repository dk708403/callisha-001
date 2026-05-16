import { createFileRoute, Link } from '@tanstack/react-router'
import {
  Upload, Settings2, LineChart, FileText, Volume2, MessageSquare,
  TrendingUp, TrendingDown, Zap, Activity, Plus, Mic, CircleDot,
  CheckCircle2, Phone, Calendar, Clock, ShieldCheck, BrainCircuit, Waves,
  Target, Play, ArrowRight, Users
} from "lucide-react";
import React, { useState, useEffect, useRef } from "react";
import { supabase } from "@/lib/supabase";
import { useAppStore } from "@/store/useAppStore";
import { APP_CONTENT } from "@/config/content";


export const Route = createFileRoute("/_dashboard/dashboard")({
  component: DashboardHome,
});


function GlassCard({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={`relative overflow-hidden rounded-2xl bg-white/60 backdrop-blur-xl border border-white/80 shadow-[0_8px_30px_rgb(0,0,0,0.04)] transition-all hover:shadow-[0_8px_30px_rgb(0,0,0,0.08)] dark:bg-slate-900/60 dark:border-white/10 ${className}`}>
      {children}
    </div>
  );
}

function MetricCard({ title, value, delta, icon: Icon, trend = "up", delay = 0, isLoading = false }: any) {
  if (isLoading) {
    return (
      <GlassCard className="p-5 animate-pulse">
        <div className="flex justify-between items-start mb-4">
          <div className="h-10 w-10 rounded-xl bg-slate-200 dark:bg-slate-700" />
          <div className="h-5 w-12 rounded-full bg-slate-200 dark:bg-slate-700" />
        </div>
        <div className="space-y-2">
          <div className="h-3 w-20 rounded bg-slate-200 dark:bg-slate-700" />
          <div className="h-8 w-24 rounded bg-slate-200 dark:bg-slate-700" />
        </div>
      </GlassCard>
    );
  }
  return (
    <GlassCard className={`p-5 group animate-in slide-in-from-bottom-4 fade-in duration-700 fill-mode-backwards`} style={{ animationDelay: `${delay}ms` }}>
      <div className="flex justify-between items-start mb-4">
        <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-indigo-500/10 to-purple-500/10 flex items-center justify-center text-indigo-600 dark:text-indigo-400 group-hover:scale-110 transition-transform duration-300">
          <Icon className="h-5 w-5" />
        </div>
        <div className={`inline-flex items-center gap-1 text-xs font-semibold px-2 py-1 rounded-full ${trend === 'up' ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400' : 'bg-rose-500/10 text-rose-600 dark:text-rose-400'}`}>
          {trend === 'up' ? <TrendingUp className="h-3 w-3" /> : <TrendingDown className="h-3 w-3" />}
          {delta}
        </div>
      </div>
      <div>
        <div className="text-sm font-medium text-muted-foreground mb-1">{title}</div>
        <div className="text-2xl font-bold tracking-tight">{value}</div>
      </div>
      <div className="absolute -right-4 -bottom-4 opacity-5 group-hover:opacity-10 transition-opacity duration-500 text-indigo-600">
        <Icon className="h-24 w-24" />
      </div>
    </GlassCard>
  );
}

function DashboardHome() {
  const [liveEvents, setLiveEvents] = useState<any[]>([]);
  const ws = useRef<WebSocket | null>(null);
  const { user, organization, usage, analytics, calls, agents, fetchInitialData, fetchAnalytics, fetchCalls, fetchAgents, isLoading } = useAppStore();

  useEffect(() => {
    fetchInitialData();
    fetchAnalytics();
    fetchCalls();
    fetchAgents();
  }, []);


  useEffect(() => {
    // Connect to Dashboard WebSocket with Auth Token
    const checkAuthAndConnect = async () => {
      const { data } = await supabase.auth.getSession();
      const token = data.session?.access_token;
      
      const apiUrl = import.meta.env.VITE_API_URL || "http://localhost:8000";
      const socketUrl = `${apiUrl.replace("http", "ws")}/ws/dashboard?token=${token}`;
      ws.current = new WebSocket(socketUrl);

      ws.current.onmessage = (event) => {
        const msg = JSON.parse(event.data);
        setLiveEvents(prev => [
          { 
            id: Date.now(), 
            title: formatEventTitle(msg.type, msg.data), 
            time: "Just now", 
            icon: getEventIcon(msg.type),
            color: getEventColor(msg.type)
          },
          ...prev.slice(0, 9)
        ]);
        // Refresh analytics on call end
        if (msg.type === 'call_ended') fetchAnalytics();
      };
    };

    checkAuthAndConnect();

    return () => {
      ws.current?.close();
    };
  }, []);

  const formatEventTitle = (type: string, data: any) => {
    switch (type) {
      case "call_started": return `Call started from ${data.caller}`;
      case "call_ended": return `Call ended (${Math.round(data.duration)}s)`;
      case "transcript_part": return `${data.role === 'user' ? 'User' : 'AI'}: ${data.text.substring(0, 30)}...`;
      case "interruption_detected": return "Barge-in detected";
      default: return type.replace("_", " ");
    }
  };

  const getEventIcon = (type: string) => {
    switch (type) {
      case "call_started": return Phone;
      case "call_ended": return CheckCircle2;
      case "transcript_part": return MessageSquare;
      case "interruption_detected": return Zap;
      default: return Activity;
    }
  };

  const getEventColor = (type: string) => {
    switch (type) {
      case "call_started": return "text-blue-500 bg-blue-50 border-blue-200";
      case "call_ended": return "text-emerald-500 bg-emerald-50 border-emerald-200";
      case "transcript_part": return "text-purple-500 bg-purple-50 border-purple-200";
      case "interruption_detected": return "text-amber-500 bg-amber-50 border-amber-200";
      default: return "text-slate-500 bg-slate-50 border-slate-200";
    }
  };
  return (
    <div className="space-y-8 animate-in fade-in duration-500 pb-20 relative">
      {/* Decorative Background Elements */}
      <div className="absolute top-0 left-0 w-full h-[500px] overflow-hidden -z-10 pointer-events-none">
        <div className="absolute -top-[20%] -left-[10%] w-[50%] h-[80%] rounded-full bg-indigo-500/10 blur-[120px]" />
        <div className="absolute top-[10%] -right-[10%] w-[40%] h-[60%] rounded-full bg-purple-500/10 blur-[120px]" />
      </div>

      {/* 1. Header Area */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight flex items-center gap-2">
            Welcome back, {user?.user_metadata?.full_name?.split(" ")[0] || "User"} 
            <span className="inline-block animate-bounce origin-bottom-right">👋</span>
          </h1>
          <p className="text-muted-foreground mt-1 flex items-center gap-2">
            Your AI agents have handled <strong className="text-foreground">{usage.minutesUsed} calls</strong> today across <strong className="text-foreground">{usage.activeAgents} agents</strong>.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Link to="/agents" className="inline-flex items-center gap-2 rounded-xl border border-input bg-white/50 backdrop-blur-sm px-4 py-2.5 text-sm font-medium transition-colors hover:bg-white/80">
            <Mic className="h-4 w-4 text-indigo-500" /> Test AI Voice
          </Link>
          <Link to="/agents" className="inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-indigo-500/25 transition-all hover:shadow-indigo-500/40 hover:-translate-y-0.5 relative overflow-hidden group">
            <div className="absolute inset-0 bg-gradient-to-r from-indigo-600 to-purple-600 group-hover:from-indigo-500 group-hover:to-purple-500 transition-colors" />
            <Plus className="h-4 w-4 relative z-10" />
            <span className="relative z-10">Create Agent</span>
          </Link>
        </div>
      </div>

      {/* 2. Live AI Status Bar */}
      <div className="flex flex-wrap items-center gap-4 text-sm font-medium rounded-2xl bg-white/40 backdrop-blur-xl border border-white/60 p-4 shadow-sm">
        <div className="flex items-center gap-2 text-indigo-600 px-3 py-1 rounded-full bg-indigo-500/10">
          <span className="relative flex h-2.5 w-2.5">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-indigo-500 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-indigo-600"></span>
          </span>
          {calls.filter(c => c.status === 'in-progress').length} Live Calls
        </div>
        <div className="flex items-center gap-2 px-3 py-1 text-muted-foreground">
          <CircleDot className="h-3.5 w-3.5 text-emerald-500" /> {usage.activeAgents} Agents Online
        </div>
        <div className="flex items-center gap-2 px-3 py-1 text-muted-foreground">
          <Zap className="h-3.5 w-3.5 text-amber-500" /> Avg Response: {analytics?.metrics?.latency || '420ms'}
        </div>
        <div className="flex items-center gap-2 px-3 py-1 text-muted-foreground">
          <ShieldCheck className="h-3.5 w-3.5 text-emerald-500" /> CRM Synced
        </div>
        <div className="flex items-center gap-2 px-3 py-1 text-muted-foreground ml-auto">
          <Activity className="h-3.5 w-3.5 text-indigo-500" /> API Latency: 42ms
        </div>
      </div>

      {/* 3. Quick Actions */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: "Upload Contacts", icon: Upload, color: "text-blue-500", bg: "bg-blue-500/10", to: "/agents" },
          { label: "AI Training", icon: BrainCircuit, color: "text-purple-500", bg: "bg-purple-500/10", to: "/agents" },
          { label: "Connect CRM", icon: Settings2, color: "text-emerald-500", bg: "bg-emerald-500/10", to: "/integrations" },
          { label: "Buy Minutes", icon: Clock, color: "text-amber-500", bg: "bg-amber-500/10", to: "/billing" },
        ].map((action, i) => (
          <Link key={i} to={action.to} className="flex items-center gap-3 p-3 rounded-2xl bg-white/50 hover:bg-white/80 border border-white/60 transition-all text-sm font-medium text-left group">
            <div className={`h-10 w-10 rounded-xl ${action.bg} flex items-center justify-center ${action.color} group-hover:scale-110 transition-transform`}>
              <action.icon className="h-5 w-5" />
            </div>
            {action.label}
          </Link>
        ))}
      </div>

      {/* 4. Top Metric Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <MetricCard title="Calls Automated" value={analytics?.total_calls?.toLocaleString() || "0"} delta="Total" icon={Phone} delay={0} isLoading={isLoading} />
        <MetricCard title="Avg Call Duration" value={analytics?.avg_duration || "0s"} delta="Success" icon={Clock} delay={100} isLoading={isLoading} />
        <MetricCard title="AI Resolution Rate" value={analytics?.resolution_rate || "0%"} delta="Live" icon={BrainCircuit} delay={200} isLoading={isLoading} trend="up" />
        <MetricCard title="Customer Satisfaction" value={analytics?.sentiment_positive || "0%"} delta="Positive" icon={Calendar} delay={300} isLoading={isLoading} />
        
        <MetricCard title="Active Agents" value={usage.activeAgents.toString()} delta="Online" icon={Users} delay={400} isLoading={isLoading} />
        <MetricCard title="Minutes Used" value={`${Math.round(usage.minutesUsed)}`} delta={`/ ${usage.minutesLimit}`} icon={Activity} delay={500} isLoading={isLoading} />
        <MetricCard title="System Uptime" value="99.9%" delta="Operational" icon={ShieldCheck} delay={600} isLoading={isLoading} />
        <MetricCard title="Avg Latency" value={analytics?.metrics?.latency || "420ms"} delta="Low" icon={Zap} delay={700} isLoading={isLoading} />
      </div>

      {/* 5. Main Analytics & Insights Grid */}
      <div className="grid gap-6 lg:grid-cols-3">
        <GlassCard className="lg:col-span-2 p-6 flex flex-col">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h2 className="text-lg font-bold">Call Performance</h2>
              <p className="text-sm text-muted-foreground">Inbound vs Outbound calls over time</p>
            </div>
            <div className="flex items-center gap-2 bg-secondary/50 rounded-lg p-1">
              {['24H', '7D', '30D', '90D'].map((t) => (
                <button key={t} className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${t === '7D' ? 'bg-white shadow-sm text-foreground' : 'text-muted-foreground hover:text-foreground'}`}>
                  {t}
                </button>
              ))}
            </div>
          </div>
          
          <div className="relative flex-1 h-[300px] flex items-end gap-2 pb-2">
            {(!analytics?.peak_hours || analytics.peak_hours.length === 0) ? (
              <div className="absolute inset-0 flex items-center justify-center text-muted-foreground text-sm italic">
                No call trend data available yet
              </div>
            ) : (
              analytics.peak_hours.map((d: any) => (
                <div key={d.l} className="relative flex-1 flex flex-col justify-end gap-1 group">
                  <div 
                    className="w-full bg-gradient-to-t from-indigo-500/20 to-indigo-500/80 rounded-t-sm transition-all duration-500 relative" 
                    style={{ height: `${(d.v / Math.max(...analytics.peak_hours.map((x: any) => x.v), 1)) * 300}px` }}
                  >
                    <div className="absolute -top-10 left-1/2 -translate-x-1/2 bg-popover text-popover-foreground text-xs px-2 py-1 rounded shadow-lg opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap z-10 pointer-events-none">
                      {d.v} calls
                    </div>
                  </div>
                  <div className="text-center text-[10px] text-muted-foreground mt-2 truncate w-full">{d.l}</div>
                </div>
              ))
            )}
          </div>

          <div className="grid grid-cols-3 gap-4 mt-8 pt-6 border-t border-border/50">
            <div>
              <div className="text-xs text-muted-foreground">Peak Hour</div>
              <div className="text-sm font-semibold">{analytics?.peak_hours?.sort((a: any, b: any) => b.v - a.v)[0]?.l || "N/A"}</div>
            </div>
            <div>
              <div className="text-xs text-muted-foreground">Highest Sentiment</div>
              <div className="text-sm font-semibold text-emerald-600">{analytics?.sentiment_positive || "0%"}</div>
            </div>
            <div>
              <div className="text-xs text-muted-foreground">AI Response Speed</div>
              <div className="text-sm font-semibold text-emerald-600">420ms (Excellent)</div>
            </div>
          </div>
        </GlassCard>

        <div className="space-y-6">
          <GlassCard className="p-5 flex flex-col">
            <h3 className="font-bold mb-4">Call Outcomes</h3>
            <div className="flex-1 flex flex-col justify-center space-y-4">
               {analytics?.outcomes?.map((outcome: any) => (
                 <div key={outcome.l} className="space-y-1">
                    <div className="flex justify-between text-xs font-medium">
                       <span>{outcome.l}</span>
                       <span>{outcome.v}</span>
                    </div>
                    <div className="h-1.5 w-full bg-secondary rounded-full overflow-hidden">
                       <div className="h-full rounded-full" style={{ width: `${(outcome.v / (analytics.total_calls || 1)) * 100}%`, backgroundColor: outcome.c }} />
                    </div>
                 </div>
               ))}
               {(!analytics?.outcomes || analytics.outcomes.length === 0) && (
                 <div className="text-xs text-muted-foreground italic text-center py-8">No call data yet</div>
               )}
            </div>
          </GlassCard>

          <GlassCard className="p-5">
            <div className="flex items-center gap-3 mb-4">
              <div className="h-10 w-10 rounded-full bg-indigo-500/10 flex items-center justify-center text-indigo-600 relative">
                <span className="absolute inset-0 rounded-full border border-indigo-500/30 animate-ping"></span>
                <Phone className="h-5 w-5" />
              </div>
              <div>
                <h3 className="font-semibold text-lg">Live Operations</h3>
                <div className="text-sm text-emerald-600 font-medium flex items-center gap-1">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                  System Healthy
                </div>
              </div>
            </div>
            <div className="space-y-3">
              <div className="flex justify-between items-center text-sm">
                <span className="text-muted-foreground">Active Calls</span>
                <span className="font-bold text-lg">{calls.filter(c => c.status === 'in-progress').length}</span>
              </div>
              <div className="flex justify-between items-center text-sm">
                <span className="text-muted-foreground">Wait Time</span>
                <span className="font-medium">0s</span>
              </div>
              <div className="flex justify-between items-center text-sm">
                <span className="text-muted-foreground">AI Agents Speaking</span>
                <span className="font-medium">2</span>
              </div>
            </div>
            <div className="mt-4 pt-4 border-t border-border/50">
              <div className="w-full h-8 flex items-center justify-center gap-1 opacity-60">
                 {[4, 8, 5, 12, 6, 16, 7, 10, 4, 8].map((h, i) => (
                    <div key={i} className="w-1.5 bg-indigo-500 rounded-full animate-pulse" style={{ height: `${h * 2}px`, animationDelay: `${i * 100}ms` }} />
                 ))}
              </div>
            </div>
          </GlassCard>

          <GlassCard className="p-5 bg-gradient-to-br from-indigo-600 to-purple-700 text-white border-none shadow-xl shadow-indigo-500/20">
            <div className="flex items-center gap-2 text-indigo-100 mb-3">
              <Zap className="h-4 w-4" />
              <span className="text-xs font-semibold uppercase tracking-wider">AI Insight</span>
            </div>
            <p className="text-sm font-medium leading-relaxed mb-4">
              Outbound conversion rate increased 18% this week after reducing average response delay by 150ms.
            </p>
            <button className="text-xs font-semibold bg-white/20 hover:bg-white/30 transition-colors rounded-lg px-3 py-1.5 flex items-center gap-1.5">
              Apply Optimization <ArrowRight className="h-3 w-3" />
            </button>
          </GlassCard>
        </div>
      </div>

      {/* 6. Voice Analytics & Customer Sentiment */}
      <div className="grid gap-6 md:grid-cols-2">
        <GlassCard className="p-6">
           <div className="flex justify-between items-center mb-6">
              <h2 className="font-bold">Voice Analytics</h2>
              <Waves className="h-5 w-5 text-muted-foreground" />
           </div>
           <div className="flex items-center justify-between mb-4">
              <div>
                 <div className="text-2xl font-bold">Anya (English)</div>
                 <div className="text-sm text-muted-foreground">Most used voice • 64% of calls</div>
              </div>
              <div className="h-12 w-12 rounded-full bg-gradient-to-tr from-rose-400 to-orange-400 flex items-center justify-center shadow-lg text-white hover:scale-105 transition-transform cursor-pointer">
                 <Play className="h-5 w-5 ml-1" />
              </div>
           </div>
           <div className="space-y-4 mt-6">
              <div>
                 <div className="flex justify-between text-sm mb-1">
                    <span className="font-medium">Voice Success Rate</span>
                    <span className="text-emerald-600 font-medium">94%</span>
                 </div>
                 <div className="w-full bg-secondary rounded-full h-2">
                    <div className="bg-emerald-500 h-2 rounded-full" style={{ width: '94%' }} />
                 </div>
              </div>
              <div>
                 <div className="flex justify-between text-sm mb-1">
                    <span className="font-medium">Hindi Usage</span>
                    <span className="text-indigo-600 font-medium">36%</span>
                 </div>
                 <div className="w-full bg-secondary rounded-full h-2">
                    <div className="bg-indigo-500 h-2 rounded-full" style={{ width: '36%' }} />
                 </div>
              </div>
           </div>
        </GlassCard>

        <GlassCard className="p-6">
           <div className="flex justify-between items-center mb-6">
              <h2 className="font-bold">Sentiment Analytics</h2>
              <Target className="h-5 w-5 text-muted-foreground" />
           </div>
           <div className="flex gap-6 items-center">
              <div className="relative h-32 w-32 shrink-0">
                 <svg viewBox="0 0 36 36" className="w-full h-full transform -rotate-90">
                    <path strokeDasharray="100, 100" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" fill="none" stroke="currentColor" strokeWidth="4" className="text-secondary" />
                    <path strokeDasharray="65, 100" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" fill="none" stroke="currentColor" strokeWidth="4" className="text-emerald-500" />
                    <path strokeDasharray="25, 100" strokeDashoffset="-65" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" fill="none" stroke="currentColor" strokeWidth="4" className="text-amber-400" />
                    <path strokeDasharray="10, 100" strokeDashoffset="-90" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" fill="none" stroke="currentColor" strokeWidth="4" className="text-rose-500" />
                 </svg>
                 <div className="absolute inset-0 flex items-center justify-center flex-col">
                    <div className="text-2xl font-bold">65%</div>
                    <div className="text-[10px] text-muted-foreground uppercase font-semibold">Positive</div>
                 </div>
              </div>
              <div className="flex-1 space-y-3">
                 <div className="flex justify-between items-center text-sm">
                    <span className="flex items-center gap-2"><div className="w-3 h-3 rounded-full bg-emerald-500" /> Positive</span>
                    <span className="font-semibold">2,145</span>
                 </div>
                 <div className="flex justify-between items-center text-sm">
                    <span className="flex items-center gap-2"><div className="w-3 h-3 rounded-full bg-amber-400" /> Neutral</span>
                    <span className="font-semibold">825</span>
                 </div>
                 <div className="flex justify-between items-center text-sm">
                    <span className="flex items-center gap-2"><div className="w-3 h-3 rounded-full bg-rose-500" /> Negative</span>
                    <span className="font-semibold">330</span>
                 </div>
              </div>
           </div>
        </GlassCard>
      </div>

      {/* 7. Recent Calls Table */}
      <GlassCard className="flex flex-col">
        <div className="p-6 border-b border-border/50 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-bold text-foreground">Recent Calls</h2>
            <p className="text-sm text-muted-foreground">Monitor and play back your latest AI interactions.</p>
          </div>
          <div className="flex items-center gap-3">
             <Link to="/calls" className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold bg-white border border-border/60 rounded-xl hover:bg-secondary/50 transition-all text-indigo-600 shadow-sm">
               View All Calls <ArrowRight className="h-3.5 w-3.5" />
             </Link>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-secondary/30 text-muted-foreground font-medium border-b border-border/50">
              <tr>
                <th className="px-6 py-4">Caller</th>
                <th className="px-6 py-4">Agent</th>
                <th className="px-6 py-4">Type</th>
                <th className="px-6 py-4">Outcome</th>
                <th className="px-6 py-4">Duration</th>
                <th className="px-6 py-4">Sentiment</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/50">
              {calls.slice(0, 5).map((row) => (
                <tr key={row.id} className="hover:bg-secondary/30 transition-colors group cursor-pointer">
                  <td className="px-6 py-4 font-medium">{row.caller_number}</td>
                  <td className="px-6 py-4 flex items-center gap-2">
                    <div className="h-6 w-6 rounded-full bg-indigo-100 flex items-center justify-center text-[10px] font-bold text-indigo-700">{agentAvatar(row.agents?.agent_name || "AI")}</div>
                    {row.agents?.agent_name || "Anya"}
                  </td>
                  <td className="px-6 py-4 text-muted-foreground capitalize">{row.call_type || "Inbound"}</td>
                  <td className="px-6 py-4">
                    <div className="flex flex-col">
                      <span>{row.outcome || "Processed"}</span>
                      <span className="text-[10px] text-muted-foreground flex items-center gap-1 group-hover:text-indigo-600 transition-colors">
                        <FileText className="h-2.5 w-2.5" /> Preview Transcript
                      </span>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-muted-foreground">{Math.floor(row.duration_seconds / 60)}m {row.duration_seconds % 60}s</td>
                  <td className="px-6 py-4">
                    <span className={`px-2 py-1 text-[10px] font-semibold uppercase tracking-wider rounded-md ${row.sentiment === 'Positive' ? 'text-emerald-600 bg-emerald-500/10' : row.sentiment === 'Negative' ? 'text-rose-600 bg-rose-500/10' : 'text-slate-600 bg-slate-500/10'}`}>
                      {row.sentiment || "Neutral"}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex items-center justify-end gap-2">
                       <button className="p-1.5 rounded-lg bg-secondary/50 text-muted-foreground hover:text-indigo-600 hover:bg-indigo-50 transition-all opacity-0 group-hover:opacity-100">
                          <Volume2 className="h-4 w-4" />
                       </button>
                       <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-[10px] font-semibold rounded-full border ${row.status === 'completed' ? 'bg-emerald-500/10 text-emerald-600 border-emerald-500/20' : 'bg-indigo-500/10 text-indigo-600 border-indigo-500/20'}`}>
                        {row.status === 'completed' ? 'AI Resolved' : 'Processing'}
                       </span>
                    </div>
                  </td>
                </tr>
              ))}
              {calls.length === 0 && (
                <tr>
                  <td colSpan={7} className="px-6 py-12 text-center text-muted-foreground italic">No recent calls found.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </GlassCard>

      {/* 8. Bottom Grid: Top Agents, Activity Feed, Integrations */}
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Top Agents */}
        <GlassCard className="p-6">
          <h2 className="font-bold mb-4">Top Performing Agents</h2>
          <div className="space-y-4">
            {agents.slice(0, 3).map((a, i) => (
              <div key={i} className="flex items-center gap-3 p-3 rounded-xl hover:bg-secondary/50 transition-colors border border-transparent hover:border-border/50 cursor-pointer">
                <div className={`h-10 w-10 rounded-full text-white flex items-center justify-center font-bold shadow-md ${i === 0 ? 'bg-indigo-500' : i === 1 ? 'bg-purple-500' : 'bg-emerald-500'}`}>
                  {a.agent_name?.[0] || 'AI'}
                </div>
                <div className="flex-1">
                  <div className="font-semibold text-sm">{a.agent_name}</div>
                  <div className="text-xs text-muted-foreground">{a.role || 'Digital Assistant'}</div>
                </div>
                <div className="text-right">
                  <div className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${a.status === 'active' ? 'text-emerald-600 bg-emerald-50 border-emerald-100' : 'text-slate-500 bg-slate-50 border-slate-100'}`}>
                    {(a.status || 'inactive').toUpperCase()}
                  </div>
                </div>
              </div>
            ))}
            {agents.length === 0 && (
              <div className="text-xs text-muted-foreground italic text-center py-8">No agents created yet</div>
            )}
          </div>
          <button className="w-full mt-4 py-2 text-sm font-medium text-muted-foreground border border-border/50 rounded-lg hover:bg-secondary/50 transition-colors">
            Manage Agents
          </button>
        </GlassCard>

        {/* Live Activity Feed */}
        <GlassCard className="p-6">
          <div className="flex items-center gap-2 mb-4">
            <h2 className="font-bold">Live Activity</h2>
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-rose-500"></span>
            </span>
          </div>
          <div className="relative border-l-2 border-border/50 ml-3 space-y-6 pb-2 min-h-[200px]">
             {liveEvents.length === 0 ? (
               <div className="text-xs text-muted-foreground italic pl-6">Waiting for activity...</div>
             ) : (
               liveEvents.map((evt) => (
                 <div key={evt.id} className="relative pl-6 animate-in slide-in-from-left-2 fade-in duration-300">
                   <div className={`absolute -left-[13px] top-1 h-6 w-6 rounded-full border-2 flex items-center justify-center bg-white ${evt.color}`}>
                      <evt.icon className="h-3 w-3" />
                   </div>
                   <div className="text-[13px] font-medium leading-tight">{evt.title}</div>
                   <div className="text-[10px] text-muted-foreground uppercase font-bold mt-0.5">{evt.time}</div>
                 </div>
               ))
             )}
          </div>
        </GlassCard>

        {/* System Health */}
        <GlassCard className="p-6 flex flex-col">
          <h2 className="font-bold mb-4">System Health</h2>
          <div className="space-y-4 flex-1">
             <div className="flex items-center justify-between p-3 rounded-xl border border-emerald-500/20 bg-emerald-500/5">
                <div className="flex items-center gap-3">
                   <div className="h-2 w-2 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.8)]" />
                   <span className="text-sm font-medium">Core AI Engine</span>
                </div>
                <span className="text-xs text-emerald-600 font-medium">99.9% Uptime</span>
             </div>
             <div className="flex items-center justify-between p-3 rounded-xl border border-emerald-500/20 bg-emerald-500/5">
                <div className="flex items-center gap-3">
                   <div className="h-2 w-2 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.8)]" />
                   <span className="text-sm font-medium">Twilio Telephony</span>
                </div>
                <span className="text-xs text-emerald-600 font-medium">Operational</span>
             </div>
             <div className="flex items-center justify-between p-3 rounded-xl border border-amber-500/20 bg-amber-500/5">
                <div className="flex items-center gap-3">
                   <div className="h-2 w-2 rounded-full bg-amber-500 shadow-[0_0_8px_rgba(245,158,11,0.8)]" />
                   <span className="text-sm font-medium">Google Calendar Sync</span>
                </div>
                <span className="text-xs text-amber-600 font-medium">Delayed (2m)</span>
             </div>
          </div>
          <button className="w-full mt-4 py-2 text-sm font-medium text-muted-foreground border border-border/50 rounded-lg hover:bg-secondary/50 transition-colors">
            View Settings
          </button>
        </GlassCard>
      </div>

    </div>
  );
}

function agentAvatar(name: string) {
  return name[0];
}

