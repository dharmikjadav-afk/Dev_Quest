import { motion } from "framer-motion";
import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

export function StatCard({
  label,
  value,
  hint,
  Icon,
  accent = "cyan",
  delay = 0,
}: {
  label: string;
  value: string | number;
  hint?: string;
  Icon: LucideIcon;
  accent?: "cyan" | "violet" | "amber" | "emerald";
  delay?: number;
}) {
  const colors: Record<string, string> = {
    cyan: "text-primary border-primary/30 bg-primary/5",
    violet: "text-violet-400 border-violet-500/30 bg-violet-500/5",
    amber: "text-amber-400 border-amber-500/30 bg-amber-500/5",
    emerald: "text-emerald-400 border-emerald-500/30 bg-emerald-500/5",
  };
  const glowMap: Record<string, string> = {
    cyan: "shadow-[0_0_24px_-8px_hsl(187_100%_50%/0.45)]",
    violet: "shadow-[0_0_24px_-8px_hsl(270_92%_65%/0.45)]",
    amber: "shadow-[0_0_24px_-8px_hsl(38_92%_55%/0.45)]",
    emerald: "shadow-[0_0_24px_-8px_hsl(156_72%_50%/0.45)]",
  };
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay }}
      className={cn(
        "relative overflow-hidden rounded-xl border bg-card p-5 transition-all hover:-translate-y-0.5",
        glowMap[accent],
      )}
      data-testid={`card-stat-${label.toLowerCase().replace(/\s/g, "-")}`}
    >
      <div className="flex items-start justify-between">
        <div className="space-y-1.5">
          <div className="text-[10px] font-mono uppercase tracking-[0.18em] text-muted-foreground">{label}</div>
          <div className="text-3xl font-bold font-mono tracking-tight text-foreground">{value}</div>
          {hint && <div className="text-xs text-muted-foreground">{hint}</div>}
        </div>
        <div className={cn("p-2 rounded-lg border", colors[accent])}>
          <Icon className="h-5 w-5" />
        </div>
      </div>
    </motion.div>
  );
}
