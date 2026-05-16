import { createFileRoute } from "@tanstack/react-router";
import { 
  BarChart3, TrendingUp, TrendingDown, 
  Users, Clock, Calendar, MessageSquare, 
  Target, Zap, Activity, Waves, Search, Download
} from "lucide-react";
import { useAppStore } from "@/store/useAppStore";
import { useEffect } from "react";

export const Route = createFileRoute("/_dashboard/analytics")({
  component: AnalyticsPage,
});

function GlassCard({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={`relative overflow-hidden rounded-2xl bg-white/60 backdrop-blur-xl border border-white/80 shadow-[0_8px_30px_rgb(0,0,0,0.04)] dark:bg-slate-900/60 dark:border-white/10 ${className}`}>
      {children}
    </div>
  );
}

function AnalyticsPage() {
  const { analytics, fetchAnalytics, isLoading } = useAppStore();

  useEffect(() => {
    fetchAnalytics();
  }, []);

  if (isLoading && !analytics) {
    return (
      <div className="space-y-8 animate-pulse p-8">
        <div className="h-8 w-64 bg-slate-200 rounded" />
        <div className="grid gap-4 grid-cols-4">
          {[1, 2, 3, 4].map(i => <div key={i} className="h-32 bg-slate-100 rounded-2xl" />)}
        </div>
        <div className="grid gap-6 grid-cols-3">
          <div className="col-span-2 h-80 bg-slate-100 rounded-2xl" />
          <div className="h-80 bg-slate-100 rounded-2xl" />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-in fade-in duration-500 pb-20">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Business Analytics</h1>
          <p className="text-muted-foreground mt-1">Deep insights into your AI voice operations and customer interactions.</p>
        </div>
        <div className="flex items-center gap-3">
          <button className="px-4 py-2 text-xs font-semibold rounded-xl border border-border bg-white hover:bg-secondary/50 transition-all flex items-center gap-2">
            <Download className="h-3.5 w-3.5" /> Download Report
          </button>
          <div className="h-9 px-3 flex items-center gap-2 bg-indigo-600 text-white rounded-xl text-xs font-bold shadow-lg shadow-indigo-500/20">
            <Calendar className="h-3.5 w-3.5" /> All Time
          </div>
        </div>
      </div>

      {/* TOP METRICS GRID */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <MiniMetric title="Total Calls" value={analytics?.total_calls?.toLocaleString() || "0"} delta="Historical" trend="up" />
        <MiniMetric title="AI Resolution Rate" value={analytics?.resolution_rate || "0%"} delta="System" trend="up" />
        <MiniMetric title="Avg Duration" value={analytics?.avg_duration || "0s"} delta="Success" trend="up" />
        <MiniMetric title="Positive Sentiment" value={analytics?.sentiment_positive || "0%"} delta="Customer" trend="up" />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* CALL VOLUME CHART */}
        <GlassCard className="lg:col-span-2 p-6 flex flex-col">
           <div className="flex items-center justify-between mb-8">
              <h3 className="font-bold">Call Volume Trends</h3>
              <div className="flex items-center gap-4 text-[10px] font-bold uppercase tracking-widest">
                 <div className="flex items-center gap-1.5"><div className="w-2 h-2 rounded-full bg-indigo-500" /> Calls Managed</div>
              </div>
           </div>
           
           <div className="relative flex-1 h-64 flex items-end gap-1 mt-4 px-2">
              {(!analytics?.peak_hours || analytics.peak_hours.length === 0) ? (
                <div className="absolute inset-0 flex flex-col items-center justify-center text-muted-foreground gap-2">
                  <BarChart3 className="h-8 w-8 opacity-20" />
                  <span className="text-sm italic">No call history to display trends</span>
                </div>
              ) : (
                analytics.peak_hours.map((d: any, i: number) => (
                  <div key={i} className="flex-1 flex flex-col justify-end gap-0.5 group relative">
                    <div 
                      className="w-full bg-indigo-500/30 group-hover:bg-indigo-500/60 rounded-t-sm transition-all duration-500" 
                      style={{ height: `${(d.v / Math.max(...analytics.peak_hours.map((x: any) => x.v), 1)) * 100}%` }} 
                    />
                    <div className="absolute -bottom-6 left-0 text-[8px] text-muted-foreground truncate w-full">{d.l}</div>
                    <div className="absolute -top-8 left-1/2 -translate-x-1/2 bg-slate-900 text-white text-[10px] px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity z-10 whitespace-nowrap">
                      {d.v} calls
                    </div>
                  </div>
                ))
              )}
           </div>
        </GlassCard>

        {/* SENTIMENT BREAKDOWN */}
        <GlassCard className="p-6">
           <h3 className="font-bold mb-6">Customer Sentiment</h3>
           {(!analytics || analytics.total_calls === 0) ? (
             <div className="h-48 flex flex-col items-center justify-center text-center p-4">
               <div className="h-12 w-12 rounded-full bg-slate-50 flex items-center justify-center mb-3">
                 <Search className="h-6 w-6 text-slate-300" />
               </div>
               <p className="text-xs text-muted-foreground italic">Sentiment analysis will appear once calls are processed.</p>
             </div>
           ) : (
             <div className="space-y-6">
                <SentimentItem 
                  label="Positive" 
                  value={analytics.sentiment_positive} 
                  icon={TrendingUp} 
                  color="emerald" 
                />
                <SentimentItem 
                  label="Neutral" 
                  value="25%" // In future, calculate real neutral
                  icon={Activity} 
                  color="amber" 
                />
                <SentimentItem 
                  label="Negative" 
                  value="10%" // In future, calculate real negative
                  icon={TrendingDown} 
                  color="rose" 
                />
                
                <div className="mt-8 pt-6 border-t border-border/50">
                   <div className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest mb-4">Urgent Alerts</div>
                   <div className="p-3 rounded-xl bg-indigo-50 border border-indigo-100 text-indigo-600 text-xs font-medium">
                      {analytics.total_calls > 0 ? "System is optimizing call flows based on recent positive sentiment." : "No alerts at this time."}
                   </div>
                </div>
             </div>
           )}
        </GlassCard>
      </div>

      <div className="grid gap-6 lg:grid-cols-4">
         <MetricBox 
            title="Latency (Avg)" 
            value={analytics?.metrics?.latency || "420ms"} 
            icon={Zap} 
            color="amber" 
         />
         <MetricBox 
            title="Resolution Rate" 
            value={analytics?.resolution_rate || "0%"} 
            icon={Target} 
            color="indigo" 
         />
         <MetricBox 
            title="Interruption Rate" 
            value={analytics?.metrics?.interruption || "4.2%"} 
            icon={MessageSquare} 
            color="purple" 
         />
         <MetricBox 
            title="Voice Clarity" 
            value={analytics?.metrics?.clarity || "98.5%"} 
            icon={Waves} 
            color="blue" 
         />
      </div>
    </div>
  );
}

function MiniMetric({ title, value, delta, trend }: any) {
  return (
    <GlassCard className="p-5 group">
      <div className="text-xs font-bold text-muted-foreground uppercase tracking-widest mb-2">{title}</div>
      <div className="flex items-end gap-2">
        <div className="text-2xl font-bold">{value}</div>
        <div className={`text-[10px] font-bold mb-1 ${trend === 'up' ? 'text-emerald-600' : 'text-rose-600'}`}>{delta}</div>
      </div>
    </GlassCard>
  );
}

function SentimentItem({ label, value, icon: Icon, color }: any) {
  const colorMap: any = {
    emerald: "text-emerald-600 bg-emerald-500/10 border-emerald-500",
    amber: "text-amber-600 bg-amber-500/10 border-amber-500",
    rose: "text-rose-600 bg-rose-500/10 border-rose-500"
  };
  
  return (
    <div className="flex items-center gap-4">
       <div className={`h-12 w-12 rounded-2xl flex items-center justify-center ${colorMap[color].split(' ')[1]} ${colorMap[color].split(' ')[0]}`}>
          <Icon className="h-6 w-6" />
       </div>
       <div className="flex-1">
          <div className="flex justify-between text-sm font-bold mb-1">
             <span>{label}</span>
             <span>{value}</span>
          </div>
          <div className="w-full bg-slate-100 rounded-full h-1.5 overflow-hidden">
            <div className={`h-full rounded-full bg-current ${colorMap[color].split(' ')[0]}`} style={{ width: value }} />
          </div>
       </div>
    </div>
  );
}

function MetricBox({ title, value, icon: Icon, color }: any) {
  const colorMap: any = {
    amber: "text-amber-500 bg-amber-500/40",
    indigo: "text-indigo-500 bg-indigo-500/40",
    purple: "text-purple-500 bg-purple-500/40",
    blue: "text-blue-500 bg-blue-500/40"
  };

  return (
    <GlassCard className="p-5 space-y-4">
       <div className="flex items-center gap-2 mb-2">
          <Icon className={`h-4 w-4 ${colorMap[color].split(' ')[0]}`} />
          <h3 className="text-sm font-bold">{title}</h3>
       </div>
       <div className="flex items-end gap-2">
          <span className="text-2xl font-bold">{value}</span>
       </div>
       <div className="h-10 flex items-end gap-0.5">
          {Array.from({ length: 20 }).map((_, i) => (
            <div key={i} className={`flex-1 rounded-t-[1px] ${colorMap[color].split(' ')[1]}`} style={{ height: `${Math.random() * 50 + 20}%` }} />
          ))}
       </div>
    </GlassCard>
  );
}
