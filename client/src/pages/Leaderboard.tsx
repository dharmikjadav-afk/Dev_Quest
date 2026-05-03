import { motion } from "framer-motion";
import { Crown, Flame, Trophy, Zap, Medal, Award, User } from "lucide-react";
import { useLeaderboard, useCurrentUser } from "@/lib/queries";
import { Avatar } from "@/components/AppShell";
import { cn } from "@/lib/utils";

export default function Leaderboard() {
  const { data: rows, isLoading } = useLeaderboard();
  const { data: user } = useCurrentUser();

  if (isLoading || !rows) {
    return <LeaderboardSkeleton />;
  }

  const top3 = rows.slice(0, 3);
  const rest = rows.slice(3);

  return (
    <div className="space-y-12 selection:bg-primary/30 pb-20">
      {/* HEADER */}
      <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-8">
        <div className="flex-1">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-white/[0.08] bg-white/[0.03] text-[9px] font-bold uppercase tracking-[0.2em] text-primary/80 mb-6">
            <Trophy className="h-3 w-3" />
            Hall of Fame
          </div>
          <h1 className="text-4xl font-bold tracking-tight mb-3">Leaderboard</h1>
          <p className="text-muted-foreground font-medium max-w-lg leading-relaxed">
            The top 1% of developers on DevQuest. Your rank is calculated based on total XP earned across all missions.
          </p>
        </div>
      </div>

      {/* PODIUM SECTION */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-end pt-10">
        <PodiumCard rank={2} row={top3[1]} delay={0.2} />
        <PodiumCard rank={1} row={top3[0]} delay={0.1} isCenter />
        <PodiumCard rank={3} row={top3[2]} delay={0.3} />
      </div>

      {/* RANKINGS TABLE */}
      <div className="rounded-[2rem] border border-white/[0.05] bg-white/[0.01] overflow-hidden">
        <div className="px-8 py-4 border-b border-white/[0.05] bg-white/[0.02] grid grid-cols-12 text-[10px] font-bold uppercase tracking-[0.2em] text-white/40">
          <div className="col-span-1">Rank</div>
          <div className="col-span-5 sm:col-span-4 ml-4">Developer</div>
          <div className="col-span-3 sm:col-span-3 text-right sm:text-left">Standing</div>
          <div className="col-span-3 sm:col-span-3 text-right">Activity</div>
          <div className="hidden sm:block sm:col-span-1 text-right pr-2">Streak</div>
        </div>
        
        <div className="divide-y divide-white/[0.05]">
          {rest.map((row, i) => {
            const isMe = row.user.username === user?.username;
            return (
              <motion.div
                key={row.user.id}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.4, delay: i * 0.05 }}
                className={cn(
                  "px-8 py-5 grid grid-cols-12 items-center group hover:bg-white/[0.02] transition-colors",
                  isMe && "bg-primary/[0.03]"
                )}
              >
                <div className="col-span-1 text-sm font-bold text-white/20 group-hover:text-white/40 transition-colors">#{row.rank}</div>
                <div className="col-span-5 sm:col-span-4 flex items-center gap-4 ml-4">
                  <div className="w-10 h-10 rounded-full border border-white/[0.05] overflow-hidden flex-shrink-0">
                    <Avatar username={row.user.username} className="w-full h-full object-cover" />
                  </div>
                  <div className="min-w-0">
                    <div className={cn("text-sm font-bold text-white/90 truncate", isMe && "text-primary")}>
                      {row.user.username} {isMe && <span className="text-[10px] font-bold tracking-widest opacity-50 ml-2">(YOU)</span>}
                    </div>
                    <div className="text-[10px] font-bold uppercase tracking-widest text-white/20 truncate">
                      {row.user.title}
                    </div>
                  </div>
                </div>
                <div className="col-span-3 sm:col-span-3 text-right sm:text-left">
                  <div className="inline-flex items-center gap-2 text-sm font-bold text-white/60">
                    <Zap className="h-3.5 w-3.5 text-primary" />
                    L{row.user.level}
                  </div>
                </div>
                <div className="col-span-3 sm:col-span-3 text-right">
                  <div className="inline-flex items-center gap-2 text-sm font-bold text-white/90">
                    {row.user.xp.toLocaleString()}
                    <span className="text-[10px] font-bold text-white/20 uppercase tracking-widest">XP</span>
                  </div>
                </div>
                <div className="hidden sm:flex sm:col-span-1 justify-end pr-2">
                  <div className="inline-flex items-center gap-1.5 text-sm font-bold text-amber-500">
                    <Flame className="h-3.5 w-3.5" />
                    {row.user.streak}
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function PodiumCard({ row, rank, isCenter, delay }: any) {
  if (!row) return <div />;
  
  const Icons = [null, Crown, Medal, Award];
  const Icon = Icons[rank]!;
  const colors = [
    null,
    "text-amber-400 border-amber-400/20 bg-amber-400/5 shadow-amber-400/10",
    "text-slate-300 border-slate-300/20 bg-slate-300/5 shadow-slate-300/10",
    "text-orange-400 border-orange-400/20 bg-orange-400/5 shadow-orange-400/10"
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, delay }}
      className={cn(
        "relative p-8 rounded-[2.5rem] border border-white/[0.05] bg-white/[0.02] flex flex-col items-center group",
        isCenter ? "h-80 md:-translate-y-4 border-amber-400/20 shadow-2xl" : "h-64"
      )}
    >
      {isCenter && <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-full bg-amber-400/[0.02] blur-[80px] pointer-events-none" />}
      
      <div className="relative mb-6">
        <div className="w-20 h-20 rounded-full border-2 border-white/[0.05] overflow-hidden group-hover:border-primary/40 transition-colors">
          <Avatar username={row.user.username} className="w-full h-full object-cover" />
        </div>
        <div className={cn("absolute -top-3 -right-3 w-10 h-10 rounded-full border-2 flex items-center justify-center", colors[rank])}>
          <Icon className="h-5 w-5" />
        </div>
      </div>

      <div className="text-center z-10">
        <h3 className="text-lg font-bold text-white mb-1">{row.user.username}</h3>
        <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-white/40 mb-6">{row.user.title}</p>
        
        <div className="flex flex-col items-center gap-1">
          <div className="text-3xl font-bold tracking-tighter text-white">L{row.user.level}</div>
          <div className="text-[10px] font-bold uppercase tracking-widest text-primary">{row.user.xp.toLocaleString()} XP</div>
        </div>
      </div>
      
      <div className="mt-auto pt-4 text-[9px] font-bold uppercase tracking-[0.3em] text-white/20">Rank {rank}</div>
    </motion.div>
  );
}

function LeaderboardSkeleton() {
  return (
    <div className="space-y-12 animate-pulse">
      <div className="h-40 rounded-[2rem] bg-white/[0.02] border border-white/[0.05]" />
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-end pt-10">
        {[1, 2, 3].map(i => (
          <div key={i} className="h-64 rounded-[2.5rem] bg-white/[0.02] border border-white/[0.05]" />
        ))}
      </div>
      <div className="h-96 rounded-[2rem] bg-white/[0.02] border border-white/[0.05]" />
    </div>
  );
}
