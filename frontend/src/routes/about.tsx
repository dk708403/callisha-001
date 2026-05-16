import { createFileRoute, Link } from "@tanstack/react-router";
import { Navbar } from "@/components/marketing/Navbar";
import { Footer } from "@/components/marketing/Footer";
import { 
  ArrowRight, Sparkles, Target, AlertCircle, 
  Lightbulb, BrainCircuit, ShieldCheck, Zap, 
  Users, Layers, Workflow, Upload, Play,
  Stethoscope, Scissors, Building2, GraduationCap, 
  Headphones, Database, CheckCircle2, Cpu, Lock,
  TrendingUp
} from "lucide-react";
import { useEffect, useState } from "react";

export const Route = createFileRoute("/about")({
  head: () => ({
    meta: [
      { title: "About — CALLISHA | AI Voice Communication" },
      { name: "description", content: "Building the future of AI voice communication. Why Callisha exists — intelligent voice agents designed for modern workflows." },
      { property: "og:title", content: "About CALLISHA" },
      { property: "og:description", content: "Making business communication instant and intelligent with human-centered AI." },
    ],
  }),
  component: AboutPage,
});

function GlassCard({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={`relative overflow-hidden rounded-3xl bg-white/60 backdrop-blur-xl border border-white/80 shadow-[0_8px_30px_rgb(0,0,0,0.04)] dark:bg-slate-900/60 dark:border-white/10 ${className}`}>
      {children}
    </div>
  );
}

function Waveform() {
  const [heights, setHeights] = useState<number[]>([]);
  
  useEffect(() => {
    setHeights(Array.from({ length: 40 }, () => 20 + Math.random() * 60));
  }, []);

  if (heights.length === 0) return <div className="h-20" />;

  return (
    <div className="flex items-center gap-1">
      {heights.map((h, i) => (
        <div 
          key={i} 
          className="w-1 bg-indigo-500 rounded-full animate-pulse" 
          style={{ 
            height: `${h}px`,
            animationDelay: `${i * 100}ms`
          }} 
        />
      ))}
    </div>
  );
}

