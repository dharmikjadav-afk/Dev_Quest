import { Link } from "wouter";
import { motion } from "framer-motion";
import { ArrowRight, Zap, Target, Trophy, Sparkles, Code2, Rocket } from "lucide-react";

export default function Landing() {
  return (
    <div className="relative selection:bg-primary/30">
      {/* HERO */}
      <section className="relative px-4 sm:px-6 lg:px-8 pt-24 pb-20 overflow-hidden">
        <div className="relative max-w-5xl mx-auto text-center z-10">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-white/[0.08] bg-white/[0.03] text-[10px] font-mono uppercase tracking-[0.2em] text-primary mb-8"
          >
            <Rocket className="h-3 w-3" />
            Made for builders
          </motion.div>
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-5xl sm:text-7xl font-bold tracking-tight mb-8 leading-[1.1]"
          >
            Stop watching tutorials.
            <br />
            <span className="text-white/40">Start building for real.</span>
          </motion.h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto leading-relaxed font-medium mb-10">
            DevQuest gives you clear, step-by-step paths to learn the skills that actually matter. No fluff, just hands-on practice and a lot of XP.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              href="/register"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 h-14 px-10 rounded-full bg-primary text-primary-foreground font-bold transition-all hover:scale-105 active:scale-[0.98] shadow-2xl shadow-primary/20"
            >
              Start for free
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/explore"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 h-14 px-10 rounded-full border border-white/[0.1] bg-white/[0.02] text-foreground font-bold transition-all hover:bg-white/[0.05] active:scale-[0.98]"
            >
              See the roadmaps
            </Link>
          </div>
        </div>
      </section>

      {/* QUICK STATS */}
      <section className="px-4 sm:px-6 lg:px-8 pb-32">
        <div className="max-w-4xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-8">
          {[
            { label: "Real Skills", value: "50+" },
            { label: "Active Users", value: "10k+" },
            { label: "Hands-on", value: "100%" },
            { label: "Tutorials", value: "0" },
          ].map((stat, i) => (
            <div key={i} className="text-center">
              <div className="text-2xl font-bold tracking-tighter text-white mb-1">{stat.value}</div>
              <div className="text-[10px] font-mono uppercase tracking-[0.2em] text-muted-foreground">{stat.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* THE FLOW */}
      <section className="px-4 sm:px-6 lg:px-8 pb-32">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-6">
          <LandingCard
            Icon={Target}
            title="Pick a path"
            body="Whether it's Frontend, Backend, or AI, we've mapped out exactly what you need to learn. No more guessing."
            delay={0}
          />
          <LandingCard
            Icon={Code2}
            title="Do the work"
            body="Each step has a small project or a quick quiz. You learn by doing, not just reading."
            delay={0.1}
          />
          <LandingCard
            Icon={Trophy}
            title="Earn your rank"
            body="Get XP, level up, and unlock badges. Watch your progress grow as you master new tech."
            delay={0.2}
          />
        </div>
      </section>

      {/* WHY US */}
      <section className="px-4 sm:px-6 lg:px-8 pb-32">
        <div className="max-w-5xl mx-auto rounded-[2.5rem] border border-white/[0.03] bg-white/[0.01] p-12 sm:p-20 relative overflow-hidden group">
          <div className="absolute inset-0 bg-grid opacity-10" />
          <div className="relative z-10">
            <h2 className="text-3xl sm:text-5xl font-bold tracking-tight mb-8">
              "Finally, a way to learn that doesn't feel like a chore."
            </h2>
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-full bg-primary/20 flex items-center justify-center font-bold text-primary">JD</div>
              <div>
                <div className="text-sm font-bold text-white">James Doe</div>
                <div className="text-xs text-muted-foreground">Self-taught Developer</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FINAL CTA */}
      <section className="px-4 sm:px-6 lg:px-8 pb-32">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-4xl sm:text-5xl font-bold tracking-tight mb-8">
            Ready to become a pro?
          </h2>
          <p className="text-muted-foreground font-medium text-lg mb-12 max-w-lg mx-auto">
            Join thousands of others who are leveling up their careers one quest at a time.
          </p>
          <Link
            href="/register"
            className="inline-flex items-center gap-2 h-16 px-12 rounded-full bg-primary text-primary-foreground font-bold transition-all hover:scale-105 active:scale-[0.98] shadow-2xl shadow-primary/20 text-lg"
          >
            Create your account
            <ArrowRight className="h-5 w-5" />
          </Link>
        </div>
      </section>
    </div>
  );
}

function LandingCard({
  Icon,
  title,
  body,
  delay,
}: {
  Icon: React.ComponentType<{ className?: string }>;
  title: string;
  body: string;
  delay: number;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5, delay }}
      className="group relative p-8 rounded-[2rem] border border-white/[0.05] bg-white/[0.02] hover:bg-white/[0.04] transition-all duration-300 h-full"
    >
      <div className="w-12 h-12 rounded-2xl bg-primary/10 border border-primary/20 flex items-center justify-center mb-8 group-hover:scale-110 transition-transform duration-500">
        <Icon className="h-6 w-6 text-primary" />
      </div>
      <h3 className="text-2xl font-bold mb-4 tracking-tight">{title}</h3>
      <p className="text-muted-foreground leading-relaxed text-sm font-medium">{body}</p>
    </motion.div>
  );
}
