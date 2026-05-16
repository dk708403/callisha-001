import { Link } from "@tanstack/react-router";
import { Logo } from "@/components/brand/Logo";
import { 
  Twitter, Linkedin, Youtube, Mail, ArrowRight, 
  ShieldCheck, Globe, Zap, Cpu, Lock, CheckCircle2 
} from "lucide-react";

export function Footer() {
  return (
    <footer className="relative mt-24 border-t border-border/40 bg-white pt-24 overflow-hidden">
      {/* Background Decorative Element */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-4xl h-px bg-gradient-to-r from-transparent via-indigo-500/20 to-transparent" />
      <div className="absolute top-[-100px] left-1/2 -translate-x-1/2 w-[600px] h-[300px] bg-indigo-500/5 blur-[120px] rounded-full pointer-events-none" />

      {/* 1. TOP CTA SECTION */}
      <div className="mx-auto max-w-7xl px-6 mb-24">
        <div className="relative rounded-[2.5rem] p-12 md:p-20 overflow-hidden border border-indigo-100/50 shadow-[0_32px_64px_-16px_rgba(79,70,229,0.1)] bg-gradient-to-br from-white via-indigo-50/30 to-purple-50/30 text-center animate-in fade-in duration-1000">
          <div className="absolute inset-0 bg-grid-slate-100 [mask-image:linear-gradient(0deg,white,rgba(255,255,255,0.6))] -z-10" />
          <div className="absolute top-0 right-0 w-64 h-64 bg-purple-200/20 blur-3xl rounded-full" />
          <div className="absolute bottom-0 left-0 w-64 h-64 bg-indigo-200/20 blur-3xl rounded-full" />

          <h2 className="text-3xl md:text-5xl font-bold tracking-tight text-slate-900 mb-6">
            Start Automating Business <span className="text-indigo-600">Calls with AI</span>
          </h2>
          <p className="max-w-2xl mx-auto text-lg text-slate-600 mb-10 leading-relaxed">
            Deploy AI voice agents for bookings, support, follow-ups, and customer communication in minutes. Built for modern, high-growth Indian businesses.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link to="/signup" className="w-full sm:w-auto px-8 py-4 bg-indigo-600 text-white rounded-2xl font-bold text-lg hover:bg-indigo-700 transition-all hover:scale-105 shadow-xl shadow-indigo-200 flex items-center justify-center gap-2">
              Start Free Trial <ArrowRight className="h-5 w-5" />
            </Link>
            <Link to="/contact" className="w-full sm:w-auto px-8 py-4 bg-white text-indigo-600 border border-indigo-100 rounded-2xl font-bold text-lg hover:bg-indigo-50 transition-all flex items-center justify-center gap-2">
              Book a Demo
            </Link>
          </div>
        </div>
      </div>

      {/* 2. MAIN FOOTER CONTENT */}
      <div className="mx-auto max-w-7xl px-6 pb-12">
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-12 lg:gap-8">
          {/* Column 1 — Brand Section */}
          <div className="col-span-2 lg:col-span-1 space-y-6">
            <Logo />
            <p className="text-sm text-slate-500 leading-relaxed pr-4">
              AI Voice Agents built for Indian businesses. Automate calls, bookings, support, and customer communication with human-like AI.
            </p>
            <div className="space-y-3">
              <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest text-indigo-600/80">
                <CheckCircle2 className="h-3 w-3" /> AI Uptime: 99.99%
              </div>
              <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest text-emerald-600/80">
                <ShieldCheck className="h-3 w-3" /> Secure Infrastructure
              </div>
            </div>
          </div>

          {/* Column 2 — Product */}
          <div>
            <h4 className="text-sm font-bold text-slate-900 mb-6">Product</h4>
            <ul className="space-y-4">
              {['Features', 'AI Agents', 'Voice AI', 'Analytics', 'Integrations', 'Pricing'].map((link) => (
                <li key={link}>
                  <Link to="/" className="text-sm text-slate-500 hover:text-indigo-600 transition-colors">{link}</Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 3 — Resources */}
          <div>
            <h4 className="text-sm font-bold text-slate-900 mb-6">Resources</h4>
            <ul className="space-y-4">
              {['Blog', 'Documentation', 'API Docs', 'Help Center', 'Support', 'Status Page'].map((link) => (
                <li key={link}>
                  <Link to="/" className="text-sm text-slate-500 hover:text-indigo-600 transition-colors">{link}</Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 4 — Company */}
          <div>
            <h4 className="text-sm font-bold text-slate-900 mb-6">Company</h4>
            <ul className="space-y-4">
              {['About', 'Contact', 'Careers', 'Privacy Policy', 'Terms of Service'].map((link) => (
                <li key={link}>
                  <Link to="/" className="text-sm text-slate-500 hover:text-indigo-600 transition-colors">{link}</Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 5 — Social & Contact */}
          <div className="col-span-2 lg:col-span-1">
            <h4 className="text-sm font-bold text-slate-900 mb-6">Stay Connected</h4>
            <div className="flex items-center gap-4 mb-8">
              {[
                { icon: Twitter, color: "hover:text-blue-400" },
                { icon: Linkedin, color: "hover:text-blue-700" },
                { icon: Youtube, color: "hover:text-red-600" },
                { icon: Mail, color: "hover:text-indigo-600" },
              ].map((social, i) => (
                <a key={i} href="#" className={`p-2 rounded-xl border border-slate-100 text-slate-400 ${social.color} transition-all hover:border-slate-200 hover:bg-slate-50 group`}>
                   <social.icon className="h-5 w-5" />
                </a>
              ))}
            </div>
            <div className="space-y-3">
               <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-slate-50 border border-slate-100 text-[10px] font-bold text-slate-500 uppercase tracking-tight">
                  <Zap className="h-3 w-3 text-indigo-500" /> API Ready
               </div>
               <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-slate-50 border border-slate-100 text-[10px] font-bold text-slate-500 uppercase tracking-tight ml-2">
                  <Cpu className="h-3 w-3 text-emerald-500" /> CRM Sync
               </div>
            </div>
          </div>
        </div>

        {/* 3. BOTTOM BAR */}
        <div className="mt-20 pt-8 border-t border-slate-100 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="text-xs text-slate-400 font-medium">
            © {new Date().getFullYear()} CALLISHA. All rights reserved.
          </div>
          <div className="text-xs text-slate-400 font-medium px-4 py-2 bg-slate-50 rounded-full border border-slate-100/50">
             Built for modern <span className="text-indigo-600">AI-powered</span> businesses.
          </div>
          <div className="flex items-center gap-6">
             <Link to="/" className="text-xs text-slate-400 hover:text-slate-600 font-medium">Privacy</Link>
             <Link to="/" className="text-xs text-slate-400 hover:text-slate-600 font-medium">Terms</Link>
             <Link to="/" className="text-xs text-slate-400 hover:text-slate-600 font-medium flex items-center gap-1.5">
                <Lock className="h-3 w-3" /> Security
             </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}

