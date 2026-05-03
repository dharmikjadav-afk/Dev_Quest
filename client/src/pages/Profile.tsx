import { motion } from "framer-motion";
import { Trophy, Flame, Zap, Target, Calendar, Award, MapIcon, Activity } from "lucide-react";
import { useCurrentUser, useBadges, useActivityHeatmap, useRoadmaps } from "@/lib/queries";
import { nextLevelInfo } from "@/lib/levels";
import { Avatar } from "@/components/AppShell";
import { ActivityHeatmap } from "@/components/ActivityHeatmap";
import { BadgeCard } from "@/components/BadgeCard";

export default function Profile() {
  const { data: user } = useCurrentUser();
  const { data: badges } = useBadges();
  const { data: roadmaps } = useRoadmaps();
  const { data: activity } = useActivityHeatmap(user?.id);

  if (!user || !badges) return <ProfileSkeleton />;

  const lvl = nextLevelInfo(user.xp);
  const joined = new Date(user.joinedAt);
  const totalXpThisYear = activity?.reduce((s, d) => s + d.xpEarned, 0) ?? 0;
  const earnedBadges = badges.filter((b) => user.earnedBadgeIds.includes(b.id));

  return (
    <div className="space-y-12 selection:bg-primary/30 pb-20">
      {/* IDENTITY HEADER */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative p-10 rounded-[3rem] border border-white/[0.05] bg-white/[0.02] overflow-hidden"
      >
        <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-primary/5 blur-[120px] rounded-full -translate-y-1/2 translate-x-1/4 pointer-events-none" />
        
        <div className="relative z-10 flex flex-col md:flex-row md:items-center gap-10">
          <div className="relative">
            <div className="w-32 h-32 rounded-[2rem] border-2 border-primary/20 p-1 bg-white/[0.03]">
              <div className="w-full h-full rounded-[1.8rem] overflow-hidden border border-white/[0.05]">
                <Avatar username={user.username} className="w-full h-full object-cover" />
              </div>
            </div>
            <div className="absolute -bottom-3 -right-3 w-12 h-12 rounded-2xl bg-primary text-primary-foreground flex items-center justify-center font-bold text-lg shadow-xl shadow-primary/20 border border-white/20">
              {user.level}
            </div>
          </div>

          <div className="flex-1">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-primary/20 bg-primary/5 text-[9px] font-bold uppercase tracking-[0.2em] text-primary mb-4">
              <Award className="h-3 w-3" />
              {user.title}
            </div>
            <h1 className="text-4xl sm:text-5xl font-bold tracking-tighter text-white mb-3">
              {user.username}
            </h1>
            <div className="flex flex-wrap items-center gap-6 text-[10px] font-bold uppercase tracking-widest text-white/40">
              <span className="flex items-center gap-2">
                <Calendar className="h-3.5 w-3.5" />
                Joined {joined.toLocaleDateString("en-US", { month: "long", year: "numeric" })}
              </span>
              <span className="flex items-center gap-2 text-amber-500">
                <Flame className="h-3.5 w-3.5" />
                {user.streak} Day Streak
              </span>
            </div>
          </div>
        </div>

        <div className="relative mt-12">
          <div className="flex justify-between items-end mb-3 text-[10px] font-bold uppercase tracking-widest">
            <span className="text-white/40">Progress to Level {lvl.next?.level ?? "Max"}</span>
            <span className="text-primary">{user.xp.toLocaleString()} / {lvl.next?.minXp.toLocaleString() ?? "—"} XP</span>
          </div>
          <div className="h-1.5 w-full bg-white/[0.03] rounded-full overflow-hidden border border-white/[0.05]">
            <motion.div 
              className="h-full bg-primary"
              initial={{ width: 0 }}
              animate={{ width: `${lvl.progress * 100}%` }}
              transition={{ duration: 1.2, ease: "circOut" }}
            />
          </div>
        </div>
      </motion.div>

      {/* CORE STATS */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
        <ProfileStat icon={Zap} label="Total XP" value={user.xp.toLocaleString()} />
        <ProfileStat icon={Target} label="Completed" value={user.completedQuestIds.length.toString()} />
        <ProfileStat icon={Award} label="Badges" value={earnedBadges.length.toString()} />
        <ProfileStat icon={Trophy} label="Best Streak" value={user.longestStreak.toString()} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* ROADMAP PROGRESS */}
        <div className="lg:col-span-2 p-8 rounded-[2rem] border border-white/[0.05] bg-white/[0.01]">
          <h3 className="text-sm font-bold uppercase tracking-widest flex items-center gap-3 text-white/90 mb-8">
            <MapIcon className="h-4 w-4 text-primary" />
            Curriculum Progress
          </h3>
          <div className="space-y-8">
            {roadmaps?.map((rm) => {
              const total = rm.questIds.length;
              const done = rm.questIds.filter((id) => user.completedQuestIds.includes(id)).length;
              const pct = total === 0 ? 0 : (done / total) * 100;
              if (done === 0) return null;

              return (
                <div key={rm.id} className="group">
                  <div className="flex justify-between items-end mb-3">
                    <div>
                      <div className="text-sm font-bold text-white group-hover:text-primary transition-colors">{rm.title}</div>
                      <div className="text-[10px] font-bold text-white/20 uppercase tracking-widest mt-1">{done} of {total} missions completed</div>
                    </div>
                    <div className="text-[10px] font-bold uppercase tracking-widest text-primary">{Math.round(pct)}%</div>
                  </div>
                  <div className="h-1 bg-white/[0.03] rounded-full overflow-hidden">
                    <motion.div 
                      className="h-full bg-primary"
                      initial={{ width: 0 }}
                      animate={{ width: `${pct}%` }}
                      transition={{ duration: 1 }}
                    />
                  </div>
                </div>
              );
            }).filter(Boolean)}
          </div>
        </div>

        {/* ACTIVITY HEATMAP */}
        <div className="p-8 rounded-[2rem] border border-white/[0.05] bg-white/[0.01]">
          <h3 className="text-sm font-bold uppercase tracking-widest flex items-center gap-3 text-white/90 mb-8">
            <Activity className="h-4 w-4 text-primary" />
            Active Days
          </h3>
          <div className="mb-6 text-[10px] font-bold uppercase tracking-widest text-white/40">
            {totalXpThisYear.toLocaleString()} XP earned this year
          </div>
          {activity && <ActivityHeatmap days={activity} />}
        </div>
      </div>

      {/* BADGES COLLECTION */}
      <div className="p-10 rounded-[3rem] border border-white/[0.05] bg-white/[0.01]">
        <div className="flex items-center justify-between mb-10">
          <h3 className="text-sm font-bold uppercase tracking-widest flex items-center gap-3 text-white/90">
            <Award className="h-4 w-4 text-primary" />
            Badge Collection
          </h3>
          <div className="text-[10px] font-bold uppercase tracking-widest text-white/40">{earnedBadges.length} / {badges.length} Unlocked</div>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
          {badges.map((b, i) => (
            <BadgeCard key={b.id} badge={b} earned={user.earnedBadgeIds.includes(b.id)} delay={i * 0.05} />
          ))}
        </div>
      </div>
    </div>
  );
}

function ProfileStat({ icon: Icon, label, value }: any) {
  return (
    <div className="p-8 rounded-[2rem] border border-white/[0.05] bg-white/[0.01] hover:bg-white/[0.03] transition-all group">
      <div className="w-10 h-10 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
        <Icon className="h-5 w-5 text-primary" />
      </div>
      <div className="text-3xl font-bold tracking-tight text-white mb-1">{value}</div>
      <div className="text-[10px] font-bold uppercase tracking-widest text-white/40">{label}</div>
    </div>
  );
}

function ProfileSkeleton() {
  return (
    <div className="space-y-12 animate-pulse">
      <div className="h-64 rounded-[3rem] bg-white/[0.02] border border-white/[0.05]" />
      <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
        {[1, 2, 3, 4].map(i => (
          <div key={i} className="h-40 rounded-[2rem] bg-white/[0.02] border border-white/[0.05]" />
        ))}
      </div>
      <div className="h-96 rounded-[2rem] bg-white/[0.02] border border-white/[0.05]" />
    </div>
  );
}
