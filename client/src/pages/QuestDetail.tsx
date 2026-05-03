import { Link, useRoute, useLocation } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import { BadgeCelebration } from "@/components/BadgeCelebration";
import { useState } from "react";
import {
  ArrowLeft,
  Zap,
  Clock,
  CheckCircle2,
  Lock,
  ExternalLink,
  Github,
  Youtube,
  BookOpen,
  Code,
  Newspaper,
  Trophy,
  ListChecks,
  Send,
  Sparkles,
  Plus,
  Loader2,
  ArrowRight,
  ClipboardCheck,
  ShieldCheck
} from "lucide-react";
import { 
  useQuest, 
  useRoadmap, 
  useCurrentUser, 
  useCompleteQuest,
  useSubmitTask,
  useSubmitQuiz 
} from "@/lib/queries";
import { LevelUpDialog } from "@/components/LevelUpDialog";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";
import type { Resource } from "@/lib/types";

export default function QuestDetail() {
  const [, params] = useRoute("/roadmaps/:slug/quest/:questId");
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const slug = params?.slug;
  const questId = params?.questId;

  const { data: quest, isLoading } = useQuest(questId);
  const { data: rd } = useRoadmap(slug);
  const roadmap = rd?.roadmap;
  const { data: user } = useCurrentUser();
  const submitTask = useSubmitTask();
  const quizMutation = useSubmitQuiz();

  const [githubUrl, setGithubUrl] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [levelUp, setLevelUp] = useState<{ level: number; title: string } | null>(null);
  const [checked, setChecked] = useState<Record<string, boolean>>({});
  const [countdown, setCountdown] = useState<number | null>(null);
  const [expandedTaskId, setExpandedTaskId] = useState<string | null>(null);
  const [showQuiz, setShowQuiz] = useState(false);
  const [newBadges, setNewBadges] = useState<any[]>([]);
  const [isCompletedState, setIsCompletedState] = useState(false);

  if (isLoading || !quest || !user) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-10 w-48 bg-card rounded" />
        <div className="h-64 bg-card rounded-2xl border border-border" />
      </div>
    );
  }

  // Find progress for this quest to see which tasks are already submitted
  const progress = user.progress?.find((p: any) => p.quest_id === quest.id);
  const taskSubmissions = progress?.task_submissions || {};
  const completed = progress?.status === 'completed';

  // Normalize IDs: use t.id if it exists, otherwise use the label/string itself
  const allTaskIds = quest.tasks.map((t: any) => typeof t === 'object' ? (t.id || t.label) : t);
  const allTasksDone = allTaskIds.length > 0 && allTaskIds.every((id: string) => !!taskSubmissions[id]);

  const unlocked = quest.prerequisiteIds.every((p) => user.completedQuestIds.includes(p));

  const currentIndex = roadmap?.quests?.findIndex((q: any) => q.id === quest.id) ?? -1;
  const nextQuest = (currentIndex !== -1 && roadmap?.quests && currentIndex < roadmap.quests.length - 1) 
    ? roadmap.quests[currentIndex + 1] 
    : null;

  const startAutoRedirect = (next: any) => {
    if (!next) return;
    setCountdown(5);
    const timer = setInterval(() => {
      setCountdown((prev) => {
        if (prev === 1) {
          clearInterval(timer);
          setLocation(`/roadmaps/${roadmap?.slug ?? slug}/quest/${next.id}`);
          return null;
        }
        return prev ? prev - 1 : null;
      });
    }, 1000);
  };

  const onSubmitTask = async (taskId: string) => {
    setError(null);
    if (!githubUrl) return;

    try {
      const result = await submitTask.mutateAsync({
        userId: user.id,
        questId: quest.id,
        taskId,
        githubUrl
      });
      
      if (result.newBadges?.length > 0) {
        setNewBadges(prev => [...prev, ...result.newBadges]);
      }
      
      toast({
        title: "Build Shipped! 🚀",
        description: "Your technology build has been verified in the archives.",
      });
      setGithubUrl("");
      setExpandedTaskId(null);
    } catch (e: any) {
      toast({
        variant: "destructive",
        title: "Shipment Failed",
        description: e.message || "Failed to verify your build.",
      });
    }
  };

  const handleQuizSubmit = async (answers: Record<string, string>) => {
    try {
      const result = await quizMutation.mutateAsync({
        questId: quest.id,
        answers
      });

      if (result.passed) {
        toast({
          title: "Technology Mastered! 🏆",
          description: `You've earned ${result.xpAwarded} XP and mastered ${quest.title}!`,
        });
        
        if (result.leveledUp) {
          setLevelUp({ level: result.newLevel, title: result.user?.title || "Specialist" });
        }
        
        if (result.newBadges?.length > 0) {
          setNewBadges(prev => [...prev, ...result.newBadges]);
        }
        
        setIsCompletedState(true);
        setShowQuiz(false);
        // We'll let the user click the button instead of auto-redirecting
        // if (nextQuest) startAutoRedirect(nextQuest);
      } else {
        toast({
          title: "Trial Failed",
          description: `You scored ${result.correctCount}/${result.total}. Review the resources and try again!`,
          variant: "destructive"
        });
      }
    } catch (e: any) {
      toast({
        title: "Submission Failed",
        description: e.message,
        variant: "destructive"
      });
    }
  };

  return (
    <div className="space-y-6 pb-20">
      {newBadges.map((badge, idx) => (
        <BadgeCelebration 
          key={`${badge.id}-${idx}`} 
          badge={badge} 
          onClose={() => setNewBadges(prev => prev.filter((_, i) => i !== idx))} 
        />
      ))}
      <Link
        href={roadmap ? `/roadmaps/${roadmap.slug}` : "/roadmaps"}
        className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors"
        data-testid="link-back-roadmap"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to {roadmap?.title ?? "roadmap"}
      </Link>

      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className={cn(
          "rounded-2xl border-2 bg-card p-6 sm:p-8",
          completed && "border-emerald-500/40",
          !completed && unlocked && "border-primary/40 ring-glow",
          !unlocked && "border-border opacity-80",
        )}
      >
        <div className="flex flex-wrap items-center gap-2 mb-3">
          {completed && (
            <span className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-[10px] font-mono uppercase tracking-wider">
              <CheckCircle2 className="h-3 w-3" /> Completed
            </span>
          )}
          {!completed && unlocked && (
            <span className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-primary/10 border border-primary/30 text-primary text-[10px] font-mono uppercase tracking-wider">
              <Sparkles className="h-3 w-3" /> Unlocked
            </span>
          )}
          {!unlocked && (
            <span className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-muted/40 border border-border text-muted-foreground text-[10px] font-mono uppercase tracking-wider">
              <Lock className="h-3 w-3" /> Locked
            </span>
          )}
          <span className="px-2 py-1 rounded-md bg-secondary border border-border text-muted-foreground text-[10px] font-mono uppercase tracking-wider">
            <Zap className="h-3 w-3 inline -mt-0.5 mr-0.5" />
            {quest.xpReward} XP
          </span>
          <span className="px-2 py-1 rounded-md bg-secondary border border-border text-muted-foreground text-[10px] font-mono uppercase tracking-wider">
            <Clock className="h-3 w-3 inline -mt-0.5 mr-0.5" />
            {quest.estimatedMinutes} min
          </span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-bold tracking-tight">{quest.title}</h1>
        <p className="text-muted-foreground mt-3 leading-relaxed max-w-3xl">{quest.description}</p>

        {/* Lesson Content Section */}
        <div className="mt-8 space-y-8">
          <div className="p-6 sm:p-8 rounded-2xl bg-white/[0.02] border border-white/[0.05] relative overflow-hidden">
            <div className="absolute top-0 right-0 w-[300px] h-[300px] bg-primary/5 blur-[100px] rounded-full -translate-y-1/2 translate-x-1/4 pointer-events-none" />
            
            <h3 className="text-lg font-bold flex items-center gap-3 mb-6 text-white/90">
              <BookOpen className="h-5 w-5 text-primary" />
              Lesson Guide
            </h3>
            
            <div className="prose prose-invert max-w-none text-muted-foreground leading-relaxed">
              <div className="whitespace-pre-wrap font-medium">
                {quest.description}
              </div>
            </div>

            {/* Embedded Videos */}
            {quest.resources.filter(r => r.type === "youtube").map((video) => {
              const videoId = video.url.includes("v=") 
                ? video.url.split("v=")[1]?.split("&")[0] 
                : video.url.split("/").pop();
              
              return (
                <div key={video.id} className="mt-10">
                  <div className="text-[10px] font-bold uppercase tracking-widest text-white/20 mb-4 flex items-center gap-2">
                    <Youtube className="h-3 w-3 text-red-500" />
                    Video Tutorial: {video.title}
                  </div>
                  <div className="aspect-video w-full rounded-2xl overflow-hidden border border-white/[0.05] bg-black">
                    <iframe
                      src={`https://www.youtube.com/embed/${videoId}`}
                      className="w-full h-full"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </motion.div>
 
      {/* SUCCESS TRANSITION MODAL/SECTION */}
      <AnimatePresence>
        {isCompletedState && (
          <motion.div
            initial={{ opacity: 0, height: 0, scale: 0.95 }}
            animate={{ opacity: 1, height: "auto", scale: 1 }}
            exit={{ opacity: 0, height: 0, scale: 0.95 }}
            className="overflow-hidden"
          >
            <div className="p-10 rounded-[2.5rem] border-2 border-emerald-500/30 bg-emerald-500/5 text-center relative mb-8">
              <div className="absolute top-0 left-0 w-full h-1 bg-emerald-500" />
              <div className="relative z-10">
                <div className="w-16 h-16 rounded-2xl bg-emerald-500/20 flex items-center justify-center mx-auto mb-6">
                  <Trophy className="h-8 w-8 text-emerald-400" />
                </div>
                <h2 className="text-3xl font-black tracking-tight text-white mb-2">Technology Mastered!</h2>
                <p className="text-emerald-400/60 font-medium mb-8 max-w-md mx-auto">
                  Excellent work traveler. You have mastered {quest.title} and earned your honor.
                </p>

                <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                  {nextQuest ? (
                    <Link
                      href={`/roadmaps/${roadmap?.slug ?? slug}/quest/${nextQuest.id}`}
                      className="inline-flex items-center gap-2 h-14 px-10 rounded-2xl bg-primary text-primary-foreground font-bold text-lg hover:scale-105 transition-all shadow-xl shadow-primary/20"
                    >
                      Next: {nextQuest.title}
                      <ArrowRight className="h-5 w-5" />
                    </Link>
                  ) : (
                    <Link
                      href={`/roadmaps/${roadmap?.slug ?? slug}`}
                      className="inline-flex items-center gap-2 h-14 px-10 rounded-2xl bg-emerald-500 text-white font-bold text-lg hover:scale-105 transition-all shadow-xl shadow-emerald-500/20"
                    >
                      Complete Course
                      <ShieldCheck className="h-5 w-5" />
                    </Link>
                  )}
                  <button
                    onClick={() => setLocation("/dashboard")}
                    className="h-14 px-8 rounded-2xl bg-white/5 border border-white/10 text-white font-bold hover:bg-white/10 transition-all text-sm"
                  >
                    Return to Dashboard
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {!unlocked && (
        <div className="rounded-xl border border-amber-500/30 bg-amber-500/5 p-4 text-sm text-amber-200/80">
          Complete the prerequisite quests to unlock this one. The map respects the climb.
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* LEFT — tasks + resources */}
        <div className="lg:col-span-2 space-y-6">
          <Section title="Missions" Icon={ListChecks}>
            <div className="space-y-3">
              {quest.tasks.map((t: any, idx: number) => {
                const normalizedId = typeof t === 'object' ? (t.id || t.label) : t;
                const isTaskDone = !!taskSubmissions[normalizedId] || completed;
                const label = typeof t === 'object' ? t.label : t;
                const instructions = typeof t === 'object' ? t.instructions : null;
                const hint = typeof t === 'object' ? t.hint : null;

                return (
                  <div key={idx} className="group flex flex-col rounded-xl border border-white/[0.05] bg-white/[0.01] overflow-hidden transition-all hover:border-primary/20">
                    <button
                      onClick={() => setExpandedTaskId(expandedTaskId === normalizedId ? null : normalizedId)}
                      className="w-full flex items-center gap-3 p-4 text-left transition-colors hover:bg-white/[0.02]"
                    >
                      <div className={cn(
                        "w-6 h-6 rounded-lg border flex items-center justify-center transition-all",
                        isTaskDone ? "bg-primary border-primary text-primary-foreground" : "border-white/10"
                      )}>
                        {isTaskDone && <CheckCircle2 className="h-4 w-4" />}
                      </div>
                      <span className={cn("text-sm font-bold flex-1", isTaskDone && "text-white/40 line-through")}>
                        {label}
                      </span>
                      <motion.div
                        animate={{ rotate: expandedTaskId === normalizedId ? 180 : 0 }}
                      >
                        <Plus className={cn("h-4 w-4 text-white/20", expandedTaskId === normalizedId && "text-primary")} />
                      </motion.div>
                    </button>

                    <AnimatePresence>
                      {expandedTaskId === normalizedId && (
                        <motion.div
                          initial={{ height: 0 }}
                          animate={{ height: "auto" }}
                          exit={{ height: 0 }}
                          className="overflow-hidden bg-white/[0.01] border-t border-white/[0.05]"
                        >
                          <div className="p-5 space-y-6">
                            {/* Instructions */}
                            <div className="space-y-2">
                              <div className="text-[10px] font-bold uppercase tracking-widest text-primary/60">Instructions</div>
                              <p className="text-sm text-white/60 leading-relaxed">
                                {instructions || "No specific instructions for this mission. Use your skills to complete the task!"}
                              </p>
                            </div>

                            {/* Hint */}
                            {hint && (
                              <div className="p-4 rounded-xl bg-primary/5 border border-primary/10 space-y-1">
                                <div className="text-[10px] font-bold uppercase tracking-widest text-primary flex items-center gap-2">
                                  <Zap className="h-3 w-3" /> Strategic Hint
                                </div>
                                <p className="text-xs text-primary/60 italic leading-relaxed">
                                  {hint}
                                </p>
                              </div>
                            )}

                            {/* Shipment Form */}
                            {!isTaskDone && (
                              <div className="pt-4 border-t border-white/[0.05] space-y-4">
                                <div className="text-[10px] font-bold uppercase tracking-widest text-emerald-400/60">Ship Your Proof</div>
                                <div className="flex gap-2">
                                  <input
                                    type="url"
                                    value={githubUrl}
                                    onChange={(e) => setGithubUrl(e.target.value)}
                                    placeholder="Drop your GitHub repo link..."
                                    className="flex-1 h-11 px-4 rounded-xl bg-white/[0.02] border border-white/[0.05] text-xs focus:outline-none focus:border-primary/40 transition-all"
                                  />
                                  <button
                                    onClick={() => onSubmitTask(normalizedId)}
                                    disabled={submitTask.isPending || !githubUrl}
                                    className="h-11 px-6 rounded-xl bg-primary text-primary-foreground font-bold text-xs hover:scale-[1.02] transition-all disabled:opacity-50 flex items-center gap-2"
                                  >
                                    {submitTask.isPending ? <Loader2 className="h-3 w-3 animate-spin" /> : <Send className="h-3.5 w-3.5" />}
                                    Ship Build
                                  </button>
                                </div>
                              </div>
                            )}

                            {isTaskDone && (
                              <div className="p-3 rounded-lg bg-emerald-500/5 border border-emerald-500/10 flex items-center gap-2 text-[10px] font-bold text-emerald-400 uppercase tracking-widest">
                                <Github className="h-3 w-3" /> Build Verified: {taskSubmissions[normalizedId] || "Mastered"}
                              </div>
                            )}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })}
            </div>
          </Section>

          <Section title="Resources" Icon={BookOpen}>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {quest.resources.map((r: any) => (
                <ResourceCard key={r.id} resource={r} />
              ))}
            </div>
          </Section>
        </div>

        {/* RIGHT — quest completion summary */}
        <div className="space-y-6">
          <Section title="Mission Status" Icon={ShieldCheck}>
            <div className="space-y-4">
              <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-widest text-white/40">
                <span>Shipments Verified</span>
                <span className="text-primary font-mono">{Object.keys(taskSubmissions).length} / {quest.tasks.length}</span>
              </div>
              <div className="h-2 bg-white/[0.05] rounded-full overflow-hidden border border-white/[0.05]">
                <motion.div 
                  initial={{ width: 0 }}
                  animate={{ width: `${(Object.keys(taskSubmissions).length / quest.tasks.length) * 100}%` }}
                  className="h-full bg-gradient-to-r from-primary to-cyan-400 shadow-[0_0_15px_rgba(var(--primary),0.3)]"
                />
              </div>
              {completed ? (
                <div className="p-3 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-[10px] font-bold text-emerald-400 text-center uppercase tracking-widest flex items-center justify-center gap-2">
                  <Trophy className="h-3 w-3" /> Technology Mastered
                </div>
              ) : (
                <p className="text-[10px] text-white/20 italic text-center leading-relaxed">
                  {allTasksDone ? "All builds verified. The Mastery Trial is now unlocked!" : "Ship all technology builds to unlock the final Mastery Trial."}
                </p>
              )}
            </div>
          </Section>

          {/* Mastery Quiz: Unlocked only when all tasks are done */}
          {allTasksDone && !completed && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="p-6 rounded-3xl bg-primary/10 border border-primary/20 shadow-xl shadow-primary/5 space-y-6 ring-1 ring-primary/20"
            >
              <div className="flex items-center gap-3 text-primary">
                <div className="p-2.5 rounded-xl bg-primary/20">
                  <Zap className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="font-bold text-sm">Mastery Trial</h3>
                  <p className="text-[10px] text-primary/60 uppercase tracking-widest font-bold">Knowledge Verification</p>
                </div>
              </div>

              <div className="space-y-4">
                <p className="text-xs text-white/60 leading-relaxed font-medium">
                  You've successfully shipped your builds. Now, prove your technical mastery to earn <span className="text-primary font-bold">{quest.xp_reward} XP</span>.
                </p>
                <button
                  onClick={() => setLocation(`/roadmaps/${slug}/quest/${questId}/quiz`)}
                  className="w-full h-12 rounded-xl bg-primary text-primary-foreground font-bold text-xs hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center justify-center gap-2 shadow-lg shadow-primary/20 group"
                >
                  <ClipboardCheck className="h-4 w-4 group-hover:rotate-12 transition-transform" />
                  Start Mastery Trial
                </button>
              </div>
            </motion.div>
          )}

          {completed && nextQuest && (
            <div className="space-y-4">
              <Link
                href={`/roadmaps/${roadmap?.slug ?? slug}/quest/${nextQuest.id}`}
                className="w-full h-12 rounded-xl bg-primary text-primary-foreground font-bold hover:scale-[1.02] transition-all inline-flex items-center justify-center gap-2 shadow-xl shadow-primary/20"
              >
                Next Mission: {nextQuest.title}
                <ArrowRight className="h-4 w-4" />
              </Link>
              {countdown !== null && (
                <div className="text-center text-[10px] font-bold uppercase tracking-widest text-primary/60 animate-pulse">
                  Redirecting in {countdown}s...
                </div>
              )}
            </div>
          )}

          <button 
            onClick={() => setLocation(roadmap ? `/roadmaps/${roadmap.slug}` : "/roadmaps")}
            className="w-full h-12 rounded-xl bg-white/[0.02] border border-white/[0.05] text-white/40 font-bold text-xs hover:bg-white/[0.05] transition-all flex items-center justify-center gap-2"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to quest tree
          </button>
        </div>
      </div>

      <LevelUpDialog
        open={!!levelUp}
        level={levelUp?.level ?? 0}
        title={levelUp?.title ?? ""}
        onClose={() => setLevelUp(null)}
      />
    </div>
  );
}

function Section({
  title,
  Icon,
  children,
}: {
  title: string;
  Icon: React.ComponentType<{ className?: string }>;
  children: React.ReactNode;
}) {
  return (
    <div className="rounded-2xl border border-border bg-card p-5 sm:p-6">
      <h3 className="flex items-center gap-2 text-base font-semibold mb-4">
        <Icon className="h-4 w-4 text-primary" />
        {title}
      </h3>
      {children}
    </div>
  );
}

function ResourceCard({ resource }: { resource: Resource }) {
  const iconMap = {
    docs: BookOpen,
    youtube: Youtube,
    github: Github,
    exercise: Code,
    article: Newspaper,
  } as const;
  const Icon = iconMap[resource.type] ?? BookOpen;
  const colorMap = {
    docs: "text-primary border-primary/30",
    youtube: "text-red-400 border-red-500/30",
    github: "text-foreground border-border",
    exercise: "text-emerald-400 border-emerald-500/30",
    article: "text-violet-300 border-violet-500/30",
  } as const;
  return (
    <a
      href={resource.url}
      target="_blank"
      rel="noopener noreferrer"
      className="group flex items-start gap-3 p-3 rounded-lg border border-border bg-secondary/30 hover:border-primary/50 transition-colors"
      data-testid={`link-resource-${resource.id}`}
    >
      <span className={cn("p-1.5 rounded-md border bg-card flex-shrink-0", colorMap[resource.type])}>
        <Icon className="h-4 w-4" />
      </span>
      <div className="flex-1 min-w-0">
        <div className="text-sm font-medium text-foreground line-clamp-1 group-hover:text-primary transition-colors">
          {resource.title}
        </div>
        <div className="text-[11px] font-mono text-muted-foreground mt-0.5">{resource.source}</div>
      </div>
      <ExternalLink className="h-3.5 w-3.5 text-muted-foreground flex-shrink-0 mt-1.5" />
    </a>
  );
}
