import { createFileRoute } from "@tanstack/react-router";
import { 
  Plus, MoreHorizontal, Edit3, Phone, Activity, BrainCircuit, Users, 
  Settings2, Headphones, Play, ShieldCheck, Clock, CheckCircle2,
  TrendingUp, CircleDot, Zap, Mic, ListFilter, Download, ArrowUpRight, FileUp, Sparkles, AlertCircle, FileText, Upload, Search, Calendar, Loader2, X, GraduationCap
} from "lucide-react";
import React, { useState, useEffect } from "react";
import { supabase } from "@/lib/supabase";
import { KnowledgeManager } from "@/components/knowledge/KnowledgeManager";

export const Route = createFileRoute("/_dashboard/agents")({ component: AgentsPage });

// Shared component for Premium Glass cards
function GlassCard({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={`relative overflow-hidden rounded-2xl bg-white/60 backdrop-blur-xl border border-white/80 shadow-[0_8px_30px_rgb(0,0,0,0.04)] transition-all hover:shadow-[0_8px_30px_rgb(0,0,0,0.08)] dark:bg-slate-900/60 dark:border-white/10 ${className}`}>
      {children}
    </div>
  );
}

function AgentsPage() {
  const [agents, setAgents] = useState<any[]>([]);
  const [knowledgeFiles, setKnowledgeFiles] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [selectedAgentId, setSelectedAgentId] = useState<string | null>(null);
  const [newAgent, setNewAgent] = useState({
    agent_name: "",
    role: "",
    voice_id: "21m00Tcm4TlvDq8ikWAM", // Default: Rachel
    system_prompt: "",
    language: "english"
  });

  const fetchAgents = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from('agents')
      .select('*')
      .order('created_at', { ascending: false });
    
    if (!error && data) setAgents(data);
    setLoading(false);
  };

  const fetchKnowledgeFiles = async () => {
    const { data, error } = await supabase
      .from('knowledge_files')
      .select('*')
      .order('uploaded_at', { ascending: false });
    
    if (!error && data) setKnowledgeFiles(data);
  };

  useEffect(() => {
    fetchAgents();
    fetchKnowledgeFiles();
  }, []);

  const handleCreateAgent = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const { data } = await supabase.auth.getUser();
    const user = data?.user;
    
    if (!user) return;

    const { error } = await supabase.from('agents').insert([{
      ...newAgent,
      user_id: user.id,
      voice_provider: "elevenlabs"
    }]);

    if (!error) {
      setShowCreateModal(false);
      setNewAgent({ agent_name: "", role: "", voice_id: "21m00Tcm4TlvDq8ikWAM", system_prompt: "", language: "english" });
      fetchAgents();
    } else {
      alert(error.message);
    }
    setLoading(false);
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500 pb-20 relative max-w-[1600px] mx-auto">
      {/* Decorative Background */}
      <div className="absolute top-0 left-0 w-full h-[600px] overflow-hidden -z-10 pointer-events-none">
        <div className="absolute -top-[10%] left-[20%] w-[40%] h-[50%] rounded-full bg-indigo-500/10 blur-[100px]" />
      </div>

      {/* 1. Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground flex items-center gap-2">
            AI Agents
          </h1>
          <p className="text-muted-foreground mt-1 text-sm md:text-base">
            Manage, train, and monitor your intelligent digital employees.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button className="inline-flex items-center gap-2 rounded-xl border border-input bg-white/50 backdrop-blur-sm px-4 py-2.5 text-sm font-medium transition-colors hover:bg-white/80">
            <Download className="h-4 w-4" /> Import Workflow
          </button>
          <button 
            onClick={() => setShowCreateModal(true)}
            className="inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-indigo-500/25 transition-all hover:shadow-indigo-500/40 hover:-translate-y-0.5 relative overflow-hidden group"
          >
            <div className="absolute inset-0 bg-gradient-to-r from-indigo-600 to-purple-600 group-hover:from-indigo-500 group-hover:to-purple-500 transition-colors" />
            <Plus className="h-4 w-4 relative z-10" />
            <span className="relative z-10">Create AI Agent</span>
          </button>
        </div>
      </div>

      {/* 2. Overview Bar */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-6">
        {[
          { label: "Total Agents", value: agents.length.toString(), icon: Users },
          { label: "Active Now", value: agents.filter(a => a.status === 'active').length.toString(), icon: CircleDot, pulse: true },
          { label: "Calls Handled", value: agents.reduce((acc, a) => acc + (a.calls_handled || 0), 0).toString(), icon: Phone },
          { label: "Avg Resolution", value: "94%", icon: CheckCircle2 },
          { label: "Voice Health", value: "100%", icon: ShieldCheck },
          { label: "Knowledge Docs", value: knowledgeFiles.length.toString(), icon: FileText },
        ].map((stat, i) => (
          <GlassCard key={i} className="p-4 group">
             <div className="flex justify-between items-start mb-2">
                <div className="h-8 w-8 rounded-lg bg-indigo-500/10 flex items-center justify-center text-indigo-600">
                   <stat.icon className="h-4 w-4" />
                </div>
                {stat.pulse && agents.some(a => a.status === 'active') && (
                  <span className="relative flex h-2 w-2">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                  </span>
                )}
             </div>
             <div className="text-xs font-medium text-muted-foreground mb-1 line-clamp-1">{stat.label}</div>
             <div className="text-xl font-bold">{stat.value}</div>
          </GlassCard>
        ))}
      </div>

      {/* 3. Filters */}
      <div className="flex flex-col sm:flex-row gap-4 justify-between items-center bg-white/40 backdrop-blur-md p-3 rounded-2xl border border-white/60">
         <div className="flex flex-wrap items-center gap-2">
            {['All Agents', 'Active', 'Inactive'].map((filter, i) => (
               <button key={i} className={`px-4 py-1.5 rounded-full text-xs font-semibold transition-all ${i === 0 ? 'bg-indigo-600 text-white shadow-md' : 'bg-white/60 text-muted-foreground hover:bg-white hover:text-foreground'}`}>
                  {filter}
               </button>
            ))}
         </div>
         <div className="flex items-center gap-2 w-full sm:w-auto">
            <div className="relative flex-1 sm:w-64">
               <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
               <input type="text" placeholder="Search agents..." className="w-full pl-9 pr-4 py-2 text-sm rounded-xl border border-input bg-white/50 outline-none focus:ring-2 focus:ring-indigo-500/20" />
            </div>
         </div>
      </div>

      {/* 4. Agent Grid */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {loading ? (
          Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="h-[400px] rounded-2xl bg-secondary/20 animate-pulse border border-border/50" />
          ))
        ) : agents.length === 0 ? (
          <div className="col-span-full py-20 text-center">
            <div className="h-20 w-20 rounded-full bg-indigo-50 flex items-center justify-center mx-auto mb-4">
              <Bot className="h-10 w-10 text-indigo-400" />
            </div>
            <h3 className="text-xl font-bold">No agents found</h3>
            <p className="text-muted-foreground mt-2">Create your first AI agent to start handling calls.</p>
            <button 
              onClick={() => setShowCreateModal(true)}
              className="mt-6 inline-flex items-center gap-2 text-indigo-600 font-bold hover:underline"
            >
              <Plus className="h-4 w-4" /> Create First Agent
            </button>
          </div>
        ) : (
          agents.map((agent, i) => (
            <GlassCard key={agent.id} className="flex flex-col group">
              <div className="p-5 border-b border-border/50 relative overflow-hidden">
                <div className="absolute -right-10 -top-10 w-32 h-32 rounded-full bg-indigo-500/10 blur-2xl group-hover:opacity-20 transition-opacity" />
                <div className="flex items-start justify-between relative z-10">
                  <div className="flex items-center gap-3">
                    <div className="h-12 w-12 rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-500 flex items-center justify-center text-white font-bold text-lg shadow-lg">
                      {agent.agent_name[0]}
                    </div>
                    <div>
                      <div className="font-bold text-lg">{agent.agent_name}</div>
                      <div className="text-xs font-medium text-indigo-600 bg-indigo-500/10 px-2 py-0.5 rounded-full inline-block mt-1">{agent.role}</div>
                    </div>
                  </div>
                  <button className="p-2 hover:bg-secondary rounded-lg transition-colors"><MoreHorizontal className="h-4 w-4" /></button>
                </div>
                <div className="mt-4 flex flex-wrap gap-2 text-[10px] font-medium uppercase tracking-wider">
                  <span className="flex items-center gap-1 bg-secondary/80 text-muted-foreground px-2 py-1 rounded-md">
                    <Mic className="h-3 w-3" /> {agent.language}
                  </span>
                  <span className="bg-secondary/80 text-muted-foreground px-2 py-1 rounded-md">Status: {agent.status}</span>
                </div>
              </div>

              <div className="p-5 flex-1 space-y-4">
                 <div>
                    <div className="text-xs font-bold text-slate-400 uppercase tracking-tighter mb-1.5">System Prompt</div>
                    <p className="text-xs text-slate-600 line-clamp-3 leading-relaxed bg-slate-50/50 p-3 rounded-lg border border-slate-100 italic">
                       "{agent.system_prompt || 'No system prompt defined.'}"
                    </p>
                 </div>
                 <div className="grid grid-cols-2 gap-4 pt-2">
                    <div>
                       <div className="text-[10px] text-muted-foreground font-bold uppercase tracking-tight">Calls</div>
                       <div className="font-bold text-base">{agent.calls_handled || 0}</div>
                    </div>
                    <div>
                       <div className="text-[10px] text-muted-foreground font-bold uppercase tracking-tight">Created</div>
                       <div className="font-bold text-base truncate">{new Date(agent.created_at).toLocaleDateString()}</div>
                    </div>
                 </div>
              </div>

              <div className="p-4 border-t border-border/50 bg-white/30 flex gap-2">
                <button 
                  onClick={() => setSelectedAgentId(agent.id)}
                  className={`flex-1 flex items-center justify-center gap-1.5 text-xs font-semibold py-2 rounded-xl border transition-colors ${
                    selectedAgentId === agent.id 
                    ? 'bg-indigo-600 text-white border-indigo-600' 
                    : 'bg-white text-indigo-600 border-border/60 hover:bg-secondary/50'
                  }`}
                >
                  <GraduationCap className="h-3.5 w-3.5" /> {selectedAgentId === agent.id ? 'Managing Knowledge' : 'Knowledge'}
                </button>
                <button className="flex-1 flex items-center justify-center gap-1.5 text-xs font-semibold bg-white border border-border/60 shadow-sm py-2 rounded-xl hover:bg-secondary/50 transition-colors">
                  <Settings2 className="h-3.5 w-3.5" /> Configure
                </button>
              </div>
            </GlassCard>
          ))
        )}
      </div>

      {/* CREATE AGENT MODAL */}
      {showCreateModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6">
          <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm animate-in fade-in duration-300" onClick={() => setShowCreateModal(false)} />
          <div className="relative w-full max-w-xl bg-white rounded-3xl shadow-2xl border border-white overflow-hidden animate-in zoom-in-95 duration-300">
             <div className="p-6 border-b border-border/50 flex items-center justify-between bg-indigo-50/30">
                <div className="flex items-center gap-3">
                   <div className="h-10 w-10 rounded-xl bg-indigo-600 flex items-center justify-center text-white shadow-lg shadow-indigo-200">
                      <Plus className="h-5 w-5" />
                   </div>
                   <div>
                      <h2 className="text-xl font-bold">New AI Agent</h2>
                      <p className="text-xs text-muted-foreground">Define your agent's personality and voice.</p>
                   </div>
                </div>
                <button onClick={() => setShowCreateModal(false)} className="p-2 hover:bg-white rounded-full transition-colors"><X className="h-5 w-5" /></button>
             </div>
             <form onSubmit={handleCreateAgent} className="p-6 space-y-5">
                <div className="grid grid-cols-2 gap-4">
                   <div>
                      <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest ml-1 mb-1.5 block">Agent Name</label>
                      <input 
                        type="text" 
                        placeholder="e.g. Aanya" 
                        className="w-full px-4 py-2.5 rounded-xl border border-border bg-slate-50/50 outline-none focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 transition-all text-sm"
                        value={newAgent.agent_name}
                        onChange={(e) => setNewAgent({...newAgent, agent_name: e.target.value})}
                        required
                      />
                   </div>
                   <div>
                      <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest ml-1 mb-1.5 block">Role</label>
                      <input 
                        type="text" 
                        placeholder="e.g. Booking Specialist" 
                        className="w-full px-4 py-2.5 rounded-xl border border-border bg-slate-50/50 outline-none focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 transition-all text-sm"
                        value={newAgent.role}
                        onChange={(e) => setNewAgent({...newAgent, role: e.target.value})}
                        required
                      />
                   </div>
                </div>

                <div>
                   <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest ml-1 mb-1.5 block">System Prompt (Personality & Logic)</label>
                   <textarea 
                     rows={4}
                     placeholder="e.g. You are a helpful dental receptionist. Your goal is to book appointments..." 
                     className="w-full px-4 py-3 rounded-xl border border-border bg-slate-50/50 outline-none focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 transition-all text-sm resize-none"
                     value={newAgent.system_prompt}
                     onChange={(e) => setNewAgent({...newAgent, system_prompt: e.target.value})}
                     required
                   />
                </div>

                <div className="grid grid-cols-2 gap-4 pt-2">
                   <button 
                     type="button"
                     onClick={() => setShowCreateModal(false)}
                     className="px-6 py-3 rounded-xl border border-border font-bold text-sm hover:bg-slate-50 transition-all"
                   >
                     Cancel
                   </button>
                   <button 
                     type="submit"
                     disabled={loading}
                     className="px-6 py-3 rounded-xl bg-indigo-600 text-white font-bold text-sm shadow-lg shadow-indigo-200 hover:bg-indigo-700 transition-all flex items-center justify-center gap-2"
                   >
                     {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <><Sparkles className="h-4 w-4" /> Create Agent</>}
                   </button>
                </div>
             </form>
          </div>
        </div>
      )}

      {/* 5. AI Training Center & Insights */}
      <div className="grid gap-6 lg:grid-cols-3">
         {/* AI Training Center / Knowledge Manager */}
         <div className="lg:col-span-2">
            {selectedAgentId ? (
              <KnowledgeManager agentId={selectedAgentId} />
            ) : (
              <GlassCard className="p-12 flex flex-col items-center justify-center text-center border-dashed border-2">
                <div className="h-16 w-16 bg-indigo-50 rounded-full flex items-center justify-center mb-4">
                  <GraduationCap className="h-8 w-8 text-indigo-400" />
                </div>
                <h3 className="text-xl font-bold">Select an agent to train</h3>
                <p className="text-muted-foreground mt-2 max-w-sm">
                  Click the "Knowledge" button on any agent card above to manage their business knowledge and files.
                </p>
              </GlassCard>
            )}
         </div>

         {/* AI Insights */}
         <div className="space-y-6">
           <GlassCard className="p-6 bg-gradient-to-br from-slate-900 to-indigo-950 text-white shadow-xl">
              <div className="flex items-center gap-2 mb-6">
                 <Sparkles className="h-5 w-5 text-indigo-400" />
                 <h2 className="font-bold text-lg">AI Performance Insights</h2>
              </div>
              <div className="space-y-4">
                 <div className="bg-white/10 p-4 rounded-xl border border-white/10 backdrop-blur-sm">
                    <div className="flex items-center gap-2 mb-2">
                       <TrendingUp className="h-4 w-4 text-emerald-400" />
                       <div className="text-sm font-semibold text-emerald-50">System Optimization</div>
                    </div>
                    <p className="text-sm text-indigo-200 leading-relaxed italic">
                      Training your agents on business documentation can improve accuracy by up to 98% and reduce hallucinations to near zero.
                    </p>
                 </div>
                 
                 <div className="p-4 rounded-xl bg-white/5 border border-white/5">
                    <div className="text-xs font-bold text-indigo-300 uppercase tracking-widest mb-2">Pro Tip</div>
                    <p className="text-xs text-indigo-100/70 leading-relaxed">
                      Use PDFs for long-form knowledge (manuals, policies) and TXT files for quick FAQs or updates.
                    </p>
                 </div>
              </div>
           </GlassCard>

           {selectedAgentId && (
             <GlassCard className="p-6 border-indigo-500/20 bg-indigo-500/5">
                <h4 className="font-bold text-sm mb-2">Currently Training:</h4>
                <div className="flex items-center gap-3 p-3 bg-white rounded-xl border border-indigo-100">
                  <div className="h-8 w-8 rounded-lg bg-indigo-600 flex items-center justify-center text-white text-xs font-bold">
                    {agents.find(a => a.id === selectedAgentId)?.agent_name?.[0]}
                  </div>
                  <div className="font-bold text-sm">
                    {agents.find(a => a.id === selectedAgentId)?.agent_name}
                  </div>
                </div>
                <button 
                  onClick={() => setSelectedAgentId(null)}
                  className="w-full mt-4 text-xs text-slate-500 hover:text-indigo-600 font-medium transition-colors"
                >
                  Clear Selection
                </button>
             </GlassCard>
           )}
         </div>
      </div>
    </div>
  );
}

function Bot({ className }: { className?: string }) {
  return <BrainCircuit className={className} />;
}