function AboutPage() {
  return (
    <div className="bg-white min-h-screen selection:bg-indigo-100 selection:text-indigo-900">
      <Navbar />

      {/* 1. HERO SECTION */}
      <section className="relative pt-32 pb-24 px-6 overflow-hidden">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[1000px] h-[400px] bg-indigo-500/5 blur-[120px] rounded-full -z-10" />
        <div className="max-w-7xl mx-auto grid lg:grid-cols-2 gap-16 items-center">
          <div className="space-y-8 animate-in fade-in slide-in-from-left-4 duration-1000">
            <h1 className="text-5xl md:text-7xl font-bold tracking-tight text-slate-900 leading-[1.05]">
              Building the Future of <span className="text-indigo-600">AI Voice</span> Communication
            </h1>
            <p className="text-xl text-slate-600 max-w-xl leading-relaxed">
              CALLISHA helps businesses automate customer calls with intelligent AI voice agents designed for modern workflows.
            </p>
            <div className="flex flex-wrap items-center gap-4 pt-4">
              <Link to="/signup" className="px-8 py-4 bg-indigo-600 text-white rounded-2xl font-bold text-lg hover:bg-indigo-700 transition-all hover:scale-105 shadow-xl shadow-indigo-200 flex items-center gap-2">
                Start Free Trial <ArrowRight className="h-5 w-5" />
              </Link>
              <Link to="/contact" className="px-8 py-4 bg-white text-indigo-600 border border-indigo-100 rounded-2xl font-bold text-lg hover:bg-indigo-50 transition-all">
                Book a Demo
              </Link>
            </div>
          </div>

          <div className="relative animate-in fade-in slide-in-from-right-4 duration-1000 delay-200">
             <GlassCard className="p-4 border-indigo-100/50 shadow-2xl relative z-10">
                <div className="bg-slate-950 rounded-2xl aspect-[4/3] overflow-hidden relative">
                   {/* Mock UI elements */}
                   <div className="absolute top-4 left-4 right-4 flex items-center justify-between">
                      <div className="flex gap-1.5">
                         <div className="h-2 w-2 rounded-full bg-rose-500" />
                         <div className="h-2 w-2 rounded-full bg-amber-500" />
                         <div className="h-2 w-2 rounded-full bg-emerald-500" />
                      </div>
                      <div className="px-2 py-0.5 rounded bg-white/10 text-[8px] text-white/50 font-mono">dashboard.callisha.ai</div>
                   </div>
                   <div className="absolute inset-0 flex items-center justify-center">
                      <Waveform />
                   </div>
                   <div className="absolute bottom-4 left-4 p-4 rounded-xl bg-white/5 backdrop-blur-md border border-white/10 max-w-[200px]">
                      <div className="text-[10px] text-white/40 uppercase font-bold tracking-widest">Active Call</div>
                      <div className="text-white text-sm font-bold mt-1">+91 98xx-xx-12</div>
                      <div className="text-emerald-400 text-[10px] mt-1 font-bold">● AI Responding</div>
                   </div>
                </div>
             </GlassCard>
             {/* Floating elements */}
             <div className="absolute -top-8 -right-8 p-6 rounded-2xl bg-white shadow-xl border border-slate-100 animate-bounce-subtle z-20">
                <div className="text-xs font-bold text-slate-400 mb-1">Sentiment</div>
                <div className="text-2xl font-bold text-emerald-600">92% Positive</div>
             </div>
             <div className="absolute -bottom-8 -left-8 p-6 rounded-2xl bg-white shadow-xl border border-slate-100 animate-float z-20">
                <div className="text-xs font-bold text-slate-400 mb-1">Resolution</div>
                <div className="text-2xl font-bold text-indigo-600">AI Resolved</div>
             </div>
          </div>
        </div>
      </section>

      {/* 2. MISSION SECTION */}
      <section className="py-32 px-6">
         <div className="max-w-4xl mx-auto text-center space-y-8">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-50 border border-indigo-100 text-[10px] font-bold uppercase tracking-widest text-indigo-600">
               <Target className="h-3 w-3" /> Our Mission
            </div>
            <h2 className="text-3xl md:text-5xl font-bold tracking-tight text-slate-900 leading-tight">
               Make Business Communication Instant, Intelligent, and Always Available.
            </h2>
            <p className="text-lg md:text-xl text-slate-600 leading-relaxed">
               Businesses lose customers every day because calls go unanswered, staff gets overloaded, and repetitive workflows consume valuable time. CALLISHA exists to solve that with AI voice agents that handle conversations naturally and efficiently.
            </p>
         </div>
      </section>

      {/* 3. THE PROBLEM SECTION */}
      <section className="py-24 bg-slate-50 border-y border-slate-100 px-6">
         <div className="max-w-7xl mx-auto space-y-16">
            <div className="text-center space-y-4">
               <h2 className="text-3xl font-bold tracking-tight">Customer Communication Is Broken</h2>
               <p className="text-slate-500 max-w-xl mx-auto">Traditional phone handling can't scale with modern business demands.</p>
            </div>
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-8">
               {[
                 { title: "Missed Calls", desc: "Businesses lose leads when calls are unanswered.", icon: AlertCircle, color: "text-rose-500" },
                 { title: "Manual Workflows", desc: "Staff spends hours handling repetitive questions.", icon: Workflow, color: "text-amber-500" },
                 { title: "Limited Availability", desc: "Most businesses cannot provide 24/7 support.", icon: Zap, color: "text-indigo-500" },
                 { title: "Slow Response Times", desc: "Customers expect instant communication.", icon: Sparkles, color: "text-emerald-500" },
               ].map((card, i) => (
                 <GlassCard key={i} className="p-8 hover:scale-105 transition-all duration-500 cursor-default group">
                    <div className={`h-12 w-12 rounded-2xl bg-white shadow-sm flex items-center justify-center mb-6 group-hover:rotate-12 transition-transform ${card.color}`}>
                       <card.icon className="h-6 w-6" />
                    </div>
                    <h3 className="text-lg font-bold mb-3">{card.title}</h3>
                    <p className="text-sm text-slate-500 leading-relaxed">{card.desc}</p>
                 </GlassCard>
               ))}
            </div>
         </div>
      </section>

      {/* 4. WHY CALLISHA EXISTS */}
      <section className="py-32 px-6 overflow-hidden">
         <div className="max-w-7xl mx-auto grid lg:grid-cols-2 gap-20 items-center">
            <div className="space-y-8">
               <h2 className="text-4xl font-bold tracking-tight">Why We Built CALLISHA</h2>
               <div className="space-y-6 text-lg text-slate-600 leading-relaxed">
                  <p>
                     CALLISHA was created to help businesses automate customer conversations without replacing the human experience. We believe AI voice agents should feel natural, reliable, and accessible to every business.
                  </p>
                  <p>
                     Voice is the most natural interface, but it has been the hardest to automate. By combining high-fidelity neural voices with intelligent conversation engines, we've bridged that gap.
                  </p>
               </div>
               <div className="grid grid-cols-2 gap-8 pt-8 border-t border-slate-100">
                  <div>
                     <div className="text-3xl font-bold text-indigo-600 mb-1">2026</div>
                     <div className="text-xs font-bold uppercase tracking-widest text-slate-400">Founded</div>
                  </div>
                  <div>
                     <div className="text-3xl font-bold text-indigo-600 mb-1">300ms</div>
                     <div className="text-xs font-bold uppercase tracking-widest text-slate-400">Latency</div>
                  </div>
               </div>
            </div>
            <div className="relative">
               <div className="absolute inset-0 bg-indigo-500/10 blur-[100px] rounded-full" />
               <GlassCard className="p-10 relative space-y-12">
                  {[
                    { step: "2026 Q1", label: "Core Real-time Voice Engine built" },
                    { step: "2026 Q2", label: "Multi-dialect Hindi-English support" },
                    { step: "2026 Q3", label: "Enterprise Workflow automation live" },
                  ].map((milestone, i) => (
                    <div key={i} className="flex gap-6 items-start relative">
                       {i < 2 && <div className="absolute left-[15px] top-[40px] bottom-[-20px] w-0.5 bg-indigo-100" />}
                       <div className="h-8 w-8 rounded-full bg-indigo-600 flex items-center justify-center text-white text-[10px] font-bold shrink-0 z-10">
                          {i + 1}
                       </div>
                       <div>
                          <div className="text-xs font-bold text-indigo-600 mb-1">{milestone.step}</div>
                          <div className="text-base font-bold text-slate-800">{milestone.label}</div>
                       </div>
                    </div>
                  ))}
               </GlassCard>
            </div>
         </div>
      </section>

      {/* 5. THE FUTURE OF AI VOICE */}
      <section className="py-32 px-6 bg-slate-950 text-white relative overflow-hidden">
         <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-indigo-600/20 blur-[120px] rounded-full" />
         <div className="max-w-7xl mx-auto space-y-20 relative z-10">
            <div className="max-w-3xl space-y-6">
               <h2 className="text-4xl md:text-6xl font-bold tracking-tight leading-tight">
                  The Next Generation of <br /> <span className="text-indigo-400">Business Communication</span>
               </h2>
               <p className="text-xl text-slate-400 leading-relaxed">
                  We are building more than just an answering service. We are creating an intelligent AI workforce for every phone line.
               </p>
            </div>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
               {[
                 { t: "Human-like AI conversations", d: "Neural text-to-speech that captures emotion and nuance.", icon: Headphones },
                 { t: "Real-time voice intelligence", d: "Instant processing of complex intents and queries.", icon: BrainCircuit },
                 { t: "AI Appointment Booking", d: "Seamless integration with calendars for 24/7 scheduling.", icon: Workflow },
                 { t: "Smart Business Automation", d: "Triggering workflows across your entire tech stack.", icon: Zap },
                 { t: "Multilingual Support", d: "Fluent in Hindi, English, and local dialects.", icon: Lightbulb },
                 { t: "Intelligent Workflow Handling", d: "Routing and escalation based on deep understanding.", icon: Layers },
               ].map((block, i) => (
                 <div key={i} className="p-8 rounded-[2rem] bg-white/5 border border-white/10 hover:bg-white/10 transition-all group">
                    <div className="h-12 w-12 rounded-2xl bg-indigo-500/20 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                       <block.icon className="h-6 w-6 text-indigo-400" />
                    </div>
                    <h3 className="text-xl font-bold mb-3">{block.t}</h3>
                    <p className="text-sm text-slate-400 leading-relaxed">{block.d}</p>
                 </div>
               ))}
            </div>
         </div>
      </section>

      {/* 6. PLATFORM VALUES SECTION */}
      <section className="py-32 px-6 max-w-7xl mx-auto">
         <div className="space-y-16">
            <div className="text-center space-y-4">
               <h2 className="text-3xl font-bold tracking-tight">What CALLISHA Stands For</h2>
               <p className="text-slate-500">The core principles that drive our innovation.</p>
            </div>
            <div className="grid md:grid-cols-2 lg:grid-cols-5 gap-6">
               {[
                 { t: "Reliability", d: "AI systems businesses can trust.", icon: ShieldCheck },
                 { t: "Simplicity", d: "Complex AI made simple to use.", icon: Sparkles },
                 { t: "Scalability", d: "Built to grow with businesses.", icon: TrendingUp },
                 { t: "Human-Centered", d: "Automation that still feels personal.", icon: Users },
                 { t: "Speed", d: "Instant AI communication workflows.", icon: Zap },
               ].map((value, i) => (
                 <GlassCard key={i} className="p-8 text-center hover:border-indigo-100 transition-all hover:shadow-lg group">
                    <div className="h-12 w-12 mx-auto rounded-full bg-slate-50 flex items-center justify-center mb-6 group-hover:bg-indigo-50 transition-colors">
                       <value.icon className="h-5 w-5 text-indigo-600" />
                    </div>
                    <h4 className="text-base font-bold mb-2">{value.t}</h4>
                    <p className="text-xs text-slate-500 leading-relaxed">{value.d}</p>
                 </GlassCard>
               ))}
            </div>
         </div>
      </section>

      {/* 7. HOW CALLISHA WORKS */}
      <section className="py-32 px-6 bg-slate-50 border-y border-slate-100">
         <div className="max-w-7xl mx-auto space-y-20">
            <div className="text-center space-y-4">
               <h2 className="text-3xl font-bold tracking-tight">How CALLISHA Works</h2>
               <p className="text-slate-500">From setup to automation in three simple steps.</p>
            </div>
            <div className="grid md:grid-cols-3 gap-12 relative">
               <div className="absolute top-[40px] left-[15%] right-[15%] h-0.5 bg-gradient-to-r from-transparent via-indigo-200 to-transparent hidden md:block" />
               {[
                 { t: "Upload Business Knowledge", d: "Upload PDFs, FAQs, workflows, and business information.", icon: Upload },
                 { t: "Train AI Voice Agents", d: "CALLISHA creates intelligent AI agents tailored to your business.", icon: BrainCircuit },
                 { t: "Automate Customer Calls", d: "AI agents answer calls, handle inquiries, and book appointments.", icon: Play },
               ].map((step, i) => (
                 <div key={i} className="text-center space-y-6 relative z-10">
                    <div className="h-20 w-20 mx-auto rounded-[2rem] bg-white shadow-xl flex items-center justify-center text-indigo-600 border border-slate-100">
                       <step.icon className="h-8 w-8" />
                    </div>
                    <div>
                       <div className="text-xs font-bold text-indigo-600 uppercase tracking-widest mb-2">Step {i + 1}</div>
                       <h4 className="text-xl font-bold mb-3">{step.t}</h4>
                       <p className="text-sm text-slate-500 leading-relaxed max-w-[280px] mx-auto">{step.d}</p>
                    </div>
                 </div>
               ))}
            </div>
         </div>
      </section>

      {/* 8. INDUSTRIES SECTION */}
      <section className="py-32 px-6 max-w-7xl mx-auto">
         <div className="space-y-16">
            <div className="text-center space-y-4">
               <h2 className="text-3xl font-bold tracking-tight">Built for Modern Businesses</h2>
               <p className="text-slate-500">Tailored AI workflows for every sector.</p>
            </div>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
               {[
                 { t: "Clinics", d: "Managing patient bookings and FAQs.", icon: Stethoscope },
                 { t: "Salons", d: "Automated appointment scheduling.", icon: Scissors },
                 { t: "Real Estate", d: "Property inquiries and lead qualification.", icon: Building2 },
                 { t: "Education", d: "Admission inquiries and course info.", icon: GraduationCap },
                 { t: "Dental Practices", d: "Appointment reminders and follow-ups.", icon: Stethoscope },
                 { t: "Support Teams", d: "Level 1 support and inquiry routing.", icon: Headphones },
               ].map((industry, i) => (
                 <GlassCard key={i} className="p-8 group hover:border-indigo-100 transition-all">
                    <div className="flex items-center gap-4 mb-6">
                       <div className="h-10 w-10 rounded-xl bg-indigo-50 flex items-center justify-center text-indigo-600">
                          <industry.icon className="h-5 w-5" />
                       </div>
                       <h4 className="text-lg font-bold">{industry.t}</h4>
                    </div>
                    <p className="text-sm text-slate-500 leading-relaxed">{industry.d}</p>
                    <div className="mt-6 pt-6 border-t border-slate-100">
                       <div className="text-[10px] font-bold text-indigo-600 uppercase tracking-widest flex items-center gap-2">
                          <CheckCircle2 className="h-3 w-3" /> Live Automation
                       </div>
                    </div>
                 </GlassCard>
               ))}
            </div>
         </div>
      </section>

      {/* 9. TRUST & RELIABILITY SECTION */}
      <section className="py-32 px-6 bg-slate-50 border-t border-slate-100">
         <div className="max-w-7xl mx-auto space-y-20">
            <div className="text-center space-y-4">
               <h2 className="text-3xl font-bold tracking-tight">Enterprise-Grade AI Infrastructure</h2>
               <p className="text-slate-500">A foundation built on reliability and security.</p>
            </div>
            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
               {[
                 { t: "Secure Systems", d: "Encryption at rest and in transit.", icon: Lock },
                 { t: "Real-time API", d: "High-performance voice streaming.", icon: Cpu },
                 { t: "Scalable Cloud", d: "Handling millions of concurrent calls.", icon: Layers },
                 { t: "Global Uptime", d: "Redundant AI processing clusters.", icon: Zap },
               ].map((trust, i) => (
                 <div key={i} className="p-8 bg-white rounded-3xl border border-slate-200 shadow-sm space-y-4">
                    <div className="h-10 w-10 rounded-xl bg-slate-50 flex items-center justify-center text-slate-900">
                       <trust.icon className="h-5 w-5" />
                    </div>
                    <h5 className="text-sm font-bold">{trust.t}</h5>
                    <p className="text-xs text-slate-500 leading-relaxed">{trust.d}</p>
                 </div>
               ))}
            </div>
            <div className="flex flex-wrap items-center justify-center gap-4">
               {['AI Powered', 'Real-time Infra', 'Secure Systems', 'API Ready'].map((badge) => (
                 <span key={badge} className="px-4 py-2 rounded-full bg-white border border-slate-200 text-[10px] font-bold text-slate-400 uppercase tracking-widest shadow-sm">
                    {badge}
                 </span>
               ))}
            </div>
         </div>
      </section>

      {/* 10. FINAL CTA SECTION */}
      <section className="px-6 py-24">
         <div className="max-w-7xl mx-auto relative rounded-[3rem] overflow-hidden p-12 md:p-24 text-center group">
            <div className="absolute inset-0 bg-gradient-to-br from-indigo-600 via-indigo-700 to-purple-800 z-0" />
            <div className="absolute top-0 right-0 w-96 h-96 bg-white/10 blur-[100px] rounded-full z-0" />
            <div className="absolute bottom-0 left-0 w-96 h-96 bg-indigo-400/20 blur-[100px] rounded-full z-0" />
            
            <div className="max-w-3xl mx-auto space-y-8 relative z-10">
               <h2 className="text-3xl md:text-5xl font-bold tracking-tight text-white leading-tight">
                  Start Automating Customer <br className="hidden md:block" /> Calls with AI
               </h2>
               <p className="text-lg text-indigo-100/80">
                  Deploy intelligent AI voice agents in minutes. Build your digital workforce today.
               </p>
               <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
                  <Link to="/signup" className="w-full sm:w-auto px-10 py-5 bg-white text-indigo-600 rounded-2xl font-bold text-lg hover:bg-slate-50 transition-all hover:scale-105 shadow-2xl flex items-center justify-center gap-2">
                     Start Free Trial <ArrowRight className="h-5 w-5" />
                  </Link>
                  <Link to="/contact" className="w-full sm:w-auto px-10 py-5 bg-indigo-500/20 text-white border border-white/20 rounded-2xl font-bold text-lg hover:bg-white/10 transition-all">
                     Schedule Demo
                  </Link>
               </div>
            </div>
         </div>
      </section>

      <Footer />
    </div>
  );
}
