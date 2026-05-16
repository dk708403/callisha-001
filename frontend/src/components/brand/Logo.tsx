import { Link } from "@tanstack/react-router";
import { APP_CONTENT } from "@/config/content";

export function Logo({ className = "" }: { className?: string }) {
  return (
    <Link to="/" className={`group flex items-center gap-2 ${className}`}>
      <span className="relative grid h-8 w-8 place-items-center rounded-lg" style={{ background: "var(--gradient-brand)" }}>
        <span className="absolute inset-0 rounded-lg animate-pulse-ring" />
        <svg viewBox="0 0 24 24" className="h-4 w-4 text-white" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M22 16.92V21a1 1 0 0 1-1.11 1A19.86 19.86 0 0 1 2 4.11 1 1 0 0 1 3 3h4.09a1 1 0 0 1 1 .75c.2.96.5 1.9.9 2.78a1 1 0 0 1-.23 1.09L7.21 9.17a16 16 0 0 0 7.62 7.62l1.55-1.55a1 1 0 0 1 1.09-.23c.88.4 1.82.7 2.78.9a1 1 0 0 1 .75 1Z" />
        </svg>
      </span>
      <span className="text-[17px] font-semibold tracking-tight">{APP_CONTENT.branding.name}</span>
    </Link>
  );
}
