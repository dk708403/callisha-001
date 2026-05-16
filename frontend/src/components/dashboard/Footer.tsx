import { HelpCircle, ShieldCheck, Zap, Globe, Cpu } from "lucide-react";

export function DashboardFooter() {
  return (
    <footer className="w-full border-t border-border/50 bg-white/40 backdrop-blur-md px-6 py-8 mt-auto">
      <div className="max-w-[1600px] mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 mb-8">
          {/* Status Section */}
          <div className="space-y-4">
            <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Platform Status</div>
            <div className="space-y-3">
              <StatusItem label="API Systems" status="Operational" />
              <StatusItem label="AI Voice Engine" status="Stable" />
              <StatusItem label="Database Sync" status="Active" />
            </div>
          </div>

          {/* Resources */}
          <div className="space-y-4">
            <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Resources</div>
            <nav className="flex flex-col gap-2">
              <FooterLink href="#">Documentation</FooterLink>
              <FooterLink href="#">API Reference</FooterLink>
              <FooterLink href="#">System Architecture</FooterLink>
              <FooterLink href="#">SDK Downloads</FooterLink>
            </nav>
          </div>

          {/* Support */}
          <div className="space-y-4">
            <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Support</div>
            <nav className="flex flex-col gap-2">
              <FooterLink href="#">Help Center</FooterLink>
              <FooterLink href="#">Contact Engineering</FooterLink>
              <FooterLink href="#">Report a Vulnerability</FooterLink>
              <FooterLink href="#">Service Status</FooterLink>
            </nav>
          </div>

          {/* Trust & Region */}
          <div className="space-y-4">
             <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Infrastructure</div>
             <div className="flex flex-wrap gap-2">
                <Badge icon={Globe} label="Region: Mumbai" />
                <Badge icon={ShieldCheck} label="SSL Encrypted" />
                <Badge icon={Cpu} label="GPU Optimized" />
                <Badge icon={Zap} label="Low Latency" />
             </div>
          </div>
        </div>

        <div className="pt-8 border-t border-border/30 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse shadow-[0_0_8px_rgba(16,185,129,0.5)]" />
            <span className="text-[11px] font-bold text-slate-600 uppercase tracking-tight">All Systems Operational</span>
          </div>
          
          <div className="text-[10px] font-medium text-slate-400">
            © 2026 CALLISHA AI — Enterprise Voice Infrastructure
          </div>

          <div className="flex items-center gap-6">
            <FooterLink href="#" className="text-[10px] uppercase tracking-widest font-bold">Privacy Policy</FooterLink>
            <FooterLink href="#" className="text-[10px] uppercase tracking-widest font-bold">Terms of Service</FooterLink>
            <FooterLink href="#" className="text-[10px] uppercase tracking-widest font-bold">Security Policy</FooterLink>
          </div>
        </div>
      </div>
    </footer>
  );
}

function StatusItem({ label, status }: { label: string; status: string }) {
  return (
    <div className="flex items-center justify-between group">
      <span className="text-[11px] text-slate-500 font-medium">{label}</span>
      <div className="flex items-center gap-1.5">
        <div className="h-1 w-1 rounded-full bg-emerald-500 group-hover:scale-125 transition-transform" />
        <span className="text-[10px] font-bold text-emerald-600 uppercase tracking-tighter">{status}</span>
      </div>
    </div>
  );
}

function FooterLink({ href, children, className = "" }: { href: string; children: React.ReactNode; className?: string }) {
  return (
    <a 
      href={href} 
      className={`text-[11px] font-medium text-slate-500 hover:text-indigo-600 transition-all hover:translate-x-0.5 inline-block ${className}`}
    >
      {children}
    </a>
  );
}

function Badge({ icon: Icon, label }: { icon: any; label: string }) {
  return (
    <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white border border-border/50 text-[9px] font-bold text-slate-500 uppercase tracking-tight shadow-sm hover:border-indigo-100 hover:text-indigo-600 transition-all cursor-default">
      <Icon className="h-3 w-3" />
      {label}
    </div>
  );
}
