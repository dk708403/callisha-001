import React, { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Navbar } from "@/components/marketing/Navbar";
import { Footer } from "@/components/marketing/Footer";
import { 
  Check, X, Sparkles, Zap, ShieldCheck, 
  ArrowRight, Phone, MessageSquare, Clock, 
  BarChart3, Users, ChevronDown, CheckCircle2,
  TrendingUp, Calendar, ZapOff, Cpu, Laptop, HelpCircle,
  Headphones
} from "lucide-react";
import { PLANS } from "@/config/plans";
import { APP_CONTENT } from "@/config/content";


export const Route = createFileRoute("/pricing")({
  head: () => ({
    meta: [
      { title: "Pricing — CALLISHA | AI Voice Infrastructure" },
      { name: "description", content: "Simple, scalable AI voice automation for modern businesses. Premium plans for clinics, sales teams and enterprises." },
      { property: "og:title", content: "CALLISHA Pricing" },
      { property: "og:description", content: "Pricing built for high-growth Indian businesses." },
    ],
  }),
  component: PricingPage,
});

function GlassCard({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={`relative overflow-hidden rounded-3xl bg-white/60 backdrop-blur-xl border border-white/80 shadow-[0_8px_30px_rgb(0,0,0,0.04)] dark:bg-slate-900/60 dark:border-white/10 ${className}`}>
      {children}
    </div>
  );
}

