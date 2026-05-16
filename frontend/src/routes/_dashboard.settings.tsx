import { createFileRoute } from "@tanstack/react-router";
import React, { useState, useEffect } from "react";
import { supabase } from "@/lib/supabase";
import { 
  User, Users, Plug, Bell, Volume2, Shield, Key, 
  ChevronRight, ExternalLink, Plus, Trash2, Edit3,
  CheckCircle2, AlertCircle, Save, Eye, EyeOff,
  CreditCard, Zap
} from "lucide-react";
import { useAppStore } from "@/store/useAppStore";
import { APP_CONTENT } from "@/config/content";
import { PLANS } from "@/config/plans";


export const Route = createFileRoute("/_dashboard/settings")({ component: SettingsPage });

const TABS = [
  { id: "business", label: "Business Profile", icon: User },
  { id: "billing", label: "Billing & Plans", icon: CreditCard },
  { id: "team", label: "Team Members", icon: Users },
  { id: "integrations", label: "Integrations", icon: Plug },
  { id: "notifications", label: "Notifications", icon: Bell },
  { id: "voice", label: "Voice Preferences", icon: Volume2 },
  { id: "security", label: "Security", icon: Shield },
  { id: "api", label: "API Keys", icon: Key },
] as const;


function GlassCard({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={`relative overflow-hidden rounded-2xl bg-white/60 backdrop-blur-xl border border-white/80 shadow-[0_8px_30px_rgb(0,0,0,0.04)] dark:bg-slate-900/60 dark:border-white/10 ${className}`}>
      {children}
    </div>
  );
}

