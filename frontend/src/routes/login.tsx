import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { Logo } from "@/components/brand/Logo";
import { useAppStore } from "@/store/useAppStore";


import { supabase } from "@/lib/supabase";
import React, { useState, useEffect } from "react";
import { Loader2, Github, AlertCircle, Eye, EyeOff } from "lucide-react";

export const Route = createFileRoute("/login")({
  head: () => ({ meta: [{ title: "Sign in — CALLISHA" }] }),
  validateSearch: (search: Record<string, unknown>) => ({
    temp: search.temp === "true" || search.temp === true,
  }),
  component: () => {
    const { temp } = Route.useSearch();
    return <AuthScreen mode="login" autoTemp={temp} />;
  },
});


export function AuthScreen({ mode, autoTemp }: { mode: "login" | "signup"; autoTemp?: boolean }) {
  const isLogin = mode === "login";
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);

  const [error, setError] = useState<string | null>(null);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const mockLogin = useAppStore(state => state.mockLogin);

  const handleTempLogin = () => {
    mockLogin();
    navigate({ to: "/dashboard" });
  };

  useEffect(() => {
    if (autoTemp) {
      handleTempLogin();
    }
  }, [autoTemp]);



  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      if (isLogin) {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        navigate({ to: "/dashboard" });
      } else {
        const { error, data } = await supabase.auth.signUp({ 
          email, 
          password,
          options: {
            data: { full_name: fullName }
          }
        });
        if (error) throw error;
        if (data.session) {
           navigate({ to: "/dashboard" });
        } else {
           setError("Verification email sent! Please check your inbox.");
        }
      }
    } catch (err: any) {
      setError(err.message || "An error occurred during authentication.");
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    try {
      const { error } = await supabase.auth.signInWithOAuth({ provider: 'google' });
      if (error) throw error;
    } catch (err: any) {
      setError(err.message);
    }
  };

  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <div className="relative hidden overflow-hidden lg:block" style={{ background: "var(--gradient-brand)" }}>
        <div className="absolute inset-0 grid-bg opacity-25" />
        <div className="relative flex h-full flex-col justify-between p-10 text-white">
          <Logo className="text-white [&_span:last-child]:text-white" />
          <div>
            <div className="text-3xl font-semibold leading-tight">"Callisha replaced two front-desk hires within a month."</div>
            <div className="mt-4 flex items-center gap-3">
              <div className="grid h-10 w-10 place-items-center rounded-full bg-white/20">RM</div>
              <div>
                <div className="text-sm font-semibold">Dr. Riya Mehta</div>
                <div className="text-xs text-white/80">Founder, Smile Dental</div>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div className="flex items-center justify-center p-6 sm:p-12">
        <div className="w-full max-w-sm animate-in fade-in slide-in-from-bottom-4 duration-500">
          <div className="lg:hidden"><Logo /></div>
          <h1 className="mt-6 text-2xl font-semibold tracking-tight">{isLogin ? "Welcome back" : "Create your account"}</h1>
          <p className="mt-1 text-sm text-muted-foreground">{isLogin ? "Sign in to your Callisha workspace." : "Start your 14-day free trial. No card required."}</p>

          {error && (
            <div className="mt-6 flex items-center gap-3 rounded-xl border border-rose-100 bg-rose-50 p-4 text-sm text-rose-600 animate-in fade-in zoom-in-95">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <p>{error}</p>
            </div>
          )}

          <button 
            onClick={handleGoogleLogin}
            disabled={loading}
            className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-xl border border-input bg-white px-4 py-2.5 text-sm font-medium hover:bg-secondary/50 transition-all disabled:opacity-50"
          >
            <svg className="h-4 w-4" viewBox="0 0 24 24"><path fill="#EA4335" d="M12 11v3.6h5c-.2 1.3-1.6 3.8-5 3.8a5.4 5.4 0 1 1 0-10.8 4.9 4.9 0 0 1 3.5 1.4l2.4-2.3A8.5 8.5 0 0 0 12 4a8.5 8.5 0 1 0 0 17 8.2 8.2 0 0 0 8.4-8.6l-.1-1.4Z"/></svg>
            Continue with Google
          </button>

          <div className="my-5 flex items-center gap-3 text-xs text-muted-foreground"><span className="h-px flex-1 bg-border" /> or {isLogin ? "sign in" : "sign up"} with email <span className="h-px flex-1 bg-border" /></div>

          <form className="space-y-3" onSubmit={handleAuth}>
            {!isLogin && (
              <Field 
                label="Full name" 
                placeholder="Riya Mehta" 
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                required
              />
            )}
            <Field 
              label="Work email" 
              type="email" 
              placeholder="you@company.in" 
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
            <Field 
              label="Password" 
              type="password" 
              placeholder="••••••••" 
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
            <button 
              type="submit" 
              disabled={loading}
              className="btn-brand inline-flex w-full items-center justify-center rounded-xl px-4 py-2.5 text-sm font-medium disabled:opacity-70 transition-all"
            >
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : (isLogin ? "Sign in" : "Create account")}
            </button>
          </form>

          <div className="relative my-6">
            <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-slate-200" /></div>
            <div className="relative flex justify-center text-[10px] uppercase tracking-widest"><span className="bg-white px-2 text-muted-foreground font-bold">Developer Bypass</span></div>
          </div>

          <button 
            type="button"
            onClick={handleTempLogin}
            className="w-full rounded-xl border border-indigo-100 bg-indigo-50/50 py-3 text-xs font-bold text-indigo-600 transition-all hover:bg-indigo-50 hover:border-indigo-200"
          >
            USE TEMP LOGIN
          </button>


          <div className="mt-5 text-center text-sm text-muted-foreground">
            {isLogin ? (<>New to Callisha? <Link to="/signup" className="font-medium text-foreground hover:underline">Create an account</Link></>) : (<>Already have an account? <Link to="/login" className="font-medium text-foreground hover:underline">Sign in</Link></>)}
          </div>
          <div className="mt-4 text-center text-xs text-muted-foreground">
            <Link to="/" className="hover:underline">← Back to website</Link>
          </div>
        </div>
      </div>
    </div>
  );
}

function Field({ label, type, ...props }: { label: string } & React.InputHTMLAttributes<HTMLInputElement>) {
  const [show, setShow] = useState(false);
  const isPassword = type === "password";

  return (
    <div>
      <label className="text-xs font-medium text-muted-foreground">{label}</label>
      <div className="relative mt-1">
        <input 
          {...props} 
          type={isPassword ? (show ? "text" : "password") : type}
          className="w-full rounded-xl border border-input bg-white/70 px-3.5 py-2.5 pr-10 text-sm outline-none focus:border-[color:var(--brand)] focus:ring-4 focus:ring-[color:color-mix(in_oklab,var(--brand)_15%,transparent)] transition-all" 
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

