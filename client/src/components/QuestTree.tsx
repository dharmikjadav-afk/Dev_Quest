import { useMemo } from "react";
import { motion } from "framer-motion";
import { Lock, CheckCircle2, Sparkles, Zap } from "lucide-react";
import type { Quest } from "@/lib/types";
import { cn } from "@/lib/utils";
import { Link } from "wouter";

const NODE_W = 192;
const NODE_H = 110;

type NodeState = "completed" | "available" | "locked";

export function QuestTree({
  quests,
  completedIds,
  roadmapSlug,
}: {
  quests: Quest[];
  completedIds: string[];
  roadmapSlug: string;
}) {
  const states = useMemo(() => {
    const map = new Map<string, NodeState>();
    quests.forEach((q, index) => {
      const isCompleted = completedIds.includes(q.id);
      
      // Check explicit prerequisites
      const explicitPrereqsMet = q.prerequisiteIds.every((p) => completedIds.includes(p));
      
      // Check implicit sequence (if no explicit prereqs, depend on previous quest)
      let implicitPrereqMet = true;
      if (q.prerequisiteIds.length === 0 && index > 0) {
        const prevQuest = quests[index - 1];
        implicitPrereqMet = completedIds.includes(prevQuest.id);
      }

      if (isCompleted) {
        map.set(q.id, "completed");
      } else if (explicitPrereqsMet && implicitPrereqMet) {
        map.set(q.id, "available");
      } else {
        map.set(q.id, "locked");
      }
    });
    return map;
  }, [quests, completedIds]);

  const { width, height } = useMemo(() => {
    let w = 0, h = 0;
    for (const q of quests) {
      w = Math.max(w, q.position.x + NODE_W);
      h = Math.max(h, q.position.y + NODE_H);
    }
    return { width: w + 80, height: h + 80 };
  }, [quests]);

  const positionMap = useMemo(() => {
    const m = new Map<string, { x: number; y: number }>();
    for (const q of quests) m.set(q.id, q.position);
    return m;
  }, [quests]);

  return (
    <div className="overflow-x-auto rounded-2xl border border-border bg-card/40 backdrop-blur-sm scrollbar-thin">
      <div className="relative bg-grid" style={{ width, height, minWidth: width }}>
        {/* SVG paths between quests */}
        <svg className="absolute inset-0 pointer-events-none" width={width} height={height}>
          <defs>
            <linearGradient id="lineActive" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="hsl(187 100% 50% / 0.8)" />
              <stop offset="100%" stopColor="hsl(187 100% 50% / 0.2)" />
            </linearGradient>
            <linearGradient id="lineDone" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="hsl(156 72% 50% / 0.8)" />
              <stop offset="100%" stopColor="hsl(156 72% 50% / 0.4)" />
            </linearGradient>
          </defs>
          {quests.flatMap((q) =>
            q.prerequisiteIds.map((pid) => {
              const from = positionMap.get(pid);
              const to = q.position;
              if (!from) return null;
              const x1 = from.x + NODE_W / 2;
              const y1 = from.y + NODE_H;
              const x2 = to.x + NODE_W / 2;
              const y2 = to.y;
              const cx1 = x1;
              const cy1 = y1 + (y2 - y1) * 0.5;
              const cx2 = x2;
              const cy2 = y2 - (y2 - y1) * 0.5;
              const path = `M ${x1} ${y1} C ${cx1} ${cy1}, ${cx2} ${cy2}, ${x2} ${y2}`;
              const fromState = states.get(pid);
              const toState = states.get(q.id);
              const isPathDone = fromState === "completed" && toState === "completed";
              const isActive = fromState === "completed" && toState === "available";
              const stroke = isPathDone
                ? "url(#lineDone)"
                : isActive
                  ? "url(#lineActive)"
                  : "hsl(215 28% 22%)";
              return (
                <motion.path
                  key={`${pid}-${q.id}`}
                  d={path}
                  stroke={stroke}
                  strokeWidth={isActive || isPathDone ? 2 : 1.5}
                  fill="none"
                  strokeDasharray={!isPathDone && !isActive ? "4 6" : undefined}
                  initial={{ pathLength: 0, opacity: 0 }}
                  animate={{ pathLength: 1, opacity: 1 }}
                  transition={{ duration: 0.8, delay: 0.2 }}
                />
              );
            }),
          )}
        </svg>

        {/* Quest nodes */}
        {quests.map((q, i) => {
          const state = states.get(q.id) ?? "locked";
          const Icon = state === "completed" ? CheckCircle2 : state === "locked" ? Lock : Sparkles;
          const isLocked = state === "locked";
          return (
            <motion.div
              key={q.id}
              initial={{ opacity: 0, scale: 0.85 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.35, delay: 0.05 * i }}
              className="absolute"
              style={{ left: q.position.x, top: q.position.y, width: NODE_W, height: NODE_H }}
            >
              <Link
                href={isLocked ? "#" : `/roadmaps/${roadmapSlug}/quest/${q.id}`}
                onClick={(e) => isLocked && e.preventDefault()}
                data-testid={`link-quest-${q.id}`}
                className={cn(
                  "group relative block w-full h-full rounded-xl border-2 p-3 transition-all backdrop-blur-sm",
                  state === "completed" &&
                    "border-emerald-500/50 bg-emerald-500/10 hover:bg-emerald-500/15 ring-glow-emerald",
                  state === "available" &&
                    "border-primary/60 bg-primary/10 hover:bg-primary/15 ring-glow cursor-pointer",
                  state === "locked" && "border-border bg-muted/20 cursor-not-allowed opacity-60",
                )}
              >
                <div className="flex items-start justify-between gap-2 mb-1.5">
                  <Icon
                    className={cn(
                      "h-4 w-4 shrink-0 mt-0.5",
                      state === "completed" && "text-emerald-400",
                      state === "available" && "text-primary",
                      state === "locked" && "text-muted-foreground",
                    )}
                  />
                  <span
                    className={cn(
                      "text-[9px] font-mono px-1.5 py-0.5 rounded font-semibold tracking-wider uppercase",
                      state === "completed" && "bg-emerald-500/20 text-emerald-300",
                      state === "available" && "bg-primary/20 text-primary",
                      state === "locked" && "bg-muted text-muted-foreground",
                    )}
                  >
                    {state === "completed" ? "DONE" : state === "available" ? "OPEN" : "LOCKED"}
                  </span>
                </div>
                <div className="text-sm font-semibold text-foreground leading-tight line-clamp-2">{q.title}</div>
                <div className="absolute bottom-2 right-2.5 flex items-center gap-1 text-[10px] font-mono text-muted-foreground">
                  <Zap className="h-3 w-3" />
                  <span>{q.xpReward}</span>
                </div>
              </Link>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