function PricingPage() {
  const [isYearly, setIsYearly] = useState(true);

  return (
    <div className="bg-white min-h-screen">
      <Navbar />
      
      {/* 1. HERO SECTION */}
      <section className="relative pt-24 pb-16 px-6 overflow-hidden">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[1000px] h-[400px] bg-indigo-500/5 blur-[120px] rounded-full -z-10" />
        <div className="max-w-4xl mx-auto text-center space-y-6">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-50 border border-indigo-100 text-[10px] font-bold uppercase tracking-widest text-indigo-600 animate-fade-in">
             <Sparkles className="h-3 w-3" /> Simple, scalable AI voice automation
          </div>
          <h1 className="text-4xl md:text-6xl font-bold tracking-tight text-slate-900 leading-[1.1]">
            Pricing Built for <span className="text-indigo-600">Modern Businesses</span>
          </h1>
          <p className="text-lg md:text-xl text-slate-600 max-w-2xl mx-auto">
            Launch AI voice agents for bookings, support, follow-ups, and customer communication in minutes.
          </p>

          <div className="pt-8 flex items-center justify-center gap-4">
             <span className={`text-sm font-bold ${!isYearly ? 'text-slate-900' : 'text-slate-400'}`}>Monthly</span>
             <button 
               onClick={() => setIsYearly(!isYearly)}
               className="relative w-14 h-7 rounded-full bg-slate-200 p-1 transition-colors hover:bg-slate-300"
             >
                <div className={`h-5 w-5 rounded-full bg-indigo-600 transition-all shadow-md ${isYearly ? 'translate-x-7' : 'translate-x-0'}`} />
             </button>
             <span className={`text-sm font-bold flex items-center gap-2 ${isYearly ? 'text-slate-900' : 'text-slate-400'}`}>
                Yearly
                <span className="px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-600 text-[10px] font-bold border border-emerald-500/20">Save 20%</span>
             </span>
          </div>
        </div>
      </section>

      {/* 2. PRICING CARDS */}
      <section className="px-6 pb-24">
        <div className="max-w-7xl mx-auto grid md:grid-cols-3 gap-8 items-stretch">
          {PLANS.map((plan) => (
            <GlassCard 
              key={plan.id}
              className={`p-8 flex flex-col hover:border-indigo-100 transition-all hover:shadow-2xl ${plan.popular ? 'border-indigo-600/20 shadow-[0_20px_50px_rgba(79,70,229,0.15)] ring-2 ring-indigo-600/10 scale-105 z-10 relative' : ''}`}
            >
              {plan.popular && <div className="absolute top-4 right-8 px-3 py-1 rounded-full bg-gradient-to-r from-indigo-600 to-purple-600 text-white text-[10px] font-bold uppercase tracking-wider">Most Popular</div>}
              <div className={`space-y-4 mb-8 ${plan.popular ? 'pt-4' : ''}`}>
                <h3 className="text-xl font-bold">{plan.name}</h3>
                <p className={`text-sm ${plan.popular ? 'text-indigo-600/70' : 'text-slate-500'} font-medium`}>{plan.description}</p>
                <div className="flex items-baseline gap-1">
                  <span className="text-4xl font-bold">
                    {typeof plan.priceMonthly === 'number' ? `₹${(isYearly ? plan.priceYearly : plan.priceMonthly).toLocaleString()}` : plan.priceMonthly}
                  </span>
                  {typeof plan.priceMonthly === 'number' && <span className="text-sm text-slate-400 font-bold">/month</span>}
                </div>
                <div className={`px-3 py-1 ${plan.popular ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-200' : 'bg-indigo-50/50 border border-indigo-100 text-indigo-600'} rounded-lg text-[11px] font-bold inline-block`}>
                  Includes {typeof plan.minutesIncluded === 'number' ? plan.minutesIncluded.toLocaleString() : plan.minutesIncluded} AI minutes
                </div>
              </div>
              <p className="text-sm text-slate-600 mb-8 leading-relaxed">
                {plan.tagline}
              </p>
              <div className="space-y-4 mb-10 flex-1">
                {plan.features.map((f, i) => (
                  <PricingFeature key={i} label={f} bold={plan.popular && i === 0} />
                ))}
              </div>
              <Link 
                to={plan.ctaLink} 
                className={`w-full py-4 rounded-2xl font-bold text-center transition-all ${
                  plan.popular 
                  ? 'bg-indigo-600 text-white shadow-xl shadow-indigo-200 hover:bg-indigo-700' 
                  : plan.id === 'business' ? 'bg-slate-900 text-white hover:bg-slate-800' : 'border border-indigo-100 text-indigo-600 hover:bg-indigo-50'
                }`}
              >
                {plan.ctaText}
              </Link>
            </GlassCard>
          ))}
        </div>
      </section>

      {/* 3. USAGE & OVERAGE */}
      <section className="max-w-7xl mx-auto px-6 pb-24">
        <div className="grid lg:grid-cols-2 gap-12">
           <GlassCard className="p-10 flex flex-col md:flex-row items-center gap-8 bg-indigo-50/30">
              <div className="flex-1 space-y-4">
                 <h3 className="text-2xl font-bold">How AI Minutes Work</h3>
                 <p className="text-slate-600 text-sm leading-relaxed">
                    1,000 AI minutes typically supports <span className="font-bold text-indigo-600">300–400 customer conversations</span> depending on your average call duration.
                 </p>
                 <div className="flex items-center gap-4 pt-4">
                    <div className="flex items-center gap-2">
                       <div className="h-2 w-2 rounded-full bg-indigo-600 animate-pulse" />
                       <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">AI Minute Tracking</span>
                    </div>
                 </div>
              </div>
              <div className="w-full md:w-48 h-32 rounded-2xl bg-white flex items-center justify-center p-4 shadow-sm">
                 <div className="flex items-center gap-1.5 h-full">
                    {[4,8,12,6,10,16,12,8,20,14,10,12,8,6,10,14,24,16,12,10,8,6].map((h, i) => (
                      <div key={i} className="flex-1 bg-indigo-100 rounded-full" style={{ height: `${h}px` }} />
                    ))}
                 </div>
              </div>
           </GlassCard>

           <GlassCard className="p-10 space-y-6">
              <h3 className="text-2xl font-bold">Flexible Usage Scaling</h3>
              <p className="text-slate-600 text-sm leading-relaxed">
                 If your business exceeds included AI minutes, additional usage is billed automatically at the end of your billing cycle.
              </p>
              <div className="grid grid-cols-3 gap-4">
                 {PLANS.map((plan, i) => (
                   <div key={i} className="p-4 rounded-xl bg-white border border-slate-100 text-center space-y-1 shadow-sm">
                      <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{plan.name}</div>
                      <div className="text-sm font-bold text-slate-900">{plan.overageRate}</div>
                   </div>
                 ))}
              </div>
           </GlassCard>
        </div>
      </section>

      {/* 4. ROI BENEFITS SECTION */}
      <section className="bg-slate-50 py-24 px-6 border-y border-slate-100">
         <div className="max-w-7xl mx-auto space-y-16">
            <div className="text-center space-y-4">
               <h2 className="text-3xl font-bold tracking-tight">Why Businesses Choose CALLISHA</h2>
               <p className="text-slate-500 max-w-xl mx-auto text-sm">Our AI voice infrastructure isn't just about answering calls—it's about operational efficiency.</p>
            </div>
            <div className="grid md:grid-cols-3 lg:grid-cols-6 gap-6">
               {[
                 { title: "Bookings 24/7", icon: Calendar, color: "text-blue-600" },
                 { title: "Zero Missed Calls", icon: ZapOff, color: "text-amber-600" },
                 { title: "Instant Support", icon: Headphones, color: "text-emerald-600" },
                 { title: "Lead Qualify", icon: CheckCircle2, color: "text-indigo-600" },
                 { title: "CRM Sync", icon: Cpu, color: "text-purple-600" },
                 { title: "Reduce Workload", icon: Laptop, color: "text-rose-600" },
               ].map((benefit, i) => (
                 <div key={i} className="bg-white p-6 rounded-2xl border border-slate-200 text-center space-y-3 hover:shadow-xl transition-all group">
                    <div className={`h-10 w-10 mx-auto rounded-xl bg-slate-50 flex items-center justify-center ${benefit.color} group-hover:scale-110 transition-transform`}>
                       <benefit.icon className="h-5 w-5" />
                    </div>
                    <div className="text-xs font-bold leading-tight">{benefit.title}</div>
                 </div>
               ))}
            </div>
            <div className="grid md:grid-cols-4 gap-8 pt-8 border-t border-slate-200">
               <StatCard value="80%" label="Automated Call Handling" />
               <StatCard value="24/7" label="Receptionist Availability" />
               <StatCard value="<300ms" label="Voice Latency" />
               <StatCard value="3x" label="Booking Conversion" />
            </div>
         </div>
      </section>

      {/* 5. COMPARISON TABLE */}
      <section className="py-24 px-6 max-w-7xl mx-auto">
         <h2 className="text-3xl font-bold mb-12 text-center">Feature Comparison</h2>
         <div className="overflow-x-auto rounded-3xl border border-slate-200">
            <table className="w-full text-left border-collapse">
               <thead>
                  <tr className="bg-slate-50">
                     <th className="p-6 text-sm font-bold text-slate-400 uppercase tracking-widest border-b border-slate-200">Feature</th>
                     <th className="p-6 text-sm font-bold text-slate-900 border-b border-slate-200">Starter</th>
                     <th className="p-6 text-sm font-bold text-indigo-600 border-b border-indigo-100 bg-indigo-50/30">Pro</th>
                     <th className="p-6 text-sm font-bold text-slate-900 border-b border-slate-200">Business</th>
                  </tr>
               </thead>
               <tbody className="divide-y divide-slate-100">
                  <ComparisonHeader label="AI Features" />
                  <ComparisonRow label="AI Agents" values={["1", "5", "Unlimited"]} />
                  <ComparisonRow label="Voice Support" values={["Hindi + English", "All Dialects", "Custom Voices"]} />
                  <ComparisonRow label="AI Call Handling" values={[true, true, true]} />
                  <ComparisonRow label="AI Summaries" values={[true, true, true]} />
                  <ComparisonRow label="Sentiment Analysis" values={[false, true, true]} />
                  
                  <ComparisonHeader label="Integrations" />
                  <ComparisonRow label="Google Sheets" values={[true, true, true]} />
                  <ComparisonRow label="CRM Integrations" values={["Basic", "Advanced", "Custom"]} />
                  <ComparisonRow label="Webhooks" values={[false, true, true]} />
                  <ComparisonRow label="API Access" values={[false, true, true]} />

                  <ComparisonHeader label="Support" />
                  <ComparisonRow label="Support Channel" values={["Email", "Priority", "Dedicated"]} />
                  <ComparisonRow label="Account Manager" values={[false, false, true]} />
                  <ComparisonRow label="Uptime SLA" values={[false, false, "99.9%"]} />
               </tbody>
            </table>
         </div>
      </section>

      {/* 6. FAQ SECTION */}
      <section className="py-24 px-6 bg-slate-50 border-t border-slate-100">
         <div className="max-w-3xl mx-auto space-y-12">
            <div className="text-center space-y-4">
               <h2 className="text-3xl font-bold tracking-tight">Questions, Answered</h2>
               <p className="text-slate-500 text-sm">Everything you need to know about our AI voice infrastructure.</p>
            </div>
            <div className="space-y-4">
                {APP_CONTENT.faqs.map((faq, i) => (
                  <details key={i} className="group p-6 bg-white rounded-2xl border border-slate-200 [&_summary::-webkit-details-marker]:hidden">
                     <summary className="flex cursor-pointer items-center justify-between font-bold text-slate-900 group-hover:text-indigo-600 transition-colors">
                        <span className="text-sm">{faq.q}</span>
                        <span className="ml-4 flex h-6 w-6 items-center justify-center rounded-full bg-slate-100 transition group-open:rotate-180 group-open:bg-indigo-600 group-open:text-white">
                           <ChevronDown className="h-4 w-4" />
                        </span>
                     </summary>
                     <p className="mt-4 text-sm text-slate-500 leading-relaxed">
                        {faq.a}
                     </p>
                  </details>
                ))}
            </div>
         </div>
      </section>

      {/* 7. FINAL CTA SECTION */}
      <section className="px-6 py-24">
         <div className="max-w-7xl mx-auto relative rounded-[3rem] overflow-hidden p-12 md:p-24 text-center">
            <div className="absolute inset-0 bg-gradient-to-br from-indigo-600 via-indigo-700 to-purple-800 z-0" />
            <div className="absolute top-0 right-0 w-96 h-96 bg-white/10 blur-[100px] rounded-full z-0" />
            <div className="absolute bottom-0 left-0 w-96 h-96 bg-indigo-400/20 blur-[100px] rounded-full z-0" />
            
            <div className="max-w-3xl mx-auto space-y-8 animate-in fade-in duration-1000 relative z-10">
               <h2 className="text-3xl md:text-5xl font-bold tracking-tight text-white leading-tight">
                  Start Automating Customer <br className="hidden md:block" /> Calls with AI
               </h2>
               <p className="text-lg text-indigo-100/80">
                  Deploy AI voice agents for bookings, support, and customer communication in minutes. No credit card required to start.
               </p>
               <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
                  <Link to="/signup" className="w-full sm:w-auto px-10 py-5 bg-white text-indigo-600 rounded-2xl font-bold text-lg hover:bg-slate-50 transition-all hover:scale-105 shadow-2xl flex items-center justify-center gap-2">
                     Start Free Trial <ArrowRight className="h-5 w-5" />
                  </Link>
                  <Link to="/contact" className="w-full sm:w-auto px-10 py-5 bg-indigo-500/20 text-white border border-white/20 rounded-2xl font-bold text-lg hover:bg-white/10 transition-all flex items-center justify-center gap-2">
                     Book a Demo
                  </Link>
               </div>
            </div>
         </div>
      </section>

      <Footer />
    </div>
  );
}

