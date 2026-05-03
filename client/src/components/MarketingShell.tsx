import { Link, useLocation } from "wouter";
import { Terminal, Menu, X } from "lucide-react";
import { useState, type ReactNode } from "react";
import { cn } from "@/lib/utils";

const NAV = [
  { href: "/features", label: "Features" },
  { href: "/explore", label: "Roadmaps" },
  { href: "/how-it-works", label: "How it works" },
];

export function MarketingShell({ children }: { children: ReactNode }) {
  const [location] = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <div className="min-h-screen bg-background overflow-x-hidden flex flex-col selection:bg-primary/30">
      {/* PROFESSIONAL NAV */}
      <header className="sticky top-0 z-50 border-b border-white/[0.03] bg-background/50 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-14 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-3 group" data-testid="link-home-brand">
            <div className="w-7 h-7 rounded bg-primary/10 border border-primary/20 flex items-center justify-center transition-all group-hover:border-primary/40">
              <Terminal className="h-4 w-4 text-primary transition-transform group-hover:scale-105" />
            </div>
            <div className="text-base font-bold tracking-tight text-white/90">
              Dev<span className="text-primary">Quest</span>
            </div>
          </Link>

          <nav className="hidden md:flex items-center gap-2">
            {NAV.map((n) => {
              const active = location === n.href;
              return (
                <Link
                  key={n.href}
                  href={n.href}
                  className={cn(
                    "px-4 h-8 inline-flex items-center rounded-full text-xs font-bold tracking-wide uppercase transition-all duration-200",
                    active
                      ? "text-primary bg-primary/5"
                      : "text-muted-foreground hover:text-foreground hover:bg-white/[0.02]",
                  )}
                >
                  {n.label}
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-4">
            <Link
              href="/login"
              className="text-xs font-bold uppercase tracking-wide text-muted-foreground hover:text-foreground transition-colors h-8 inline-flex items-center"
            >
              Log in
            </Link>
            <Link
              href="/register"
              className="text-xs font-bold uppercase tracking-widest px-6 h-9 inline-flex items-center rounded-full bg-primary text-primary-foreground hover:opacity-90 transition-all shadow-xl shadow-primary/10"
            >
              Begin Quest
            </Link>
            <button
              className="md:hidden p-2 text-muted-foreground hover:text-foreground"
              onClick={() => setMenuOpen((o) => !o)}
            >
              {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* MOBILE OVERLAY */}
        {menuOpen && (
          <div className="md:hidden border-t border-white/[0.05] bg-background/98 backdrop-blur-2xl animate-in fade-in duration-200">
            <nav className="p-4 flex flex-col gap-1">
              {NAV.map((n) => (
                <Link
                  key={n.href}
                  href={n.href}
                  onClick={() => setMenuOpen(false)}
                  className="px-4 py-3 rounded-xl text-sm font-bold uppercase tracking-widest text-muted-foreground hover:text-foreground hover:bg-white/[0.03]"
                >
                  {n.label}
                </Link>
              ))}
              <Link
                href="/login"
                onClick={() => setMenuOpen(false)}
                className="px-4 py-3 rounded-xl text-sm font-bold uppercase tracking-widest text-muted-foreground"
              >
                Log in
              </Link>
            </nav>
          </div>
        )}
      </header>

      <main className="flex-1">{children}</main>

      <footer className="border-t border-white/[0.03] py-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-12 items-center">
          <div className="flex items-center gap-2 opacity-30 grayscale hover:opacity-50 transition-opacity">
            <Terminal className="h-4 w-4" />
            <span className="text-sm font-bold tracking-tight">DevQuest</span>
          </div>
          <div className="flex justify-center gap-10 text-[10px] font-bold uppercase tracking-[0.2em] text-muted-foreground">
            <Link href="/features" className="hover:text-primary transition-colors">Features</Link>
            <Link href="/explore" className="hover:text-primary transition-colors">Roadmaps</Link>
            <Link href="/how-it-works" className="hover:text-primary transition-colors">Process</Link>
          </div>
          <div className="text-[10px] text-muted-foreground/40 font-mono text-center md:text-right uppercase tracking-widest">
            © 2026 Architect Systems.
          </div>
        </div>
      </footer>
    </div>
  );
}
