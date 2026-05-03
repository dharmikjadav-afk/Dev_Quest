import { useRoute, useLocation, Link } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import { useState } from "react";
import { ArrowLeft, CheckCircle2, XCircle, Sparkles, Trophy, RotateCcw, ArrowRight } from "lucide-react";
import { useQuest, useSubmitQuiz, useCompleteQuest, useRoadmap, useCurrentUser } from "@/lib/queries";
import { LevelUpDialog } from "@/components/LevelUpDialog";
import { cn } from "@/lib/utils";

export default function Quiz() {
  const [, params] = useRoute("/roadmaps/:slug/quest/:questId/quiz");
  const [, setLocation] = useLocation();
  const slug = params?.slug;
  const questId = params?.questId;

  const { data: quest, isLoading } = useQuest(questId);
  const { data: user, isLoading: userLoading } = useCurrentUser();
  const { data: rd } = useRoadmap(slug);
  const roadmap = rd?.roadmap;
  const submit = useSubmitQuiz();
  const complete = useCompleteQuest();

  const userProgress = user?.progress?.find((p: any) => p.quest_id === quest?.id);
  const taskSubmissions = userProgress?.task_submissions || {};
  const allTaskIds = quest?.tasks?.map((t: any) => typeof t === 'object' ? (t.id || t.label) : t) || [];
  const allTasksDone = allTaskIds.length > 0 && allTaskIds.every((id: string) => !!taskSubmissions[id]);

  // Protection: Must ship builds before taking the trial
  if (!isLoading && !userLoading && quest && user && !allTasksDone && userProgress?.status !== 'completed') {
    setLocation(`/roadmaps/${slug}/quest/${questId}`);
    return null;
  }

  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [result, setResult] = useState<{
    passed: boolean;
    score: number;
    correctCount: number;
    total: number;
  } | null>(null);
  const [levelUp, setLevelUp] = useState<{ level: number; title: string } | null>(null);
  const [countdown, setCountdown] = useState<number | null>(null);

  if (isLoading || !quest) return <div className="h-72 rounded-2xl bg-card border border-border animate-pulse" />;

  const q = quest.quiz[step];
  const progress = ((step + (result ? 1 : 0)) / quest.quiz.length) * 100;
  const nextQuest = roadmap?.quests?.find((qu: any) => qu.prerequisiteIds.includes(quest.id));

  const startAutoRedirect = (next: any) => {
    if (!next) return;
    setCountdown(5);
    const timer = setInterval(() => {
      setCountdown((prev) => {
        if (prev === 1) {
          clearInterval(timer);
          setLocation(`/roadmaps/${slug}/quest/${next.id}`);
          return null;
        }
        return prev ? prev - 1 : null;
      });
    }, 1000);
  };

  const onSelect = (optionId: string) => {
    if (!q) return;
    setAnswers((a) => ({ ...a, [q.id]: optionId }));
  };

  const onNext = async () => {
    if (step < quest.quiz.length - 1) {
      setStep(step + 1);
      return;
    }
    const r = await submit.mutateAsync({ questId: quest.id, answers });
    setResult(r);
    if (r.passed) {
      if (r.leveledUp && r.newLevel) {
        setLevelUp({ level: r.newLevel, title: r.user?.title || "Specialist" });
      }
      if (nextQuest) startAutoRedirect(nextQuest);
    }
  };

  const reset = () => {
    setStep(0);
    setAnswers({});
    setResult(null);
    setCountdown(null);
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <Link
        href={`/roadmaps/${slug}/quest/${questId}`}
        className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors"
        data-testid="link-back-quest"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to quest
      </Link>

      <div className="rounded-2xl border border-primary/30 bg-card p-6 sm:p-8 ring-glow">
        <div className="flex items-center gap-2 text-[10px] font-mono uppercase tracking-[0.3em] text-primary mb-2">
          <Trophy className="h-3 w-3" />
          Boss Quiz · {quest.title}
        </div>

        <div className="flex items-center justify-between text-xs font-mono mb-2 mt-4">
          <span className="text-muted-foreground">
            Question {Math.min(step + 1, quest.quiz.length)} of {quest.quiz.length}
          </span>
          <span className="text-primary">Pass at 70%+</span>
        </div>
        <div className="h-1.5 bg-secondary rounded-full overflow-hidden mb-8">
          <motion.div
            className="h-full bg-gradient-to-r from-primary to-cyan-300"
            initial={{ width: 0 }}
            animate={{ width: `${progress}%` }}
            transition={{ duration: 0.4 }}
          />
        </div>

        <AnimatePresence mode="wait">
          {!result && q && (
            <motion.div
              key={q.id}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.3 }}
            >
              <h2 className="text-xl sm:text-2xl font-semibold tracking-tight">{q.question}</h2>
              <div className="mt-6 space-y-2">
                {q.options.map((o) => {
                  const selected = answers[q.id] === o.id;
                  return (
                    <button
                      key={o.id}
                      onClick={() => onSelect(o.id)}
                      className={cn(
                        "w-full text-left p-4 rounded-xl border-2 transition-all",
                        selected
                          ? "border-primary bg-primary/10 ring-glow"
                          : "border-border bg-secondary/30 hover:border-primary/40 hover:bg-primary/5",
                      )}
                      data-testid={`button-option-${o.id}`}
                    >
                      <div className="flex items-center gap-3">
                        <span
                          className={cn(
                            "flex-shrink-0 w-6 h-6 rounded-full border-2 flex items-center justify-center text-xs font-mono font-semibold",
                            selected ? "border-primary bg-primary text-primary-foreground" : "border-muted-foreground/40 text-muted-foreground",
                          )}
                        >
                          {selected ? <CheckCircle2 className="h-3.5 w-3.5" /> : null}
                        </span>
                        <span className={cn("text-sm", selected ? "text-foreground" : "text-foreground/90")}>{o.text}</span>
                      </div>
                    </button>
                  );
                })}
              </div>

              <button
                onClick={onNext}
                disabled={!answers[q.id] || submit.isPending}
                className="mt-7 w-full h-12 rounded-lg bg-primary text-primary-foreground font-semibold hover:bg-primary/90 transition-colors disabled:opacity-50"
                data-testid="button-next-question"
              >
                {step === quest.quiz.length - 1 ? "Submit answers" : "Next question"}
              </button>
            </motion.div>
          )}
          {result && (
            <motion.div
              key="result"
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.4 }}
              className="text-left"
            >
              <div className="text-center mb-10 relative">
                {result.passed && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.5 }}
                    animate={{ opacity: 1, scale: [1, 1.2, 1] }}
                    transition={{ duration: 1.5, repeat: Infinity }}
                    className="absolute inset-0 -z-10 bg-primary/20 blur-[100px] rounded-full"
                  />
                )}

                <motion.div
                  initial={{ scale: 0, rotate: -90 }}
                  animate={{ scale: 1, rotate: 0 }}
                  transition={{ type: "spring", stiffness: 220, damping: 14 }}
                  className={cn(
                    "mx-auto w-24 h-24 rounded-full flex items-center justify-center border-2 mb-5",
                    result.passed
                      ? "bg-emerald-500/10 border-emerald-500/50 shadow-[0_0_30px_rgba(16,185,129,0.2)]"
                      : "bg-amber-500/10 border-amber-500/50",
                  )}
                >
                  {result.passed ? (
                    <Trophy className="h-12 w-12 text-emerald-400" />
                  ) : (
                    <RotateCcw className="h-12 w-12 text-amber-400" />
                  )}
                </motion.div>

                <div className="space-y-1">
                  <motion.div 
                    initial={{ y: 20, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    className="text-[10px] font-mono uppercase tracking-[0.3em] text-primary font-bold"
                  >
                    {result.passed ? (nextQuest ? "Technology Mastered" : "Roadmap Completed") : "Trial Unsuccessful"}
                  </motion.div>
                  <h2 className="text-3xl font-bold tracking-tight">
                    {result.passed ? (nextQuest ? `You mastered ${quest.title}!` : `Master of ${roadmap?.title || 'the Arts'}!`) : "Review & Retry"}
                  </h2>
                </div>

                <div className="mt-6 flex items-center justify-center gap-4">
                  <div className="text-center px-6 py-2 rounded-2xl bg-white/[0.03] border border-white/[0.05]">
                    <div className="text-[10px] uppercase tracking-widest text-white/40 mb-1">Score</div>
                    <div className="text-xl font-bold text-primary font-mono">{result.score}%</div>
                  </div>
                  {result.passed && (
                    <div className="text-center px-6 py-2 rounded-2xl bg-primary/10 border border-primary/20">
                      <div className="text-[10px] uppercase tracking-widest text-primary/60 mb-1">XP Earned</div>
                      <div className="text-xl font-bold text-primary font-mono">+{result.xpAwarded || quest.xpReward}</div>
                    </div>
                  )}
                </div>
              </div>

              {/* Detailed Feedback Panel */}
              <div className="space-y-4 mb-10 max-h-[300px] overflow-y-auto pr-2 custom-scrollbar">
                <h3 className="text-[10px] font-bold uppercase tracking-widest text-white/40 px-1">Mission Report</h3>
                {quest.quiz.map((q, i) => {
                  const userAnswerId = answers[q.id];
                  const isCorrect = userAnswerId === q.correctOptionId;
                  const userAnswer = q.options.find(o => o.id === userAnswerId);
                  const correctOption = q.options.find(o => o.id === q.correctOptionId);

                  return (
                    <div key={q.id} className="p-4 rounded-xl border border-white/[0.05] bg-white/[0.01] transition-colors hover:bg-white/[0.02]">
                      <div className="flex items-start gap-3 mb-2">
                        <div className={cn(
                          "w-5 h-5 rounded-md flex items-center justify-center flex-shrink-0 mt-0.5",
                          isCorrect ? "bg-emerald-500/10 text-emerald-400" : "bg-destructive/10 text-destructive"
                        )}>
                          {isCorrect ? <CheckCircle2 className="h-3 w-3" /> : <XCircle className="h-3 w-3" />}
                        </div>
                        <div className="text-xs font-bold text-white/80">{i + 1}. {q.question}</div>
                      </div>
                      {!isCorrect && (
                        <div className="ml-8 text-[10px] text-emerald-400 font-medium">
                          Correct: {correctOption?.text}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              <div className="space-y-3">
                {result.passed ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {nextQuest ? (
                      <Link
                        href={`/roadmaps/${slug}/quest/${nextQuest.id}`}
                        className="h-12 rounded-xl bg-primary text-primary-foreground font-bold hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center justify-center gap-2 shadow-lg shadow-primary/20"
                      >
                        Next Mission: {nextQuest.title}
                        <ArrowRight className="h-4 w-4" />
                      </Link>
                    ) : (
                      <button
                        onClick={() => setLocation('/dashboard')}
                        className="h-12 rounded-xl bg-gradient-to-r from-primary to-cyan-500 text-white font-bold hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center justify-center gap-2 shadow-xl shadow-primary/30"
                      >
                        <Sparkles className="h-4 w-4" />
                        Finish Course & Claim Rank
                      </button>
                    )}
                    <button
                      onClick={() => setLocation(`/roadmaps/${slug}`)}
                      className="h-12 rounded-xl bg-white/[0.05] text-white font-bold hover:bg-white/[0.08] transition-all flex items-center justify-center gap-2"
                    >
                      Return to tree
                    </button>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <button
                      onClick={reset}
                      className="h-12 rounded-xl bg-primary text-primary-foreground font-bold hover:bg-primary/90 transition-all flex items-center justify-center gap-2 shadow-lg shadow-primary/20"
                    >
                      <RotateCcw className="h-4 w-4" />
                      Retry Trial
                    </button>
                    <button
                      onClick={() => setLocation(`/roadmaps/${slug}/quest/${questId}`)}
                      className="h-12 rounded-xl bg-white/[0.05] text-white font-bold hover:bg-white/[0.08] transition-all flex items-center justify-center gap-2"
                    >
                      Return to deck
                    </button>
                  </div>
                )}
                
                {result.passed && nextQuest && countdown !== null && (
                  <div className="text-center text-[10px] font-bold uppercase tracking-widest text-primary/60 animate-pulse">
                    Deploying next mission in {countdown}s...
                  </div>
                )}
              </div>
            </motion.div>
          )}

        </AnimatePresence>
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