function PricingFeature({ label, bold = false }: { label: string; bold?: boolean }) {
  return (
    <div className="flex items-center gap-3">
       <div className="h-5 w-5 rounded-full bg-indigo-50 flex items-center justify-center shrink-0">
          <Check className="h-3 w-3 text-indigo-600" />
       </div>
       <span className={`text-sm ${bold ? 'font-bold text-slate-900' : 'text-slate-500'}`}>{label}</span>
    </div>
  );
}

function StatCard({ value, label }: { value: string; label: string }) {
  return (
    <div className="text-center space-y-2">
       <div className="text-3xl font-bold text-indigo-600">{value}</div>
       <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest leading-tight">{label}</div>
    </div>
  );
}

function ComparisonHeader({ label }: { label: string }) {
   return (
      <tr className="bg-slate-50/50">
         <td colSpan={4} className="p-4 px-6 text-[10px] font-bold text-indigo-600 uppercase tracking-widest bg-slate-50/80">{label}</td>
      </tr>
   );
}

function ComparisonRow({ label, values }: { label: string; values: any[] }) {
   return (
      <tr className="hover:bg-slate-50 transition-colors group">
         <td className="p-6 text-sm font-medium text-slate-700">{label}</td>
         {values.map((v, i) => (
            <td key={i} className={`p-6 text-sm text-slate-600 ${i === 1 ? 'bg-indigo-50/10' : ''}`}>
               {typeof v === 'boolean' ? (
                  v ? <CheckCircle2 className="h-5 w-5 text-emerald-500" /> : <X className="h-5 w-5 text-slate-300" />
               ) : (
                  <span className={i === 1 ? 'font-bold text-indigo-600' : 'font-medium'}>{v}</span>
               )}
            </td>
         ))}
      </tr>
   );
}

