import { useMemo } from "react";
import { motion } from "framer-motion";
import type { ActivityDay } from "@/lib/types";
import { cn } from "@/lib/utils";

export function ActivityHeatmap({ days }: { days: ActivityDay[] }) {
  // Group days into weeks (columns of 7) — pad start so first column starts on Sunday
  const { weeks, monthLabels } = useMemo(() => {
    if (days.length === 0) return { weeks: [], monthLabels: [] };
    const firstDate = new Date(days[0]!.date + "T00:00:00");
    const startDow = firstDate.getDay();
    const padded: (ActivityDay | null)[] = [...Array(startDow).fill(null), ...days];
    const weeksArr: (ActivityDay | null)[][] = [];
    for (let i = 0; i < padded.length; i += 7) weeksArr.push(padded.slice(i, i + 7));

    const monthLabelsArr: { col: number; label: string }[] = [];
    let lastMonth = -1;
    weeksArr.forEach((w, col) => {
      const firstActual = w.find((d): d is ActivityDay => !!d);
      if (firstActual) {
        const m = new Date(firstActual.date + "T00:00:00").getMonth();
        if (m !== lastMonth) {
          monthLabelsArr.push({ col, label: new Date(firstActual.date + "T00:00:00").toLocaleString("en-US", { month: "short" }) });
          lastMonth = m;
        }
      }
    });

    return { weeks: weeksArr, monthLabels: monthLabelsArr };
  }, [days]);

  const intensity = (xp: number): string => {
    if (xp === 0) return "bg-muted/40 border-border";
    if (xp < 80) return "bg-primary/15 border-primary/30";
    if (xp < 180) return "bg-primary/40 border-primary/50 shadow-[0_0_6px_-2px_hsl(187_100%_50%/0.6)]";
    if (xp < 280) return "bg-primary/70 border-primary/70 shadow-[0_0_10px_-2px_hsl(187_100%_50%/0.8)]";
    return "bg-primary border-primary shadow-[0_0_14px_-1px_hsl(187_100%_50%)]";
  };

  return (
    <div className="overflow-x-auto scrollbar-thin py-2">
      <div className="inline-flex flex-col gap-1.5 min-w-full">
        <div className="relative h-3 ml-9">
          {monthLabels.map((m) => (
            <span
              key={m.col + m.label}
              className="absolute text-[10px] font-mono text-muted-foreground"
              style={{ left: m.col * 14 }}
            >
              {m.label}
            </span>
          ))}
        </div>
        <div className="flex gap-1.5">
          <div className="flex flex-col gap-1 pt-0.5">
            {["", "Mon", "", "Wed", "", "Fri", ""].map((d, i) => (
              <div key={i} className="h-3 text-[10px] font-mono text-muted-foreground leading-3 w-7">
                {d}
              </div>
            ))}
          </div>
          <div className="flex gap-1">
            {weeks.map((week, wi) => (
              <div key={wi} className="flex flex-col gap-1">
                {Array.from({ length: 7 }).map((_, di) => {
                  const day = week[di];
                  if (!day) return <div key={di} className="h-3 w-3" />;
                  return (
                    <motion.div
                      key={di}
                      initial={{ opacity: 0, scale: 0.6 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ duration: 0.3, delay: wi * 0.005 }}
                      className={cn("h-3 w-3 rounded-sm border", intensity(day.count))}
                      title={`${day.date}: ${day.count} XP`}
                    />
                  );
                })}
              </div>
            ))}
          </div>
        </div>
        <div className="flex items-center gap-2 ml-9 pt-2">
          <span className="text-[10px] font-mono text-muted-foreground">Less</span>
          {[0, 60, 150, 240, 320].map((xp) => (
            <div key={xp} className={cn("h-3 w-3 rounded-sm border", intensity(xp))} />
          ))}
          <span className="text-[10px] font-mono text-muted-foreground">More</span>
        </div>
      </div>
    </div>
  );
}
