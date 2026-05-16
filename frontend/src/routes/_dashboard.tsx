import { Link, Outlet, createFileRoute, useRouterState } from "@tanstack/react-router";
import { Logo } from "@/components/brand/Logo";
import {
  LayoutDashboard, Bot, PhoneCall, BarChart3, Settings, 
  Bell, Menu, User, CreditCard, Plug, Key, LogOut, ChevronDown,
  HelpCircle, FileText, Headphones, AlertTriangle, X, Sparkles
} from "lucide-react";
import { useState } from "react";
import { DashboardFooter } from "@/components/dashboard/Footer";
import { OnboardingWizard } from "@/components/dashboard/OnboardingWizard";
import { useEffect } from "react";
import { supabase } from "@/lib/supabase";
import { useAppStore } from "@/store/useAppStore";

export const Route = createFileRoute("/_dashboard")({
  component: DashboardLayout,
});

const NAV = [
  { to: "/dashboard", label: "Overview", icon: LayoutDashboard },
  { to: "/agents", label: "AI Agents", icon: Bot },
  { to: "/calls", label: "Calls", icon: PhoneCall },
  { to: "/analytics", label: "Analytics", icon: BarChart3 },
  { to: "/settings", label: "Settings", icon: Settings },
] as const;

function DashboardLayout() {
  const path = useRouterState({ select: (s) => s.location.pathname });
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [showHelpPanel, setShowHelpPanel] = useState(false);
  const [needsOnboarding, setNeedsOnboarding] = useState(false);
  const { user, signOut, fetchInitialData } = useAppStore();

  useEffect(() => {
    fetchInitialData();
  }, []);

  useEffect(() => {
    const checkOnboarding = async () => {
      try {
        const { data: userData } = await supabase.auth.getUser();
        if (userData?.user) {
          const { data } = await supabase
            .from('users')
            .select('onboarding_completed')
            .eq('id', userData.user.id)
            .single();
          
          if (data && !data.onboarding_completed) {
            setNeedsOnboarding(true);
          }
        }
      } catch (error) {
        console.error("Auth check failed:", error);
      }
    };
    checkOnboarding();
  }, []);

  return (
    <div className="min-h-screen bg-background flex flex-col relative">
      <header className="sticky top-0 z-40 w-full border-b border-border/70 bg-white/70 backdrop-blur-xl">
        <div className="flex h-16 items-center px-4 md:px-6 gap-4 md:gap-8 max-w-[1600px] mx-auto w-full">
          <div className="flex items-center shrink-0">
            <Logo />
          </div>

          <nav className="hidden lg:flex items-center gap-1 flex-1 overflow-x-auto no-scrollbar">
            {NAV.map((n) => {
              const active = path === n.to || (n.to !== "/dashboard" && path.startsWith(n.to));
              return (
                <Link key={n.to} to={n.to} className={`flex items-center gap-2 rounded-xl px-3 py-2 text-sm transition whitespace-nowrap ${active ? "bg-secondary text-foreground font-medium" : "text-muted-foreground hover:bg-secondary/60 hover:text-foreground"}`}>
                  <n.icon className={`h-4 w-4 ${active ? "text-[color:var(--brand)]" : ""}`} />
                  <span>{n.label}</span>
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-3 ml-auto shrink-0 relative">
            <button className="grid h-9 w-9 place-items-center rounded-xl border border-border bg-white hover:bg-secondary/50 transition-colors">
              <Bell className="h-4 w-4" />
            </button>
            
            <div className="relative">
              <button 
                onClick={() => setShowProfileMenu(!showProfileMenu)}
                className="flex items-center gap-2 rounded-xl border border-border bg-white p-1 pr-2 hover:bg-secondary/50 transition-colors"
              >
                <div className="grid h-7 w-7 place-items-center rounded-lg text-white text-[10px] font-bold" style={{ background: "var(--gradient-brand)" }}>
                  {user?.user_metadata?.full_name ? user.user_metadata.full_name.split(' ').map((n: string) => n[0]).join('').toUpperCase() : (user?.email?.[0].toUpperCase() || 'U')}
                </div>
                <ChevronDown className={`h-3 w-3 text-muted-foreground transition-transform ${showProfileMenu ? 'rotate-180' : ''}`} />
              </button>

              {showProfileMenu && (
                <>
                  <div className="fixed inset-0 z-10" onClick={() => setShowProfileMenu(false)} />
                  <div className="absolute right-0 mt-2 w-56 rounded-2xl bg-white/80 backdrop-blur-xl border border-white/80 shadow-2xl z-20 overflow-hidden animate-in fade-in zoom-in-95 duration-200">
                    <div className="p-3 border-b border-border/50">
                      <div className="text-xs font-semibold text-foreground">{user?.user_metadata?.full_name || 'User'}</div>
                      <div className="text-[10px] text-muted-foreground truncate">{user?.email || 'user@callisha.ai'}</div>
                    </div>
                    <div className="p-1.5">
                      <Link to="/settings" onClick={() => setShowProfileMenu(false)} className="flex items-center gap-2.5 px-3 py-2 text-xs text-muted-foreground hover:text-foreground hover:bg-secondary/60 rounded-xl transition-all">
                        <User className="h-3.5 w-3.5" /> My Account
                      </Link>
                      <Link to="/billing" onClick={() => setShowProfileMenu(false)} className="flex items-center gap-2.5 px-3 py-2 text-xs text-muted-foreground hover:text-foreground hover:bg-secondary/60 rounded-xl transition-all">
                        <CreditCard className="h-3.5 w-3.5" /> Billing & Usage
                      </Link>
                      <Link to="/integrations" onClick={() => setShowProfileMenu(false)} className="flex items-center gap-2.5 px-3 py-2 text-xs text-muted-foreground hover:text-foreground hover:bg-secondary/60 rounded-xl transition-all">
                        <Plug className="h-3.5 w-3.5" /> Integrations
                      </Link>
                      <Link to="/settings" onClick={() => setShowProfileMenu(false)} className="flex items-center gap-2.5 px-3 py-2 text-xs text-muted-foreground hover:text-foreground hover:bg-secondary/60 rounded-xl transition-all">
                        <Key className="h-3.5 w-3.5" /> API Keys
                      </Link>
                    </div>
                    <div className="p-1.5 border-t border-border/50">
                      <button 
                        onClick={() => {
                          setShowProfileMenu(false);
                          signOut();
                        }}
                        className="w-full flex items-center gap-2.5 px-3 py-2 text-xs text-rose-500 hover:bg-rose-500/10 rounded-xl transition-all text-left"
                      >
                        <LogOut className="h-3.5 w-3.5" /> Logout
                      </button>
                    </div>
                  </div>
                </>
              )}
            </div>

            <button className="lg:hidden grid h-9 w-9 place-items-center rounded-xl border border-border bg-white text-muted-foreground hover:text-foreground"><Menu className="h-4 w-4" /></button>
          </div>
        </div>
      </header>

      <main className="flex-1 w-full max-w-[1600px] mx-auto p-4 md:p-6 lg:p-8">
        <Outlet />
      </main>

      <DashboardFooter />

      {/* FLOATING HELP BUTTON */}
      <div className="fixed bottom-6 right-6 z-50">
        <button 
          onClick={() => setShowHelpPanel(!showHelpPanel)}
          className="h-14 w-14 rounded-full bg-gradient-to-br from-indigo-600 to-purple-600 text-white shadow-[0_8px_24px_rgba(79,70,229,0.3)] flex items-center justify-center hover:scale-110 active:scale-95 transition-all group relative"
        >
          <div className="absolute inset-0 rounded-full bg-indigo-400 blur-md opacity-40 group-hover:opacity-70 transition-opacity" />
          {showHelpPanel ? <X className="h-6 w-6 relative z-10" /> : <Sparkles className="h-6 w-6 relative z-10" />}
        </button>

        {showHelpPanel && (
          <>
            <div className="fixed inset-0 z-40" onClick={() => setShowHelpPanel(false)} />
            <div className="absolute bottom-16 right-0 w-80 rounded-2xl bg-white/90 backdrop-blur-xl border border-white/80 shadow-2xl z-50 overflow-hidden animate-in slide-in-from-bottom-4 duration-300">
               <div className="p-5 border-b border-border/50 bg-indigo-50/50">
                  <div className="flex items-center gap-3">
                     <div className="h-10 w-10 rounded-xl bg-indigo-600 flex items-center justify-center text-white shadow-lg">
                        <HelpCircle className="h-6 w-6" />
                     </div>
                     <div>
                        <div className="text-sm font-bold">Help & Support</div>
                        <div className="text-[10px] text-muted-foreground uppercase font-bold tracking-tight">How can we help today?</div>
                     </div>
                  </div>
               </div>
               <div className="p-2">
                  <HelpItem icon={HelpCircle} title="Help Center" desc="Browse tutorials and guides" />
                  <HelpItem icon={FileText} title="Documentation" desc="Detailed API and feature docs" />
                  <HelpItem icon={Headphones} title="Contact Support" desc="Talk to our human team" />
                  <HelpItem icon={AlertTriangle} title="Report an Issue" desc="Let us know if something's broken" />
               </div>
               <div className="p-4 bg-slate-50/50 border-t border-border/50 flex items-center justify-center">
                  <span className="text-[10px] font-bold text-slate-400 uppercase">Operational Status: 99.9%</span>
               </div>
            </div>
          </>
        )}
      </div>

      {needsOnboarding && (
        <OnboardingWizard onComplete={() => setNeedsOnboarding(false)} />
      )}
    </div>
  );
}

function HelpItem({ icon: Icon, title, desc }: { icon: any; title: string; desc: string }) {
  return (
    <button className="w-full flex items-center gap-4 p-3 rounded-xl hover:bg-indigo-50/80 transition-all text-left group">
       <div className="h-10 w-10 rounded-lg bg-white border border-border flex items-center justify-center text-slate-400 group-hover:text-indigo-600 group-hover:border-indigo-100 transition-all shadow-sm">
          <Icon className="h-5 w-5" />
       </div>
       <div>
          <div className="text-xs font-bold text-slate-700 group-hover:text-indigo-600 transition-colors">{title}</div>
          <div className="text-[10px] text-muted-foreground">{desc}</div>
       </div>
    </button>
  );
}



