import { Link } from "@tanstack/react-router";
import { Logo } from "@/components/brand/Logo";
import { useEffect, useState } from "react";
import { ArrowRight } from "lucide-react";

const links = [
  { to: "/", label: "Home" },
  { to: "/pricing", label: "Pricing" },
  { to: "/about", label: "About" },
  { to: "/blog", label: "Blog" },
  { to: "/contact", label: "Contact" },
] as const;

export function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10);
    onScroll();
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${scrolled ? "py-3" : "py-5"}`}>
      <div className="mx-auto max-w-7xl px-6">
        <div className={`relative transition-all duration-300 ${scrolled ? "bg-white/70 backdrop-blur-xl shadow-[0_8px_32px_rgba(0,0,0,0.05)] border border-white/40" : "bg-transparent"} rounded-[2rem] px-6 py-3`}>
          <div className="grid grid-cols-2 lg:grid-cols-3 items-center">
            {/* LEFT: LOGO */}
            <div className="flex justify-start">
              <Logo />
            </div>

            {/* MIDDLE: NAV LINKS (Centered) */}
            <nav className="hidden lg:flex items-center justify-center gap-1">
              {links.map((l) => (
                <Link
                  key={l.to}
                  to={l.to}
                  activeOptions={{ exact: true }}
                  activeProps={{ className: "text-indigo-600 bg-indigo-50/50" }}
                  inactiveProps={{ className: "text-slate-500 hover:text-slate-900 hover:bg-slate-50" }}
                  className="rounded-xl px-4 py-2 text-sm font-bold transition-all duration-200"
                >
                  {l.label}
                </Link>
              ))}
            </nav>

            {/* RIGHT: CTAs */}
            <div className="flex items-center justify-end gap-3">
              <Link to="/login" className="hidden sm:inline-block text-sm font-bold text-slate-500 hover:text-slate-900 transition-colors px-4 py-2">
                Sign in
              </Link>
              <Link 
                to="/signup" 
                className="group relative inline-flex items-center gap-2 bg-slate-900 text-white rounded-xl px-5 py-2.5 text-sm font-bold hover:bg-slate-800 transition-all shadow-lg hover:shadow-slate-200 overflow-hidden"
              >
                <span className="relative z-10">Start Free Trial</span>
                <ArrowRight className="h-4 w-4 relative z-10 group-hover:translate-x-1 transition-transform" />
                <div className="absolute inset-0 bg-gradient-to-r from-indigo-600 to-purple-600 opacity-0 group-hover:opacity-100 transition-opacity" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}