function SettingsPage() {
  const [activeTab, setActiveTab] = useState<typeof TABS[number]["id"]>("business");
  const [loading, setLoading] = useState(false);
  const { user, organization, usage, fetchInitialData } = useAppStore();
  const [n8nUrl, setN8nUrl] = useState("");

  useEffect(() => {
    fetchInitialData();
  }, []);


  const handleSave = async () => {
    setLoading(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        await supabase.from('users').update({ 
          n8n_webhook_url: n8nUrl 
        }).eq('id', user.id);
        alert("Settings saved successfully!");
      }
    } catch (err) {
      console.error(err);
      alert("Failed to save settings.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6 pb-20 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Settings</h1>
          <p className="text-muted-foreground mt-1">Manage your workspace, team, and account preferences.</p>
        </div>
        <div className="flex items-center gap-2">
           <button 
             onClick={handleSave}
             disabled={loading}
             className="inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-indigo-500/25 transition-all hover:shadow-indigo-500/40 relative overflow-hidden group disabled:opacity-50"
           >
              <div className="absolute inset-0 bg-gradient-to-r from-indigo-600 to-purple-600 group-hover:from-indigo-500 group-hover:to-purple-500 transition-colors" />
              <Save className="h-4 w-4 relative z-10" />
              <span className="relative z-10">{loading ? 'Saving...' : 'Save All Changes'}</span>
           </button>
        </div>
      </div>

      <div className="grid lg:grid-cols-4 gap-8">
        {/* Sidebar Nav */}
        <div className="lg:col-span-1 space-y-1">
          {TABS.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all ${
                activeTab === tab.id 
                ? "bg-white shadow-md text-indigo-600 border border-indigo-100" 
                : "text-muted-foreground hover:bg-white/50 hover:text-foreground"
              }`}
            >
              <tab.icon className={`h-4 w-4 ${activeTab === tab.id ? 'text-indigo-600' : ''}`} />
              {tab.label}
              {activeTab === tab.id && <ChevronRight className="h-3.5 w-3.5 ml-auto" />}
            </button>
          ))}
        </div>

        {/* Content Area */}
        <div className="lg:col-span-3">
          {activeTab === "business" && (
            <GlassCard className="p-8 space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
              <div className="space-y-1">
                <h2 className="text-xl font-bold">Business Profile</h2>
                <p className="text-sm text-muted-foreground">General information about your company.</p>
              </div>
              <div className="grid gap-6 sm:grid-cols-2">
                <Field label="Business Name" defaultValue={organization?.name || "My Business"} />
                <Field label="Website" defaultValue={organization?.website || "https://"} />
                <Field label="Industry" defaultValue={organization?.industry || "Technology"} />
                <Field label="Contact Email" defaultValue={user?.email || ""} />
                <div className="sm:col-span-2">
                  <label className="text-xs font-bold text-muted-foreground uppercase tracking-wider">About your business</label>
                  <textarea className="mt-2 w-full h-24 rounded-xl border border-border bg-white/50 px-4 py-3 text-sm outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 transition-all resize-none" defaultValue={organization?.description || ""} />
                </div>
              </div>
            </GlassCard>
          )}

          {activeTab === "billing" && (
            <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
              <GlassCard className="p-8">
                <div className="flex items-center justify-between mb-8">
                  <div className="space-y-1">
                    <h2 className="text-xl font-bold">Current Plan</h2>
                    <p className="text-sm text-muted-foreground">You are currently on the <span className="font-bold text-indigo-600">Starter Plan</span>.</p>
                  </div>
                  <div className="h-12 w-12 rounded-xl bg-indigo-500/10 flex items-center justify-center text-indigo-600">
                    <Zap className="h-6 w-6" />
                  </div>
                </div>
                
                <div className="grid gap-4 md:grid-cols-2 mb-8">
                  <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100">
                    <div className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-2">Minutes Used</div>
                    <div className="flex items-baseline gap-2">
                      <span className="text-2xl font-bold">{usage.minutesUsed}</span>
                      <span className="text-sm text-muted-foreground">/ {usage.minutesLimit} min</span>
                    </div>
                    <div className="mt-3 w-full bg-slate-200 rounded-full h-1.5 overflow-hidden">
                      <div className="bg-indigo-600 h-full transition-all" style={{ width: `${(usage.minutesUsed / usage.minutesLimit) * 100}%` }} />
                    </div>
                  </div>
                  <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100">
                    <div className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-2">Active Agents</div>
                    <div className="flex items-baseline gap-2">
                      <span className="text-2xl font-bold">{usage.activeAgents}</span>
                      <span className="text-sm text-muted-foreground">/ {usage.agentsLimit} agents</span>
                    </div>
                    <div className="mt-3 w-full bg-slate-200 rounded-full h-1.5 overflow-hidden">
                      <div className="bg-purple-600 h-full transition-all" style={{ width: `${(usage.activeAgents / usage.agentsLimit) * 100}%` }} />
                    </div>
                  </div>
                </div>

                <div className="pt-6 border-t border-border/50">
                  <h3 className="text-sm font-bold mb-4">Quick Upgrade</h3>
                  <div className="grid gap-3 sm:grid-cols-3">
                    {PLANS.filter(p => p.id !== 'starter').map(p => (
                      <div key={p.id} className="p-4 rounded-xl border border-border bg-white/50 hover:border-indigo-200 transition-all cursor-pointer group">
                        <div className="text-xs font-bold">{p.name}</div>
                        <div className="text-sm font-bold mt-1">₹{typeof p.priceMonthly === 'number' ? p.priceMonthly.toLocaleString() : 'Custom'}</div>
                        <div className="mt-3 text-[10px] text-indigo-600 font-bold opacity-0 group-hover:opacity-100 transition-opacity">Select Plan →</div>
                      </div>
                    ))}
                  </div>
                </div>
              </GlassCard>
            </div>
          )}


          {activeTab === "team" && (
            <GlassCard className="p-8 space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
              <div className="flex items-center justify-between">
                <div className="space-y-1">
                  <h2 className="text-xl font-bold">Team Members</h2>
                  <p className="text-sm text-muted-foreground">Manage who has access to this workspace.</p>
                </div>
                <button className="inline-flex items-center gap-2 px-4 py-2 text-xs font-bold bg-indigo-500/10 text-indigo-600 rounded-xl hover:bg-indigo-500/20 transition-all border border-indigo-500/20">
                  <Plus className="h-3.5 w-3.5" /> Invite Member
                </button>
              </div>
              <div className="space-y-3">
                {[
                  { name: "Riya Mehra", role: "Owner", email: "riya@smiledental.in", avatar: "RM" },
                  { name: "Karthik Iyer", role: "Admin", email: "karthik@smiledental.in", avatar: "KI" },
                  { name: "Ananya Verma", role: "Manager", email: "ananya@smiledental.in", avatar: "AV" },
                ].map((member, i) => (
                  <div key={i} className="flex items-center justify-between p-4 rounded-2xl border border-border bg-white/40 hover:bg-white/80 transition-all group">
                    <div className="flex items-center gap-4">
                      <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white font-bold text-sm shadow-md">
                        {member.avatar}
                      </div>
                      <div>
                        <div className="text-sm font-bold">{member.name}</div>
                        <div className="text-xs text-muted-foreground">{member.email}</div>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className={`px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider rounded-md ${member.role === 'Owner' ? 'bg-indigo-500/10 text-indigo-600' : 'bg-secondary text-muted-foreground'}`}>
                        {member.role}
                      </span>
                      <button className="p-2 rounded-lg text-muted-foreground hover:text-rose-500 hover:bg-rose-50 transition-all opacity-0 group-hover:opacity-100">
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </GlassCard>
          )}

          {activeTab === "integrations" && (
            <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
              <GlassCard className="p-8">
                <div className="space-y-1 mb-8">
                  <h2 className="text-xl font-bold">Integrations</h2>
                  <p className="text-sm text-muted-foreground">Connect Callisha to your favorite tools.</p>
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  {[
                    { name: "Google Calendar", desc: "Sync appointments automatically.", status: "Connected", icon: "📅", color: "border-indigo-100 bg-indigo-500/5" },
                    { name: "GoHighLevel", desc: "Push leads and call data to GHL.", status: "Not Connected", icon: "CRM", color: "border-slate-100" },
                    { name: "WhatsApp", desc: "Send follow-up messages via AI.", status: "Connected", icon: "💬", color: "border-emerald-100 bg-emerald-500/5" },
                    { name: "Slack", desc: "Get real-time alerts for calls.", status: "Not Connected", icon: "S", color: "border-slate-100" },
                    { name: "Zapier", desc: "Automate anything with 5000+ apps.", status: "Active", icon: "Z", color: "border-orange-100 bg-orange-500/5" },
                    { name: "Twilio", desc: "Phone system for your agents.", status: "Configured", icon: "T", color: "border-rose-100 bg-rose-500/5" },
                  ].map((integ, i) => (
                    <div key={i} className={`p-5 rounded-2xl border transition-all hover:shadow-md cursor-pointer group ${integ.color}`}>
                       <div className="flex justify-between items-start mb-4">
                          <div className="h-10 w-10 rounded-xl bg-white flex items-center justify-center font-bold shadow-sm group-hover:scale-110 transition-transform">{integ.icon}</div>
                          <span className={`text-[10px] font-bold px-2 py-1 rounded-md ${integ.status.includes('Connected') || integ.status === 'Active' || integ.status === 'Configured' ? 'bg-emerald-500/10 text-emerald-600' : 'bg-slate-100 text-muted-foreground'}`}>
                             {integ.status}
                          </span>
                       </div>
                       <div className="text-sm font-bold">{integ.name}</div>
                       <div className="text-xs text-muted-foreground mt-1 line-clamp-1">{integ.desc}</div>
                    </div>
                  ))}
                </div>
                <div className="mt-8 space-y-6">
                  <div className="space-y-2">
                    <h3 className="text-sm font-bold flex items-center gap-2">
                      <Plug className="h-4 w-4 text-indigo-500" /> n8n CRM Integration
                    </h3>
                    <p className="text-xs text-muted-foreground">Enter your n8n Production Webhook URL to sync call data automatically.</p>
                    <div className="relative">
                      <input 
                        type="text" 
                        placeholder="https://n8n.your-instance.com/webhook/..." 
                        value={n8nUrl}
                        onChange={(e) => setN8nUrl(e.target.value)}
                        className="w-full pl-4 pr-32 py-3 rounded-xl border border-border bg-white/50 text-sm outline-none focus:border-indigo-500 transition-all"
                      />
                      <button className="absolute right-2 top-1.5 bottom-1.5 px-3 rounded-lg bg-indigo-500/10 text-indigo-600 text-[10px] font-bold hover:bg-indigo-500/20 transition-all border border-indigo-500/20">
                        Test Webhook
                      </button>
                    </div>
                  </div>
                </div>
              </GlassCard>
            </div>
          )}

          {activeTab === "notifications" && (
            <GlassCard className="p-8 space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
               <div className="space-y-1">
                 <h2 className="text-xl font-bold">Notifications</h2>
                 <p className="text-sm text-muted-foreground">Control how and when you want to be alerted.</p>
               </div>
               <div className="space-y-4">
                 <Toggle label="Email Summaries" desc="Receive a daily digest of all AI call activity." defaultOn />
                 <Toggle label="SMS Alerts" desc="Get a text message for high-priority human escalations." defaultOn />
                 <Toggle label="WhatsApp Leads" desc="Send hot leads directly to your WhatsApp." />
                 <Toggle label="Slack Activity" desc="Push call logs to your team Slack channel." />
               </div>
            </GlassCard>
          )}

          {activeTab === "voice" && (
            <GlassCard className="p-8 space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
               <div className="space-y-1">
                 <h2 className="text-xl font-bold">Voice Preferences</h2>
                 <p className="text-sm text-muted-foreground">Global voice settings for all your agents.</p>
               </div>
               <div className="grid gap-6 sm:grid-cols-2">
                 <Field label="Default System Language" defaultValue="English (US) + Hindi" />
                 <Field label="Speaking Speed" defaultValue="1.05x (Slightly faster)" />
                 <div className="sm:col-span-2">
                   <label className="text-xs font-bold text-muted-foreground uppercase tracking-wider">Default Wait Music</label>
                   <select className="mt-2 w-full rounded-xl border border-border bg-white/50 px-4 py-3 text-sm outline-none focus:border-indigo-500 transition-all">
                      <option>Chill Lofi Beats</option>
                      <option>Corporate Smooth</option>
                      <option>Elevator Classic</option>
                      <option>None (Silence)</option>
                   </select>
                 </div>
               </div>
            </GlassCard>
          )}

          {activeTab === "security" && (
            <GlassCard className="p-8 space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
               <div className="space-y-1">
                 <h2 className="text-xl font-bold">Security</h2>
                 <p className="text-sm text-muted-foreground">Keep your account and data safe.</p>
               </div>
               <div className="space-y-4">
                 <Toggle label="Two-Factor Authentication" desc="Add an extra layer of security to your login." defaultOn />
                 <Toggle label="Session Persistence" desc="Stay logged in for 30 days." defaultOn />
                 <div className="pt-4 border-t border-border/50">
                    <button className="text-xs font-bold text-rose-500 hover:underline">Change Password</button>
                 </div>
               </div>
            </GlassCard>
          )}

          {activeTab === "api" && (
            <GlassCard className="p-8 space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
               <div className="flex items-center justify-between">
                 <div className="space-y-1">
                   <h2 className="text-xl font-bold">API Keys</h2>
                   <p className="text-sm text-muted-foreground">Keys to access the Callisha API programmatically.</p>
                 </div>
                 <button className="inline-flex items-center gap-2 px-4 py-2 text-xs font-bold bg-indigo-500/10 text-indigo-600 rounded-xl hover:bg-indigo-500/20 transition-all border border-indigo-500/20">
                   <Plus className="h-3.5 w-3.5" /> Generate Key
                 </button>
               </div>
               <div className="p-4 rounded-xl border border-border bg-secondary/20 font-mono text-xs flex items-center justify-between">
                  <span className="text-muted-foreground">sk_live_••••••••••••••••••••••••42x7</span>
                  <button className="text-indigo-600 font-bold hover:underline">Reveal</button>
               </div>
               <div className="flex items-center gap-2 p-3 rounded-xl bg-amber-500/5 border border-amber-500/20 text-amber-600 text-[10px]">
                  <AlertCircle className="h-3.5 w-3.5" />
                  Do not share your API keys in public repositories or client-side code.
               </div>
            </GlassCard>
          )}
        </div>
      </div>
    </div>
  );
}

function Field({ label, defaultValue, type = "text", ...props }: { label: string; defaultValue?: string; type?: string } & React.InputHTMLAttributes<HTMLInputElement>) {
  const [show, setShow] = useState(false);
  const isPassword = type === "password";

  return (
    <div className="space-y-2">
      <label className="text-xs font-bold text-muted-foreground uppercase tracking-wider">{label}</label>
      <div className="relative">
        <input 
          {...props}
          type={isPassword ? (show ? "text" : "password") : type} 
          defaultValue={defaultValue}
          className="w-full rounded-xl border border-border bg-white/50 px-4 py-3 pr-10 text-sm outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 transition-all"
        />
        {isPassword && (
          <button
            type="button"
            onClick={() => setShow(!show)}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors focus:outline-none"
          >
            {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          </button>
        )}
      </div>
    </div>
  );
}

function Toggle({ label, desc, defaultOn = false }: { label: string; desc?: string; defaultOn?: boolean }) {
  const [isOn, setIsOn] = useState(defaultOn);
  return (
    <div className="flex items-center justify-between p-4 rounded-2xl border border-border bg-white/40 group">
      <div>
        <div className="text-sm font-bold">{label}</div>
        {desc && <div className="text-xs text-muted-foreground mt-0.5">{desc}</div>}
      </div>
      <button 
        onClick={() => setIsOn(!isOn)}
        className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${isOn ? 'bg-indigo-600' : 'bg-slate-200'}`}
      >
        <span className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${isOn ? 'translate-x-5' : 'translate-x-0'}`} />
      </button>
    </div>
  );
}

