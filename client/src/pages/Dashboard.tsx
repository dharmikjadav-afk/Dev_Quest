import { Link } from "wouter";
import { motion } from "framer-motion";
import { Flame, Trophy, Zap, Target, ArrowRight, Sparkles, Medal, MapIcon, Activity } from "lucide-react";
import { useDashboard, useCurrentUser, useActivityHeatmap } from "@/lib/queries";
import { nextLevelInfo } from "@/lib/levels";
import { StatCard } from "@/components/StatCard";
import { ActivityHeatmap } from "@/components/ActivityHeatmap";

export default function Dashboard() {
  const { data: user } = useCurrentUser();
  const { data, isLoading } = useDashboard();
  const { data: activity } = useActivityHeatmap(user?.id);

  if (isLoading || !data || !user) {
    return <DashboardSkeleton />;
  }

  const lvl = nextLevelInfo(user.xp);
  const xpToNext = lvl.next ? lvl.next.minXp - user.xp : 0;
  const recommended = data.recommendedQuest;
  const recommendedRoadmap = recommended
    ? data.activeRoadmaps.find((r) => r.roadmap.id === recommended.roadmapId)?.roadmap
    : null;

  return (
    <div className="space-y-10 selection:bg-primary/30">
      {/* ELITE HERO SECTION */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative p-8 rounded-[2rem] border border-white/[0.05] bg-white/[0.02] overflow-hidden"
      >
        <div className="absolute top-0 right-0 w-[400px] h-[400px] bg-primary/5 blur-[120px] rounded-full -translate-y-1/2 translate-x-1/4" />
        
        <div className="relative z-10 flex flex-col md:flex-row md:items-end md:justify-between gap-8">
          <div className="flex-1">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-white/[0.08] bg-white/[0.03] text-[9px] font-bold uppercase tracking-[0.2em] text-primary/80 mb-6">
              <Sparkles className="h-3 w-3" />
              Your Status
            </div>
            <h1 className="text-4xl font-bold tracking-tight mb-3">
              Keep it up, <span className="text-white/40">{user.username}</span>.
            </h1>
            <p className="text-muted-foreground font-medium max-w-lg leading-relaxed">
              You're currently <span className="text-white font-bold">{xpToNext.toLocaleString()} XP</span> away from hitting <span className="text-primary">Level {lvl.next?.level ?? "Max"}</span>.
            </p>
          </div>

          <div className="flex gap-4">
            <StatusTile 
              icon={Flame} 
              value={user.streak.toString()} 
              label="Day Streak" 
              color="text-amber-500" 
              bg="bg-amber-500/5"
              border="border-amber-500/10"
            />
            <StatusTile 
              icon={Zap} 
              value={`L${user.level}`} 
              label={user.title} 
              color="text-primary" 
              bg="bg-primary/5"
              border="border-primary/10"
            />
          </div>
        </div>

        {/* PROGRESS BAR */}
        <div className="relative mt-12">
          <div className="flex justify-between items-end mb-3">
            <div className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Current Level Progress</div>
            <div className="text-[10px] font-bold uppercase tracking-widest text-primary">{Math.round(lvl.progress * 100)}%</div>
          </div>
          <div className="h-1.5 w-full bg-white/[0.03] rounded-full overflow-hidden border border-white/[0.05]">
            <motion.div 
              className="h-full bg-primary shadow-[0_0_20px_rgba(var(--primary-rgb),0.5)]"
              initial={{ width: 0 }}
              animate={{ width: `${lvl.progress * 100}%` }}
              transition={{ duration: 1.5, ease: "circOut" }}
            />
          </div>
        </div>
      </motion.div>

      {/* CORE STATS GRID */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
        <EliteStat icon={Target} label="Quests" value={`${data.questsCompleted}/${data.totalQuests}`} />
        <EliteStat icon={Zap} label="Total XP" value={user.xp.toLocaleString()} />
        <EliteStat icon={Medal} label="Badges" value={`${data.badgesEarned}/${data.totalBadges}`} />
        <EliteStat icon={Activity} label="Best Streak" value={user.longestStreak.toString()} />
      </div>

      {/* ACTIONABLE CONTENT GRID */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {recommended && recommendedRoadmap && (
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="lg:col-span-2 p-8 rounded-[2rem] border border-primary/20 bg-primary/[0.02] relative overflow-hidden group"
          >
            <div className="relative z-10 flex flex-col h-full">
              <div className="text-[9px] font-bold uppercase tracking-[0.3em] text-primary/60 mb-6">Recommended for you</div>
              <h2 className="text-2xl font-bold tracking-tight mb-3 group-hover:text-primary transition-colors">{recommended.title}</h2>
              <p className="text-muted-foreground text-sm font-medium leading-relaxed mb-10 max-w-xl">{recommended.shortDescription}</p>
              
              <div className="mt-auto flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <span className="text-[10px] font-bold uppercase tracking-widest text-primary/80 bg-primary/10 px-3 py-1.5 rounded-lg border border-primary/20">
                    {recommended.xpReward} XP
                  </span>
                  <span className="text-[10px] font-bold uppercase tracking-widest text-white/40">
                    {recommended.estimatedMinutes} MIN
                  </span>
                </div>
                <Link
                  href={`/roadmaps/${recommendedRoadmap.slug}/quest/${recommended.id}`}
                  className="inline-flex items-center gap-2 h-12 px-8 rounded-full bg-primary text-primary-foreground font-bold hover:scale-105 transition-all shadow-xl shadow-primary/20"
                >
                  Start quest
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          </motion.div>
        )}

        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          className="p-8 rounded-[2rem] border border-white/[0.05] bg-white/[0.01]"
        >
          <div className="flex items-center justify-between mb-8">
            <h3 className="text-sm font-bold uppercase tracking-widest flex items-center gap-2 text-white/90">
              <MapIcon className="h-4 w-4 text-primary" />
              Active
            </h3>
            <Link href="/roadmaps" className="text-[10px] font-bold uppercase tracking-widest text-primary/60 hover:text-primary transition-colors">
              All Paths
            </Link>
          </div>
          
          <div className="space-y-6">
            {(data.activeRoadmaps || []).slice(0, 3).map(({ roadmap, completedCount }) => {
              const total = roadmap.questIds.length;
              const pct = total === 0 ? 0 : (completedCount / total) * 100;
              return (
                <Link key={roadmap.id} href={`/roadmaps/${roadmap.slug}`} className="block group">
                  <div className="flex justify-between items-center mb-2.5">
                    <span className="text-sm font-bold text-white/80 group-hover:text-primary transition-colors">{roadmap.title}</span>
                    <span className="text-[10px] font-bold text-white/40">{completedCount}/{total}</span>
                  </div>
                  <div className="h-1 bg-white/[0.05] rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-primary transition-all duration-1000"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </Link>
              );
            })}
          </div>
        </motion.div>
      </div>

      {/* HEATMAP SECTION */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="p-8 rounded-[2rem] border border-white/[0.05] bg-white/[0.01]"
      >
        <div className="flex items-center justify-between mb-8">
          <h3 className="text-sm font-bold uppercase tracking-widest flex items-center gap-2 text-white/90">
            <Activity className="h-4 w-4 text-primary" />
            Activity
          </h3>
          <div className="text-[10px] font-bold uppercase tracking-widest text-white/40">
            {activity?.reduce((s, d) => s + (d.count || 0), 0).toLocaleString() ?? "0"} XP earned this year
          </div>
        </div>
        {activity && <ActivityHeatmap days={activity} />}
      </motion.div>
    </div>
  );
}

function StatusTile({ icon: Icon, value, label, color, bg, border }: any) {
  return (
    <div className={`flex flex-col items-center px-6 py-4 rounded-2xl border ${border} ${bg} min-w-[100px]`}>
      <Icon className={`h-5 w-5 ${color} mb-2`} />
      <div className={`text-2xl font-bold tracking-tight text-white mb-1`}>{value}</div>
      <div className="text-[9px] font-bold uppercase tracking-[0.2em] text-white/40">{label}</div>
    </div>
  );
}

function EliteStat({ icon: Icon, label, value }: any) {
  return (
    <div className="p-6 rounded-2xl border border-white/[0.05] bg-white/[0.01] hover:bg-white/[0.03] transition-colors">
      <div className="flex items-center gap-3 mb-4">
        <div className="w-8 h-8 rounded-lg bg-primary/10 border border-primary/20 flex items-center justify-center">
          <Icon className="h-4 w-4 text-primary" />
        </div>
        <div className="text-[10px] font-bold uppercase tracking-widest text-white/40">{label}</div>
      </div>
      <div className="text-2xl font-bold tracking-tight text-white">{value}</div>
    </div>
  );
}

function DashboardSkeleton() {
  return (
    <div className="space-y-10 animate-pulse">
      <div className="h-64 rounded-[2rem] bg-white/[0.02] border border-white/[0.05]" />
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="h-32 rounded-2xl bg-white/[0.02] border border-white/[0.05]" />
        ))}
      </div>
      <div className="h-64 rounded-[2rem] bg-white/[0.02] border border-white/[0.05]" />
    </div>
  );
}
