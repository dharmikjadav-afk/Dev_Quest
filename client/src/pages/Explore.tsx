import { Link } from "wouter";
import { motion } from "framer-motion";
import { ArrowRight, Map, Zap, Clock, Sparkles } from "lucide-react";
import { allRoadmapsList, allQuests } from "@/lib/mockData";

export default function Explore() {
  const totalQuests = allQuests.length;
  const totalXp = allQuests.reduce((s, q) => s + q.xpReward, 0);
  const totalHours = Math.round(allQuests.reduce((s, q) => s + q.estimatedMinutes, 0) / 60);

  return (
    <div className="relative selection:bg-primary/30 pb-32">
      {/* HERO */}
      <section className="relative px-4 sm:px-6 lg:px-8 pt-20 pb-16 overflow-hidden">
        <div className="relative max-w-4xl mx-auto text-center z-10">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-white/[0.08] bg-white/[0.03] text-[10px] font-mono uppercase tracking-[0.2em] text-primary mb-8"
          >
            <Map className="h-3 w-3" />
            Pick your path
          </motion.div>
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-4xl sm:text-6xl font-bold tracking-tight mb-6"
          >
            Three paths to start with.
            <br />
            <span className="text-white/40">More coming soon.</span>
          </motion.h1>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto leading-relaxed font-medium">
            Each roadmap is built to take you from "I don't know where to start" to "I can build this myself." Follow the steps and see for yourself.
          </p>
        </div>
      </section>

      {/* STATS STRIP */}
      <section className="px-4 sm:px-6 lg:px-8 pb-20">
        <div className="max-w-4xl mx-auto grid grid-cols-3 gap-px bg-white/[0.05] rounded-3xl overflow-hidden border border-white/[0.05]">
          {[
            { v: `${totalQuests}`, l: "Hand-picked Quests" },
            { v: `${totalXp.toLocaleString()}`, l: "XP to earn" },
            { v: `${totalHours}h`, l: "Learning time" },
          ].map((s, i) => (
            <div key={i} className="bg-card/40 p-6 text-center backdrop-blur-sm">
              <div className="text-xl font-bold tracking-tighter text-primary mb-0.5">{s.v}</div>
              <div className="text-[9px] font-mono uppercase tracking-[0.2em] text-muted-foreground">{s.l}</div>
            </div>
          ))}
        </div>
      </section>

      {/* ROADMAP CARDS */}
      <section className="px-4 sm:px-6 lg:px-8 pb-24">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-6">
          {allRoadmapsList.map((rm, i) => {
            const quests = rm.questIds
              .map((id) => allQuests.find((q) => q.id === id))
              .filter((q): q is NonNullable<typeof q> => !!q);
            const totalXpRm = quests.reduce((s, q) => s + q.xpReward, 0);
            const totalHrsRm = Math.round(quests.reduce((s, q) => s + q.estimatedMinutes, 0) / 60);

            return (
              <motion.div
                key={rm.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: i * 0.1 }}
              >
                <Link
                  href="/register"
                  className="group relative block p-8 rounded-[2rem] border border-white/[0.05] bg-white/[0.02] hover:bg-white/[0.04] transition-all duration-300 h-full overflow-hidden"
                >
                  <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-br from-primary/5 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                  
                  <div className="relative z-10 flex flex-col h-full">
                    <div className="text-[10px] font-mono uppercase tracking-[0.3em] text-primary/60 mb-8">{rm.difficulty}</div>
                    <h3 className="text-2xl font-bold mb-4 tracking-tight group-hover:text-primary transition-colors">{rm.title}</h3>
                    <p className="text-muted-foreground leading-relaxed text-sm font-medium mb-12">{rm.description}</p>

                    <div className="mt-auto grid grid-cols-3 gap-4 pt-6 border-t border-white/[0.05]">
                      <StatItem v={`${quests.length}`} l="Quests" />
                      <StatItem v={`${totalXpRm.toLocaleString()}`} l="XP" />
                      <StatItem v={`${totalHrsRm}h`} l="Time" />
                    </div>

                    <div className="mt-8 inline-flex items-center gap-2 text-xs font-bold text-primary group-hover:gap-3 transition-all">
                      See the quests <ArrowRight className="h-3 w-3" />
                    </div>
                  </div>
                </Link>
              </motion.div>
            );
          })}
        </div>
      </section>

      {/* CUSTOM ROADMAP CTA */}
      <section className="px-4 sm:px-6 lg:px-8 pb-32">
        <div className="max-w-5xl mx-auto rounded-[2.5rem] border border-violet-500/20 bg-gradient-to-br from-violet-500/[0.03] via-transparent to-transparent p-12 sm:p-16 relative overflow-hidden group">
          <div className="absolute inset-0 bg-grid opacity-10" />
          <div className="relative z-10 flex flex-col md:flex-row items-center gap-12">
            <div className="flex-1 text-center md:text-left">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-violet-500/20 bg-violet-500/5 text-[10px] font-mono uppercase tracking-[0.2em] text-violet-300 mb-6">
                <Sparkles className="h-3 w-3" />
                Want something custom?
              </div>
              <h2 className="text-3xl sm:text-4xl font-bold tracking-tight mb-4">
                Tell us what you want to learn.
              </h2>
              <p className="text-muted-foreground font-medium">
                Describe your goal in simple words. We'll put together a custom path just for you, using the best quests in our library.
              </p>
            </div>
            <Link
              href="/register"
              className="flex-shrink-0 inline-flex items-center gap-2 h-14 px-10 rounded-full bg-gradient-to-r from-violet-600 to-violet-400 text-white font-bold hover:opacity-90 transition-all active:scale-[0.98] shadow-2xl shadow-violet-500/20"
            >
              Try the generator
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* PREVIEW: SAMPLE QUESTS */}
      <section className="px-4 sm:px-6 lg:px-8">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-2xl font-bold tracking-tight">A peek at our quests</h2>
            <div className="h-1 w-12 bg-primary mx-auto mt-4 rounded-full" />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {allQuests.slice(0, 6).map((q, i) => (
              <motion.div
                key={q.id}
                initial={{ opacity: 0, scale: 0.98 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: i * 0.05 }}
                className="p-5 rounded-2xl border border-white/[0.05] bg-white/[0.01] hover:border-primary/20 transition-all group"
              >
                <div className="text-sm font-bold mb-2 group-hover:text-primary transition-colors">{q.title}</div>
                <p className="text-[11px] text-muted-foreground font-medium line-clamp-2 mb-4 leading-relaxed">{q.description}</p>
                <div className="flex items-center gap-4 text-[9px] font-mono uppercase tracking-widest text-muted-foreground/60">
                  <span className="flex items-center gap-1.5 text-primary/80">
                    <Zap className="h-3 w-3" /> {q.xpReward} XP
                  </span>
                  <span className="flex items-center gap-1.5">
                    <Clock className="h-3 w-3" /> {q.estimatedMinutes}m
                  </span>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}

function StatItem({ v, l }: { v: string; l: string }) {
  return (
    <div className="text-center">
      <div className="text-sm font-bold tracking-tighter text-foreground mb-0.5">{v}</div>
      <div className="text-[8px] font-mono uppercase tracking-[0.2em] text-muted-foreground">{l}</div>
    </div>
  );
}
