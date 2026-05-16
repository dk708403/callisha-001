import { createFileRoute } from "@tanstack/react-router";
import { 
  Download, Search, Play, Filter, Calendar, Phone, Clock, 
  CheckCircle2, Users, ArrowUpRight, ArrowDownLeft, Volume2, 
  FileText, BrainCircuit, Activity, ChevronRight, X, Sparkles,
  User, MessageSquare, History, Database, BarChart3, TrendingUp, Loader2
} from "lucide-react";
import React, { useState, useEffect, useMemo } from "react";
import { supabase } from "@/lib/supabase";
import { format } from "date-fns";

export const Route = createFileRoute("/_dashboard/calls")({ component: CallsPage });

function GlassCard({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={`relative overflow-hidden rounded-2xl bg-white/60 backdrop-blur-xl border border-white/80 shadow-[0_8px_30px_rgb(0,0,0,0.04)] dark:bg-slate-900/60 dark:border-white/10 ${className}`}>
      {children}
    </div>
  );
}

function CallsPage() {
  const [calls, setCalls] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCall, setSelectedCall] = useState<any>(null);
  const [searchTerm, setSearchTerm] = useState("");

  const fetchCalls = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from('calls')
      .select('*, agents(agent_name)')
      .order('created_at', { ascending: false });
    
    if (!error && data) setCalls(data);
    setLoading(false);
  };

  useEffect(() => {
    fetchCalls();

    // REAL-TIME SUBSCRIPTION
    const channel = supabase
      .channel('schema-db-changes')
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'calls' },
        () => fetchCalls()
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const stats = useMemo(() => {
    const total = calls.length;
    const avgDuration = total > 0 ? Math.round(calls.reduce((acc, curr) => acc + (curr.duration_seconds || 0), 0) / total) : 0;
    const successful = calls.filter(c => c.status === 'completed' || c.status === 'AI Resolved').length;
    const successRate = total > 0 ? ((successful / total) * 100).toFixed(1) : "0";
    
    return [
      { label: "Total Calls", value: total.toLocaleString(), delta: "Historical", icon: Phone, color: "text-blue-600", bg: "bg-blue-500/10" },
      { label: "Avg Duration", value: `${Math.floor(avgDuration / 60)}m ${avgDuration % 60}s`, delta: "Success", icon: Clock, color: "text-indigo-600", bg: "bg-indigo-500/10" },
      { label: "AI Resolution", value: `${successRate}%`, delta: "Optimized", icon: CheckCircle2, color: "text-emerald-600", bg: "bg-emerald-500/10" },
      { label: "Sentiment", value: "Positive", delta: "Trend", icon: TrendingUp, color: "text-purple-600", bg: "bg-purple-500/10" },
      { label: "Active Calls", value: calls.filter(c => c.status === 'in-progress').length.toString(), delta: "Live", icon: Activity, color: "text-rose-600", bg: "bg-rose-500/10", pulse: true },
    ];
  }, [calls]);

  const filteredCalls = calls.filter(c => 
    c.caller_number?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    c.transcript?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6 pb-20 animate-in fade-in duration-500">
      {/* 1. Header & Stats */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Call Intelligence</h1>
          <p className="text-muted-foreground mt-1">Monitor, analyze and optimize every conversation.</p>
        </div>
        <div className="flex items-center gap-2">
          <button className="inline-flex items-center gap-2 rounded-xl border border-border bg-white/50 backdrop-blur-sm px-4 py-2.5 text-sm font-medium hover:bg-white transition-colors">
            <Calendar className="h-4 w-4 text-indigo-500" /> Today
          </button>
          <button className="inline-flex items-center gap-2 rounded-xl border border-border bg-white/50 backdrop-blur-sm px-4 py-2.5 text-sm font-medium hover:bg-white transition-colors">
            <Download className="h-4 w-4 text-indigo-500" /> Export CSV
          </button>
        </div>
      </div>

      <div className="grid gap-4 grid-cols-2 lg:grid-cols-5">
        {stats.map((stat, i) => (
          <GlassCard key={i} className="p-4">
            <div className="flex items-center justify-between mb-2">
              <div className={`h-8 w-8 rounded-lg ${stat.bg} flex items-center justify-center ${stat.color}`}>
                <stat.icon className={`h-4 w-4 ${stat.pulse ? 'animate-pulse' : ''}`} />
              </div>
              <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded-full ${stat.delta === 'Live' ? 'bg-slate-200 text-slate-500' : 'bg-emerald-500/10 text-emerald-600'}`}>
                {stat.delta}
              </span>
            </div>
            <div className="text-2xl font-bold">{stat.value}</div>
            <div className="text-[10px] text-muted-foreground uppercase font-semibold tracking-wider mt-0.5">{stat.label}</div>
          </GlassCard>
        ))}
      </div>

      {/* 2. Filters */}
      <GlassCard className="p-4 flex flex-col md:flex-row items-center gap-3">
        <div className="relative flex-1 w-full">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <input 
            type="text" 
            placeholder="Search by number, transcript keywords..." 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 text-sm rounded-xl border border-border bg-white/50 focus:bg-white outline-none transition-all focus:ring-2 focus:ring-indigo-500/10" 
          />
        </div>
        <div className="flex items-center gap-2 w-full md:w-auto">
          <select className="px-3 py-2.5 text-xs rounded-xl border border-border bg-white/50 outline-none hover:bg-white transition-colors">
            <option>All Agents</option>
          </select>
          <button className="p-2.5 rounded-xl border border-border bg-white/50 hover:bg-white transition-colors">
            <Filter className="h-4 w-4 text-muted-foreground" />
          </button>
        </div>
      </GlassCard>

      {/* 3. Main Table */}
      <GlassCard>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-secondary/40 text-muted-foreground border-b border-border/50">
              <tr>
                <th className="px-6 py-4 font-medium">Caller</th>
                <th className="px-6 py-4 font-medium">Agent</th>
                <th className="px-6 py-4 font-medium text-center">Dir</th>
                <th className="px-6 py-4 font-medium">Outcome</th>
                <th className="px-6 py-4 font-medium">Duration</th>
                <th className="px-6 py-4 font-medium">Sentiment</th>
                <th className="px-6 py-4 font-medium">Status</th>
                <th className="px-6 py-4 font-medium text-right">Time</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/50">
              {loading ? (
                Array.from({ length: 5 }).map((_, i) => (
                  <tr key={i} className="animate-pulse"><td colSpan={8} className="px-6 py-4"><div className="h-10 bg-slate-100 rounded-lg" /></td></tr>
                ))
              ) : filteredCalls.length === 0 ? (
                 <tr><td colSpan={8} className="px-6 py-20 text-center text-muted-foreground">No call logs found.</td></tr>
              ) : filteredCalls.map((call) => (
                <tr 
                  key={call.id} 
                  className={`group hover:bg-secondary/40 transition-colors cursor-pointer ${selectedCall?.id === call.id ? 'bg-indigo-50/50 dark:bg-indigo-900/10' : ''}`}
                  onClick={() => setSelectedCall(call)}
                >
                  <td className="px-6 py-4">
                    <div className="font-semibold">{call.caller_number}</div>
                    <div className="text-[10px] text-muted-foreground uppercase tracking-tight">INDIA</div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      <div className="h-6 w-6 rounded-full bg-indigo-100 dark:bg-indigo-900/30 flex items-center justify-center text-[10px] font-bold text-indigo-600">
                        {call.agents?.agent_name?.[0] || '?'}
                      </div>
                      {call.agents?.agent_name || 'System'}
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex justify-center">
                      {call.call_direction === 'inbound' ? (
                        <ArrowDownLeft className="h-4 w-4 text-blue-500" />
                      ) : (
                        <ArrowUpRight className="h-4 w-4 text-purple-500" />
                      )}
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex flex-col">
                      <span className="font-medium text-foreground truncate max-w-[150px]">{call.ai_summary || 'No summary'}</span>
                      <span className="text-[10px] text-muted-foreground flex items-center gap-1 group-hover:text-indigo-600 transition-colors">
                        <FileText className="h-2.5 w-2.5" /> View Transcript
                      </span>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-muted-foreground">{Math.floor(call.duration_seconds / 60)}m {call.duration_seconds % 60}s</td>
                  <td className="px-6 py-4">
                    <span className={`px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider rounded-md ${
                      call.sentiment === 'positive' ? 'text-emerald-600 bg-emerald-500/10' : 
                      call.sentiment === 'negative' ? 'text-rose-600 bg-rose-500/10' : 
                      'text-slate-600 bg-slate-500/10'
                    }`}>
                      {call.sentiment || 'neutral'}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-[10px] font-semibold rounded-full border ${
                      call.status === 'AI Resolved' ? 'bg-emerald-500/10 text-emerald-600 border-emerald-500/20' :
                      'bg-indigo-500/10 text-indigo-600 border-indigo-500/20'
                    }`}>
                      {call.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right text-muted-foreground">
                    <div className="text-xs font-medium text-foreground">{format(new Date(call.created_at), 'h:mm a')}</div>
                    <div className="text-[10px]">{format(new Date(call.created_at), 'MMM d, yyyy')}</div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </GlassCard>

      {/* 4. Side Panel (Drawer) */}
      {selectedCall && (
        <>
          <div className="fixed inset-0 bg-black/20 backdrop-blur-sm z-[50]" onClick={() => setSelectedCall(null)} />
          <div className="fixed top-0 right-0 h-full w-full max-w-lg bg-white dark:bg-slate-950 shadow-2xl z-[60] border-l border-border animate-in slide-in-from-right duration-300">
            <div className="h-full flex flex-col">
              {/* Drawer Header */}
              <div className="p-6 border-b border-border/50 flex items-center justify-between bg-white/50 backdrop-blur-md sticky top-0 z-10">
                <div className="flex items-center gap-4">
                  <div className="h-12 w-12 rounded-2xl bg-indigo-500/10 flex items-center justify-center text-indigo-600">
                    <Phone className="h-6 w-6" />
                  </div>
                  <div>
                    <h2 className="text-xl font-bold">{selectedCall.caller_number}</h2>
                    <div className="text-sm text-muted-foreground flex items-center gap-2">
                      <span className="flex items-center gap-1"><Clock className="h-3.5 w-3.5" /> {format(new Date(selectedCall.created_at), 'h:mm a')}</span>
                      <span className="h-1 w-1 rounded-full bg-border" />
                      <span className="flex items-center gap-1"><Calendar className="h-3.5 w-3.5" /> {format(new Date(selectedCall.created_at), 'MMM d, yyyy')}</span>
                    </div>
                  </div>
                </div>
                <button onClick={() => setSelectedCall(null)} className="p-2 rounded-full hover:bg-secondary transition-colors">
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto p-6 space-y-8 no-scrollbar">
                {/* AI Summary */}
                <div className="space-y-3">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-2">
                    <Sparkles className="h-3 w-3 text-indigo-500" /> AI Executive Summary
                  </h3>
                  <div className="p-4 rounded-2xl bg-gradient-to-br from-indigo-50 to-purple-50 border border-indigo-100 dark:from-indigo-950/20 dark:to-purple-950/20 dark:border-indigo-800/30">
                    <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                      {selectedCall.ai_summary || "No AI summary generated for this call yet."}
                    </p>
                    {selectedCall.sentiment && (
                      <div className="mt-4 flex flex-wrap gap-2">
                        <span className="px-2 py-1 bg-white dark:bg-slate-800 rounded-lg text-[10px] font-semibold border border-indigo-100 shadow-sm flex items-center gap-1 text-indigo-600 capitalize">
                           <Activity className="h-2.5 w-2.5" /> {selectedCall.sentiment} Sentiment
                        </span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Transcript */}
                <div className="space-y-3">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-2">
                    <FileText className="h-3 w-3" /> Full Transcript
                  </h3>
                  <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 min-h-[100px]">
                    <p className="text-sm text-slate-600 whitespace-pre-wrap leading-loose">
                       {selectedCall.transcript || "Transcript is still being processed or unavailable."}
                    </p>
                  </div>
                </div>

                {/* Knowledge Sources (RAG Audit) */}
                {selectedCall.knowledge_sources && selectedCall.knowledge_sources.length > 0 && (
                  <div className="space-y-3">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-2">
                      <Database className="h-3 w-3 text-emerald-500" /> Knowledge Sources Used
                    </h3>
                    <div className="space-y-2">
                      {selectedCall.knowledge_sources.map((source: any, idx: number) => (
                        <div key={idx} className="p-3 rounded-xl bg-emerald-50/30 border border-emerald-100/50">
                          <div className="flex items-center justify-between mb-1.5">
                            <span className="text-[10px] font-bold text-emerald-700 uppercase tracking-tight">Source {idx + 1}</span>
                            <span className="text-[10px] font-semibold text-emerald-600 bg-emerald-100 px-1.5 rounded">
                              {Math.round(source.similarity * 100)}% Match
                            </span>
                          </div>
                          <p className="text-xs text-slate-600 italic leading-relaxed line-clamp-3">
                            "{source.content}"
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Call Metadata */}
                <div className="grid grid-cols-2 gap-4">
                   <div className="p-4 rounded-2xl border border-border bg-white shadow-sm">
                      <div className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider mb-1">Duration</div>
                      <div className="text-lg font-bold">{Math.floor(selectedCall.duration_seconds / 60)}m {selectedCall.duration_seconds % 60}s</div>
                   </div>
                   <div className="p-4 rounded-2xl border border-border bg-white shadow-sm">
                      <div className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider mb-1">Agent</div>
                      <div className="text-lg font-bold">{selectedCall.agents?.agent_name || 'N/A'}</div>
                   </div>
                </div>
              </div>

              {/* Drawer Footer */}
              <div className="p-6 border-t border-border/50 bg-white dark:bg-slate-950 flex gap-3">
                <button className="flex-1 py-3 text-xs font-bold border border-border rounded-xl hover:bg-secondary transition-colors flex items-center justify-center gap-2">
                   <Download className="h-3.5 w-3.5" /> Download PDF
                </button>
                <button className="flex-1 py-3 text-xs font-bold bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 transition-all flex items-center justify-center gap-2 shadow-lg shadow-indigo-200">
                   <History className="h-3.5 w-3.5" /> View Full History
                </button>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

function Bot({ className }: { className?: string }) {
  return <BrainCircuit className={className} />;
}

