import { motion } from "framer-motion";
import * as Icons from "lucide-react";
import type { Badge } from "@/lib/types";
import { cn } from "@/lib/utils";

const rarityStyles: Record<Badge["rarity"], { ring: string; text: string; glow: string; bg: string }> = {
  common: {
    ring: "border-slate-500/40",
    text: "text-slate-300",
    glow: "",
    bg: "bg-slate-500/5",
  },
  rare: {
    ring: "border-primary/50",
    text: "text-primary",
    glow: "shadow-[0_0_24px_-8px_hsl(187_100%_50%/0.5)]",
    bg: "bg-primary/5",
  },
  epic: {
    ring: "border-violet-500/60",
    text: "text-violet-300",
    glow: "shadow-[0_0_28px_-6px_hsl(270_92%_65%/0.55)]",
    bg: "bg-violet-500/10",
  },
  legendary: {
    ring: "border-amber-500/70",
    text: "text-amber-300",
    glow: "shadow-[0_0_36px_-6px_hsl(38_92%_55%/0.6)]",
    bg: "bg-amber-500/10",
  },
};

export function BadgeCard({ badge, earned, delay = 0 }: { badge: Badge; earned: boolean; delay?: number }) {
  const Icon = (Icons as unknown as Record<string, Icons.LucideIcon>)[badge.iconKey] ?? Icons.Award;
  const s = rarityStyles[badge.rarity];

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.92 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.35, delay }}
      className={cn(
        "relative rounded-xl border-2 p-4 transition-all overflow-hidden",
        earned ? cn(s.ring, s.bg, s.glow) : "border-border bg-muted/20 grayscale opacity-50",
      )}
      data-testid={`card-badge-${badge.id}`}
    >
      <div className="flex flex-col items-center text-center gap-2">
        <div className={cn("relative w-16 h-16 rounded-2xl border-2 flex items-center justify-center", earned ? s.ring : "border-border")}>
          {earned && <div className={cn("absolute inset-0 blur-md rounded-2xl", s.bg)} />}
          <Icon className={cn("relative h-8 w-8", earned ? s.text : "text-muted-foreground")} />
        </div>
        <div>
          <div className="text-sm font-semibold text-foreground">{badge.name}</div>
          <div className={cn("text-[10px] font-mono uppercase tracking-wider mt-0.5", earned ? s.text : "text-muted-foreground")}>
            {badge.rarity}
          </div>
        </div>
        <p className="text-xs text-muted-foreground line-clamp-2">{badge.description}</p>
      </div>
    </motion.div>
  );
}
