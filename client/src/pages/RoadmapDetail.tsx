import { Link, useRoute } from "wouter";
import { motion } from "framer-motion";
import * as Icons from "lucide-react";
import { ArrowLeft, Zap, Trophy, Clock } from "lucide-react";
import { useRoadmap, useCurrentUser } from "@/lib/queries";
import { QuestTree } from "@/components/QuestTree";

export default function RoadmapDetail() {
  const [, params] = useRoute("/roadmaps/:slug");
  const slug = params?.slug;
  const { data: roadmapData, isLoading } = useRoadmap(slug);
  const { data: user } = useCurrentUser();

  if (isLoading || !roadmapData || !user) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-10 w-48 bg-card rounded" />
        <div className="h-32 bg-card rounded-2xl border border-border" />
        <div className="h-[600px] bg-card rounded-2xl border border-border" />
      </div>
    );
  }

  const { roadmap, quests } = roadmapData;
  const Icon = (Icons as unknown as Record<string, Icons.LucideIcon>)[roadmap.iconKey] ?? Icons.Map;
  const completedInRoadmap = quests.filter((q) =>
    user.completedQuestIds.includes(q.id),
  ).length;
  const totalXp = quests.reduce((s, q) => s + q.xpReward, 0);
  const earnedXp = quests
    .filter((q) => user.completedQuestIds.includes(q.id))
    .reduce((s, q) => s + q.xpReward, 0);
  const pct = quests.length === 0 ? 0 : (completedInRoadmap / quests.length) * 100;

  return (
    <div className="space-y-7">
      <Link
        href="/roadmaps"
        className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors"
        data-testid="link-back-roadmaps"
      >
        <ArrowLeft className="h-4 w-4" />
        All roadmaps
      </Link>

      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="rounded-2xl border border-border bg-card p-6 sm:p-8"
      >
        <div className="flex flex-col lg:flex-row gap-6 lg:items-start">
          <div className="flex-1">
            <div className="flex items-center gap-3 mb-3">
              <div className="p-2.5 rounded-xl border border-primary/40 bg-primary/5">
                <Icon className="h-6 w-6 text-primary" />
              </div>
              <span className="text-[10px] font-mono uppercase tracking-wider text-muted-foreground border border-border rounded px-2 py-0.5">
                {roadmap.difficulty}
              </span>
              {roadmap.isCustom && (
                <span className="text-[10px] font-mono uppercase tracking-wider text-violet-300 border border-violet-500/40 rounded px-2 py-0.5">
                  AI-Generated
                </span>
              )}
            </div>
            <h1 className="text-3xl sm:text-4xl font-bold tracking-tight">{roadmap.title}</h1>
            <p className="text-muted-foreground mt-3 max-w-2xl leading-relaxed">{roadmap.description}</p>
          </div>

          <div className="grid grid-cols-3 lg:grid-cols-1 gap-2 lg:w-48 shrink-0">
            <Stat label="Quests" value={`${completedInRoadmap}/${quests.length}`} Icon={Trophy} />
            <Stat label="XP" value={`${earnedXp}/${totalXp}`} Icon={Zap} />
            <Stat label="Hours" value={`${roadmap.estimatedHours}h`} Icon={Clock} />
          </div>
        </div>

        <div className="mt-6">
          <div className="flex items-center justify-between text-xs font-mono mb-2">
            <span className="text-muted-foreground">Roadmap progress</span>
            <span className="text-primary">{Math.round(pct)}%</span>
          </div>
          <div className="h-2 bg-secondary rounded-full overflow-hidden">
            <motion.div
              className="h-full bg-gradient-to-r from-primary to-cyan-300"
              initial={{ width: 0 }}
              animate={{ width: `${pct}%` }}
              transition={{ duration: 0.9, ease: "easeOut" }}
            />
          </div>
        </div>
      </motion.div>

      <div>
        <h2 className="text-lg font-semibold mb-4">Quest Tree</h2>
        <QuestTree quests={quests} completedIds={user.completedQuestIds} roadmapSlug={roadmap.slug} />
      </div>
    </div>
  );
}

function Stat({ label, value, Icon }: { label: string; value: string; Icon: Icons.LucideIcon }) {
  return (
    <div className="rounded-lg border border-border bg-secondary/30 px-3 py-2.5">
      <div className="flex items-center justify-between">
        <span className="text-[10px] font-mono uppercase tracking-wider text-muted-foreground">{label}</span>
        <Icon className="h-3.5 w-3.5 text-primary" />
      </div>
      <div className="text-lg font-bold font-mono text-foreground mt-0.5">{value}</div>
    </div>
  );
}
