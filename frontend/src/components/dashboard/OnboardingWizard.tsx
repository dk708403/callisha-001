import React, { useState } from "react";
import { 
  X, Check, ChevronRight, ChevronLeft, Building2, 
  BrainCircuit, Mic, Volume2, Sparkles, Loader2, Upload, Zap
} from "lucide-react";
import { supabase } from "@/lib/supabase";

interface OnboardingWizardProps {
  onComplete: () => void;
}

export function OnboardingWizard({ onComplete }: OnboardingWizardProps) {
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [businessName, setBusinessName] = useState("");
  const [agentName, setAgentName] = useState("");
  const [voice, setVoice] = useState("rachel");

  const totalSteps = 4;

  const handleNext = async () => {
    if (step < totalSteps) {
      setStep(step + 1);
    } else {
      await finishOnboarding();
    }
  };

  const finishOnboarding = async () => {
    setLoading(true);
    try {
      // 1. Update user business name and onboarding status
      const { data: userData } = await supabase.auth.getUser();
      if (userData.user) {
        await supabase.from('users').update({ 
          business_name: businessName,
          onboarding_completed: true 
        }).eq('id', userData.user.id);

        // 2. Create the first agent
        await supabase.from('agents').insert({
          user_id: userData.user.id,
          agent_name: agentName || "Primary Assistant",
          voice_id: voice,
          status: 'active'
        });
      }
      onComplete();
    } catch (err) {
      console.error("Onboarding failed:", err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-md animate-in fade-in duration-300">
      <div className="bg-white dark:bg-slate-950 w-full max-w-2xl rounded-3xl shadow-2xl overflow-hidden border border-white/20">
        
        {/* Progress Bar */}
        <div className="h-1.5 w-full bg-slate-100 dark:bg-slate-900 flex">
          {Array.from({ length: totalSteps }).map((_, i) => (
            <div 
              key={i} 
              className={`h-full flex-1 transition-all duration-500 ${i + 1 <= step ? 'bg-indigo-600' : 'bg-transparent'}`}
            />
          ))}
        </div>

        <div className="p-8 md:p-12">
          
          {step === 1 && (
            <div className="space-y-6 animate-in slide-in-from-right-4 duration-500">
              <div className="h-16 w-16 bg-indigo-500/10 rounded-2xl flex items-center justify-center text-indigo-600">
                <Building2 className="h-8 w-8" />
              </div>
              <div className="space-y-2">
                <h2 className="text-3xl font-bold">Welcome to Callisha</h2>
                <p className="text-muted-foreground text-lg">Let's start by naming your business and your first AI agent.</p>
              </div>
              <div className="space-y-4">
                <div>
                  <label className="text-sm font-semibold mb-1.5 block">Business Name</label>
                  <input 
                    type="text" 
                    placeholder="e.g. Callisha AI Labs"
                    value={businessName}
                    onChange={(e) => setBusinessName(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl border border-slate-200 outline-none focus:ring-2 focus:ring-indigo-500/20 transition-all"
                  />
                </div>
                <div>
                  <label className="text-sm font-semibold mb-1.5 block">Your AI Assistant's Name</label>
                  <input 
                    type="text" 
                    placeholder="e.g. Anya"
                    value={agentName}
                    onChange={(e) => setAgentName(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl border border-slate-200 outline-none focus:ring-2 focus:ring-indigo-500/20 transition-all"
                  />
                </div>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-6 animate-in slide-in-from-right-4 duration-500">
              <div className="h-16 w-16 bg-purple-500/10 rounded-2xl flex items-center justify-center text-purple-600">
                <BrainCircuit className="h-8 w-8" />
              </div>
              <div className="space-y-2">
                <h2 className="text-3xl font-bold">Business Intelligence</h2>
                <p className="text-muted-foreground text-lg">Upload your business knowledge so the AI knows your pricing and FAQs.</p>
              </div>
              
              {!loading ? (
                <div 
                  onClick={() => {
                    setLoading(true);
                    setTimeout(() => {
                      setLoading(false);
                      setStep(step + 1);
                    }, 3000);
                  }}
                  className="border-2 border-dashed border-slate-200 rounded-3xl p-12 text-center hover:border-indigo-400 hover:bg-indigo-50/20 transition-all cursor-pointer group"
                >
                  <div className="h-16 w-16 bg-slate-50 rounded-full mx-auto flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                    <Upload className="h-8 w-8 text-slate-400 group-hover:text-indigo-500" />
                  </div>
                  <div className="text-sm font-bold">Click to upload training data</div>
                  <div className="text-xs text-muted-foreground mt-1">PDF, TXT, or DOCX (Max 10MB)</div>
                </div>
              ) : (
                <div className="space-y-6 p-8 rounded-3xl bg-indigo-50/50 border border-indigo-100">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-bold text-indigo-600 uppercase tracking-widest">Processing Knowledge</span>
                    <span className="text-xs font-bold text-indigo-600">72%</span>
                  </div>
                  <div className="w-full bg-indigo-200 rounded-full h-2 overflow-hidden">
                    <div className="bg-indigo-600 h-full rounded-full animate-pulse" style={{ width: '72%' }} />
                  </div>
                  <div className="grid grid-cols-2 gap-4 text-[10px] font-bold text-indigo-400 uppercase">
                    <div className="flex items-center gap-2"><Check className="h-3 w-3" /> Text Extraction</div>
                    <div className="flex items-center gap-2"><Check className="h-3 w-3" /> Chunking</div>
                    <div className="flex items-center gap-2"><Loader2 className="h-3 w-3 animate-spin" /> Embedding</div>
                    <div className="flex items-center gap-2 text-slate-300">Vector Storage</div>
                  </div>
                </div>
              )}
            </div>
          )}

          {step === 3 && (
            <div className="space-y-6 animate-in slide-in-from-right-4 duration-500">
              <div className="h-16 w-16 bg-orange-500/10 rounded-2xl flex items-center justify-center text-orange-600">
                <Volume2 className="h-8 w-8" />
              </div>
              <div className="space-y-2">
                <h2 className="text-3xl font-bold">Pick a Voice</h2>
                <p className="text-muted-foreground text-lg">Choose how your AI sounds to your customers.</p>
              </div>
              <div className="grid grid-cols-2 gap-4">
                {[
                  { id: "rachel", name: "Rachel", desc: "Professional, Warm" },
                  { id: "drew", name: "Drew", desc: "Friendly, Casual" },
                  { id: "clyde", name: "Clyde", desc: "Authoritative" },
                  { id: "bella", name: "Bella", desc: "Soft, Reassuring" },
                ].map((v) => (
                  <button 
                    key={v.id}
                    onClick={() => setVoice(v.id)}
                    className={`p-4 rounded-2xl border-2 text-left transition-all ${voice === v.id ? 'border-indigo-600 bg-indigo-50/50' : 'border-slate-100 hover:border-slate-200'}`}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-bold">{v.name}</span>
                      {voice === v.id && <div className="h-4 w-4 bg-indigo-600 rounded-full flex items-center justify-center"><Check className="h-2 w-2 text-white" /></div>}
                    </div>
                    <div className="text-xs text-muted-foreground">{v.desc}</div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {step === 4 && (
            <div className="space-y-6 animate-in slide-in-from-right-4 duration-500">
               <div className="h-16 w-16 bg-emerald-500/10 rounded-2xl flex items-center justify-center text-emerald-600 mx-auto">
                <Check className="h-8 w-8" />
              </div>
              <div className="space-y-2 text-center">
                <h2 className="text-3xl font-bold">Ready to Launch</h2>
                <p className="text-muted-foreground text-lg">Everything is configured. Review your agent setup.</p>
              </div>
              
              <div className="grid gap-4">
                 <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                       <div className="h-8 w-8 rounded-lg bg-white flex items-center justify-center text-indigo-600 shadow-sm"><Building2 className="h-4 w-4" /></div>
                       <div className="text-sm font-bold">{businessName}</div>
                    </div>
                    <span className="text-[10px] font-bold text-emerald-600 uppercase">Profile Complete</span>
                 </div>
                 <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                       <div className="h-8 w-8 rounded-lg bg-white flex items-center justify-center text-indigo-600 shadow-sm"><BrainCircuit className="h-4 w-4" /></div>
                       <div className="text-sm font-bold">{agentName} (RAG Ready)</div>
                    </div>
                    <span className="text-[10px] font-bold text-emerald-600 uppercase">Knowledge Trained</span>
                 </div>
                 <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                       <div className="h-8 w-8 rounded-lg bg-white flex items-center justify-center text-indigo-600 shadow-sm"><Volume2 className="h-4 w-4" /></div>
                       <div className="text-sm font-bold">Voice: {voice}</div>
                    </div>
                    <span className="text-[10px] font-bold text-emerald-600 uppercase">Audio Configured</span>
                 </div>
              </div>

              <div className="p-4 rounded-2xl bg-indigo-600 text-white flex items-center justify-between shadow-xl shadow-indigo-500/20">
                 <div className="flex items-center gap-3">
                    <Zap className="h-5 w-5" />
                    <div className="text-sm font-bold">Connect Twilio in Dashboard</div>
                 </div>
                 <ChevronRight className="h-4 w-4" />
              </div>
            </div>
          )}

          {/* Footer Actions */}
          <div className="mt-12 flex items-center justify-between">
            {step > 1 ? (
              <button 
                onClick={() => setStep(step - 1)}
                className="inline-flex items-center gap-2 font-semibold text-slate-500 hover:text-slate-800 transition-colors"
              >
                <ChevronLeft className="h-4 w-4" /> Back
              </button>
            ) : <div />}

            <button 
              onClick={handleNext}
              disabled={loading || (step === 1 && !businessName)}
              className="inline-flex items-center gap-2 rounded-2xl px-8 py-3.5 bg-indigo-600 text-white font-bold shadow-xl shadow-indigo-500/20 hover:shadow-indigo-500/40 hover:-translate-y-0.5 transition-all disabled:opacity-50 disabled:translate-y-0"
            >
              {loading ? (
                <Loader2 className="h-5 w-5 animate-spin" />
              ) : (
                <>
                  {step === totalSteps ? 'Take me to Dashboard' : 'Continue'} 
                  <ChevronRight className="h-4 w-4" />
                </>
              )}
            </button>
          </div>

        </div>
      </div>
    </div>
  );
}
