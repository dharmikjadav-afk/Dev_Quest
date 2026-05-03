import { type ReactNode, useState, useRef, useEffect } from "react";
import { Link, useLocation } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import {
  LayoutDashboard,
  Map,
  Trophy,
  User as UserIcon,
  Sparkles,
  Settings,
  Menu,
  X,
  LogOut,
  Bell,
  Flame,
  Search,
  Terminal,
  ShieldCheck,
  Loader2,
} from "lucide-react";
import { useCurrentUser, useSearch } from "@/lib/queries";
import { nextLevelInfo } from "@/lib/levels";
import { cn } from "@/lib/utils";

const navItems = [
  { href: "/dashboard", label: "Dashboard", Icon: LayoutDashboard },
  { href: "/roadmaps", label: "Roadmaps", Icon: Map },
  { href: "/generate", label: "Generate", Icon: Sparkles },
  { href: "/leaderboard", label: "Leaderboard", Icon: Trophy },
  { href: "/profile", label: "Profile", Icon: UserIcon },
  { href: "/settings", label: "Settings", Icon: Settings },
];

export function AppShell({ children }: { children: ReactNode }) {
  const [, setLocation] = useLocation();
  const location = useLocation()[0];
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [showResults, setShowResults] = useState(false);
  const { data: user } = useCurrentUser();
  const { data: results, isLoading: searchLoading } = useSearch(searchQuery);
  const lvl = user ? nextLevelInfo(user.xp) : null;
  const searchRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
        setShowResults(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleResultClick = (href: string) => {
    setLocation(href);
    setSearchQuery("");
    setShowResults(false);
  };

  return (
    <div className="relative min-h-screen w-full bg-[#030711]">
      {/* PROFESSIONAL SIDEBAR */}
      <aside className="fixed left-0 top-0 hidden h-screen w-[240px] flex-col border-r border-white/[0.03] bg-background/50 backdrop-blur-2xl lg:flex z-30">
        <div className="h-14 px-6 flex items-center border-b border-white/[0.03]">
          <BrandHeader inline />
        </div>
        
        <nav className="flex-1 px-4 py-6 space-y-1.5">
          {[
            ...navItems,
            ...(user?.isAdmin ? [{ href: "/admin", label: "Admin", Icon: ShieldCheck }] : []),
          ].map(({ href, label, Icon }) => {
            const active = location === href || (href !== "/dashboard" && location.startsWith(href));
            return (
              <Link
                key={href}
                href={href}
                className={cn(
                  "group flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-[10px] font-bold uppercase tracking-widest transition-all",
                  active
                    ? "bg-primary/10 text-primary shadow-2xl shadow-primary/20"
                    : "text-muted-foreground hover:text-foreground hover:bg-white/[0.02]",
                )}
              >
                <Icon className={cn("h-4 w-4 transition-transform group-hover:scale-110", active && "text-primary")} />
                <span>{label}</span>
              </Link>
            );
          })}
        </nav>

        {user && lvl && (
          <div className="m-4 p-4 rounded-2xl border border-white/[0.03] bg-white/[0.01] space-y-4">
            <div className="flex items-center gap-3">
              <Avatar username={user.username} />
              <div className="min-w-0 flex-1">
                <div className="text-[10px] font-bold text-white/90 truncate uppercase tracking-wider">{user.username}</div>
                <div className="text-[9px] uppercase tracking-[0.2em] text-primary/80 font-mono font-bold mt-0.5">{user.title}</div>
              </div>
            </div>
            <div className="space-y-2">
              <div className="flex items-center justify-between text-[9px] font-bold uppercase tracking-[0.2em]">
                <span className="text-muted-foreground">LVL {lvl.current.level}</span>
                <span className="text-primary">{user.xp.toLocaleString()} XP</span>
              </div>
              <div className="h-1 bg-white/[0.05] rounded-full overflow-hidden">
                <motion.div
                  className="h-full bg-primary"
                  initial={{ width: 0 }}
                  animate={{ width: `${lvl.progress * 100}%` }}
                  transition={{ duration: 1, ease: "circOut" }}
                />
              </div>
            </div>
          </div>
        )}
      </aside>

      {/* Mobile sidebar */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-background/80 backdrop-blur-sm z-40 lg:hidden"
              onClick={() => setMobileOpen(false)}
            />
            <motion.aside
              initial={{ x: -300 }}
              animate={{ x: 0 }}
              exit={{ x: -300 }}
              transition={{ type: "spring", stiffness: 280, damping: 30 }}
              className="fixed left-0 top-0 h-screen w-[260px] flex flex-col border-r border-sidebar-border bg-sidebar z-50 lg:hidden"
            >
              <div className="flex items-center justify-between p-4 border-b border-sidebar-border">
                <BrandHeader inline />
                <button
                  className="p-1.5 rounded-md hover:bg-sidebar-accent"
                  onClick={() => setMobileOpen(false)}
                  data-testid="button-close-mobile-nav"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
                {[
                  ...navItems,
                  ...(user?.isAdmin ? [{ href: "/admin", label: "Admin", Icon: ShieldCheck }] : []),
                ].map(({ href, label, Icon }) => {
                  const active = location === href || (href !== "/dashboard" && location.startsWith(href));
                  return (
                    <Link
                      key={href}
                      href={href}
                      onClick={() => setMobileOpen(false)}
                      className={cn(
                        "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors",
                        active
                          ? "bg-primary/10 text-primary"
                          : "text-sidebar-foreground hover:bg-sidebar-accent",
                      )}
                    >
                      <Icon className="h-4 w-4" />
                      <span>{label}</span>
                    </Link>
                  );
                })}
              </nav>
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* TOP HEADER */}
      <header className="sticky top-0 z-20 border-b border-white/[0.03] bg-background/50 backdrop-blur-xl lg:pl-[240px]">
        <div className="flex items-center gap-4 px-6 h-14">
          <button
            className="p-2 rounded-lg bg-white/[0.03] border border-white/[0.05] lg:hidden"
            onClick={() => setMobileOpen(true)}
            aria-label="Open menu"
          >
            <Menu className="h-4 w-4" />
          </button>

          <div className="hidden md:flex items-center gap-2 flex-1 max-w-sm relative" ref={searchRef}>
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
            <input
              type="search"
              placeholder="QUICK SEARCH..."
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setShowResults(true);
              }}
              onFocus={() => setShowResults(true)}
              className="w-full h-9 pl-10 pr-4 bg-white/[0.02] border border-white/[0.05] rounded-lg text-[10px] font-bold uppercase tracking-widest focus:outline-none focus:border-primary/30 transition-colors"
            />

            {/* SEARCH RESULTS DROPDOWN */}
            <AnimatePresence>
              {showResults && searchQuery.length >= 2 && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 10 }}
                  className="absolute top-full left-0 right-0 mt-2 p-2 rounded-2xl bg-[#0b0f1a] border border-white/[0.05] shadow-2xl z-50 overflow-hidden"
                >
                  {searchLoading ? (
                    <div className="p-4 flex items-center justify-center">
                      <Loader2 className="h-4 w-4 animate-spin text-primary" />
                    </div>
                  ) : (
                    <div className="max-h-[400px] overflow-y-auto custom-scrollbar">
                      {results?.roadmaps?.length > 0 && (
                        <div className="mb-2">
                          <div className="px-3 py-1.5 text-[9px] font-bold text-white/20 uppercase tracking-[0.2em]">Technologies</div>
                          {results.roadmaps.map((r: any) => (
                            <button
                              key={r.id}
                              onClick={() => handleResultClick(`/roadmaps/${r.slug}`)}
                              className="w-full flex items-center gap-3 px-3 py-2 rounded-xl hover:bg-white/[0.03] text-left transition-colors group"
                            >
                              <div className="w-8 h-8 rounded-lg bg-primary/10 border border-primary/20 flex items-center justify-center flex-shrink-0 group-hover:bg-primary/20">
                                <Map className="h-4 w-4 text-primary" />
                              </div>
                              <div className="min-w-0">
                                <div className="text-xs font-bold text-white/80 group-hover:text-primary">{r.title}</div>
                                <div className="text-[10px] text-white/20 uppercase tracking-widest truncate">{r.category}</div>
                              </div>
                            </button>
                          ))}
                        </div>
                      )}

                      {results?.quests?.length > 0 && (
                        <div>
                          <div className="px-3 py-1.5 text-[9px] font-bold text-white/20 uppercase tracking-[0.2em]">Missions</div>
                          {results.quests.map((q: any) => (
                            <button
                              key={q.id}
                              onClick={() => handleResultClick(`/roadmaps/${q.roadmaps?.slug}/quest/${q.id}`)}
                              className="w-full flex items-center gap-3 px-3 py-2 rounded-xl hover:bg-white/[0.03] text-left transition-colors group"
                            >
                              <div className="w-8 h-8 rounded-lg bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center flex-shrink-0 group-hover:bg-cyan-500/20">
                                <Terminal className="h-4 w-4 text-cyan-400" />
                              </div>
                              <div className="min-w-0">
                                <div className="text-xs font-bold text-white/80 group-hover:text-cyan-400">{q.title}</div>
                                <div className="text-[10px] text-white/20 uppercase tracking-widest truncate">{q.short_description}</div>
                              </div>
                            </button>
                          ))}
                        </div>
                      )}

                      {(!results?.roadmaps?.length && !results?.quests?.length) && (
                        <div className="p-8 text-center">
                          <p className="text-xs text-white/40 font-medium">No results found for "{searchQuery}"</p>
                        </div>
                      )}
                    </div>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <div className="flex-1" />

          {user && (
            <div className="flex items-center gap-4">
              <div className="hidden sm:flex items-center gap-2 px-3 h-8 rounded-lg bg-amber-500/5 border border-amber-500/20 text-amber-500/80">
                <Flame className="h-3.5 w-3.5" />
                <span className="text-[10px] font-bold tracking-[0.2em]">{user.streak}D STREAK</span>
              </div>
              <div className="h-4 w-px bg-white/[0.05]" />
              <div className="flex items-center gap-1">
                <button className="p-2 text-muted-foreground hover:text-white transition-colors">
                  <Bell className="h-4 w-4" />
                </button>
                <Link href="/" className="p-2 text-muted-foreground hover:text-destructive transition-colors">
                  <LogOut className="h-4 w-4" />
                </Link>
              </div>
            </div>
          )}
        </div>
      </header>

      {/* Main */}
      {/* Main Content */}
      <main className="lg:pl-[240px] relative z-10">
        <div className="px-6 py-10 max-w-7xl mx-auto">{children}</div>
      </main>
    </div>
  );
}

