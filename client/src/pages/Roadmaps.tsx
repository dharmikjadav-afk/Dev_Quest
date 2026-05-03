import { Link } from "wouter";
import { motion } from "framer-motion";
import * as Icons from "lucide-react";
import { useRoadmaps, useCurrentUser } from "@/lib/queries";
import { ArrowRight, Sparkles, Zap, MapIcon } from "lucide-react";
import { cn } from "@/lib/utils";

export default function Roadmaps() {
  const { data: roadmaps, isLoading } = useRoadmaps();
  const { data: user } = useCurrentUser();

  return (
    <div className="space-y-10 selection:bg-primary/30 pb-20">
      {/* HEADER SECTION */}
      <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-8">
        <div className="flex-1">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-white/[0.08] bg-white/[0.03] text-[9px] font-bold uppercase tracking-[0.2em] text-primary/80 mb-6">
            <MapIcon className="h-3 w-3" />
            Curriculum
          </div>
          <h1 className="text-4xl font-bold tracking-tight mb-3">Roadmaps</h1>
          <p className="text-muted-foreground font-medium max-w-lg leading-relaxed">
            Choose your next mission. Each path is a hand-picked journey designed to help you master real-world tech.
          </p>
        </div>
        
        <Link
          href="/generate"
          className="flex-shrink-0 inline-flex items-center gap-2 h-12 px-8 rounded-full bg-primary text-primary-foreground font-bold hover:scale-105 transition-all shadow-xl shadow-primary/20"
          data-testid="link-generate-roadmap"
        >
          <Sparkles className="h-4 w-4" />
          Create custom path
        </Link>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-64 rounded-[2rem] bg-white/[0.02] border border-white/[0.05] animate-pulse" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {roadmaps?.map((rm, i) => {
            const Icon = (Icons as unknown as Record<string, Icons.LucideIcon>)[rm.iconKey] ?? Icons.Map;
            const totalXp = rm.totalXp ?? 0;
            const totalQuests = rm.totalQuests ?? 0;
            const completedCount = user?.completedQuestIds.filter((id) => rm.questIds.includes(id)).length ?? 0;
            const pct = totalQuests === 0 ? 0 : (completedCount / totalQuests) * 100;

            return (
              <motion.div
                key={rm.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: i * 0.05 }}
              >
                <Link
                  href={`/roadmaps/${rm.slug}`}
                  className="group relative block p-8 rounded-[2rem] border border-white/[0.05] bg-white/[0.02] hover:bg-white/[0.04] transition-all h-full overflow-hidden"
                  data-testid={`card-roadmap-${rm.slug}`}
                >
                  <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-br from-primary/5 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                  
                  <div className="relative z-10 flex flex-col h-full">
                    <div className="flex items-center justify-between mb-8">
                      <div className="w-12 h-12 rounded-2xl bg-white/[0.03] border border-white/[0.05] flex items-center justify-center group-hover:border-primary/20 transition-colors">
                        <Icon className="h-6 w-6 text-white/40 group-hover:text-primary transition-colors" />
                      </div>
                      <div className="flex items-center gap-2">
                        {rm.isCustom && (
                          <span className="text-[8px] font-bold uppercase tracking-widest bg-violet-500/10 text-violet-300 px-2 py-1 rounded border border-violet-500/20">
                            Custom
                          </span>
                        )}
                        <span className="text-[8px] font-bold uppercase tracking-widest bg-white/[0.03] text-white/40 px-2 py-1 rounded border border-white/[0.05]">
                          {rm.difficulty}
                        </span>
                      </div>
                    </div>

                    <h2 className="text-2xl font-bold tracking-tight mb-4 group-hover:text-primary transition-colors">{rm.title}</h2>
                    <p className="text-sm text-muted-foreground font-medium leading-relaxed mb-10 line-clamp-2">
                      {rm.description}
                    </p>

                    <div className="mt-auto space-y-3">
                      <div className="flex justify-between items-end">
                        <div className="text-[10px] font-bold uppercase tracking-widest text-white/40">{completedCount}/{totalQuests} quests done</div>
                        <div className="text-[10px] font-bold uppercase tracking-widest text-primary">{Math.round(pct)}%</div>
                      </div>
                      <div className="h-1 bg-white/[0.03] rounded-full overflow-hidden">
                        <motion.div 
                          className="h-full bg-primary"
                          initial={{ width: 0 }}
                          animate={{ width: `${pct}%` }}
                          transition={{ duration: 1, delay: i * 0.1 }}
                        />
                      </div>
                    </div>

                    <div className="mt-8 pt-8 border-t border-white/[0.05] flex items-center justify-between">
                      <div className="flex items-center gap-4">
                        <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-widest text-white/40">
                          <Icons.Clock className="h-3 w-3" />
                          {rm.estimatedHours}H
                        </div>
                        <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-widest text-primary/80">
                          <Zap className="h-3 w-3" />
                          {totalXp.toLocaleString()} XP
                        </div>
                      </div>
                      <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest text-primary group-hover:gap-3 transition-all">
                        View <ArrowRight className="h-3 w-3" />
                      </div>
                    </div>
                  </div>
                </Link>
              </motion.div>
            );
          })}
        </div>
      )}
    </div>
  );
}