function BrandHeader({ inline = false }: { inline?: boolean }) {
  return (
    <div className={cn("flex items-center gap-2.5", !inline && "h-16 px-5 border-b border-sidebar-border")}>
      <div className="relative">
        <div className="absolute inset-0 bg-primary/30 blur-xl rounded-full" />
        <div className="relative w-9 h-9 rounded-lg bg-gradient-to-br from-primary/30 to-cyan-500/10 border border-primary/40 flex items-center justify-center">
          <Terminal className="h-5 w-5 text-primary" />
        </div>
      </div>
      <div>
        <div className="text-base font-bold tracking-tight text-foreground leading-none">
          Dev<span className="text-primary text-glow">Quest</span>
        </div>
        <div className="text-[10px] font-mono uppercase tracking-[0.18em] text-muted-foreground mt-1">
          Level Up.Code.
        </div>
      </div>
    </div>
  );
}

export function Avatar({ username }: { username: string }) {
  const initials = username
    .split(/[._-]/)
    .map((s) => s[0]?.toUpperCase())
    .filter(Boolean)
    .slice(0, 2)
    .join("");
  return (
    <div className="relative">
      <div className="absolute inset-0 bg-primary/30 blur-md rounded-full" />
      <div className="relative w-9 h-9 rounded-full bg-gradient-to-br from-primary/40 to-violet-500/30 border border-primary/40 flex items-center justify-center text-xs font-bold text-foreground font-mono">
        {initials}
      </div>
    </div>
  );
}
