import { Link } from "wouter";
import { motion } from "framer-motion";
import { Map, Code2, CheckCircle2, Rocket, ArrowRight, Trophy, Github, Zap, Flame, Sparkles } from "lucide-react";

const STEPS = [
  {
    Icon: Map,
    tag: "Step 01",
    title: "Choose what you want to learn",
    body:
      "Pick a roadmap that interests you. Each one has a clear skill tree that shows you exactly which steps to take and when. No more guessing what to learn next.",
    detail: "Quests take anywhere from 1 to 5 hours. Pick one and dive in.",
  },
  {
    Icon: Code2,
    tag: "Step 02",
    title: "Follow the guide",
    body:
      "Every quest comes with a list of tasks and all the resources you need—like official docs, great tutorials, and sample code. Everything is in one place so you can focus on building.",
    detail: "Check off tasks as you go. We'll save your progress.",
  },
  {
    Icon: CheckCircle2,
    tag: "Step 03",
    title: "Show us what you know",
    body:
      "Once you're done, prove your skills. You can take a quick 5-question quiz or submit a link to a project you built on GitHub. You choose how you want to show off your work.",
    detail: "Both ways give you full XP. Pick the one that fits you best.",
  },
  {
    Icon: Rocket,
    tag: "Step 04",
    title: "Get rewarded",
    body:
      "Earn XP, grow your level, and unlock new badges. As you get better, your title changes to reflect your skills. It's a fun way to track how far you've come.",
    detail: "Just show up tomorrow and keep the momentum going.",
  },
];

export default function HowItWorks() {
  return (
    <div className="relative selection:bg-primary/30">
      {/* HERO SECTION */}
      <section className="relative px-4 sm:px-6 lg:px-8 pt-20 pb-16 overflow-hidden">
        <div className="relative max-w-4xl mx-auto text-center z-10">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-white/[0.08] bg-white/[0.03] text-[10px] font-mono uppercase tracking-[0.2em] text-primary mb-8"
          >
            <Trophy className="h-3 w-3" />
            The process
          </motion.div>
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-4xl sm:text-6xl font-bold tracking-tight mb-6"
          >
            Getting started is easy.
            <br />
            <span className="text-white/40">Here is how it works.</span>
          </motion.h1>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto leading-relaxed font-medium">
            We've broken down the path to becoming a pro developer into four simple steps. No complicated systems, just a clear loop that helps you learn and grow every day.
          </p>
        </div>
      </section>

      {/* STEPS LIST */}
      <section className="px-4 sm:px-6 lg:px-8 pb-32">
        <div className="max-w-4xl mx-auto space-y-6">
          {STEPS.map((s, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: i * 0.1 }}
              className="relative p-8 rounded-[2rem] border border-white/[0.05] bg-white/[0.02] hover:bg-white/[0.04] transition-all group"
            >
              <div className="flex flex-col md:flex-row items-start gap-8">
                <div className="w-14 h-14 rounded-2xl bg-primary/10 border border-primary/20 flex items-center justify-center shrink-0">
                  <s.Icon className="h-6 w-6 text-primary" />
                </div>
                <div>
                  <div className="text-[10px] font-mono uppercase tracking-[0.3em] text-primary/60 mb-2">{s.tag}</div>
                  <h3 className="text-2xl font-bold mb-4 tracking-tight">{s.title}</h3>
                  <p className="text-muted-foreground leading-relaxed font-medium mb-6">{s.body}</p>
                  <div className="inline-flex px-4 py-2 rounded-xl bg-white/[0.03] border border-white/[0.05] text-xs font-medium text-white/60">
                    {s.detail}
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* PROOF MODES */}
      <section className="px-4 sm:px-6 lg:px-8 pb-32">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold tracking-tight">Two ways to prove your skills</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <ProofCard
              Icon={Sparkles}
              title="Take a quick quiz"
              body="Answer 5 questions about what you just learned. If you get 70% or more, you pass and claim your XP. It's fast and focuses on the key concepts."
            />
            <ProofCard
              Icon={Github}
              title="Share your work"
              body="If you built a project, just share the GitHub link with us. It's a great way to build up your real-world portfolio as you learn."
            />
          </div>
        </div>
      </section>

      {/* PAYOFF */}
      <section className="px-4 sm:px-6 lg:px-8 pb-32">
        <div className="max-w-5xl mx-auto rounded-[2.5rem] border border-white/[0.03] bg-white/[0.01] p-12 sm:p-20 text-center relative overflow-hidden group">
          <div className="absolute inset-0 bg-grid opacity-10" />
          <div className="relative z-10">
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight mb-12">What you get for your hard work</h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-12">
              <RewardItem Icon={Zap} title="XP" body="Earn 80 to 250 XP per quest and climb 50 levels." />
              <RewardItem Icon={Flame} title="Streaks" body="Keep your momentum going with a daily counter." />
              <RewardItem Icon={Trophy} title="Badges" body="Unlock rare badges and grow your professional title." />
            </div>
          </div>
        </div>
      </section>

      {/* FINAL CTA */}
      <section className="px-4 sm:px-6 lg:px-8 pb-32 text-center">
        <h2 className="text-4xl font-bold tracking-tight mb-6">Ready to run the loop?</h2>
        <p className="text-muted-foreground font-medium text-lg mb-10 max-w-md mx-auto">
          Your first bit of XP is just one quest away. Jump in and see how much you can learn today.
        </p>
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
          <Link
            href="/register"
            className="inline-flex items-center gap-2 h-14 px-10 rounded-full bg-primary text-primary-foreground font-bold transition-all hover:scale-105 active:scale-[0.98] shadow-2xl shadow-primary/20"
          >
            Start for free
            <ArrowRight className="h-4 w-4" />
          </Link>
          <Link
            href="/explore"
            className="inline-flex items-center gap-2 h-14 px-10 rounded-full border border-white/[0.1] bg-white/[0.02] text-foreground font-bold transition-all hover:bg-white/[0.05] active:scale-[0.98]"
          >
            Browse roadmaps
          </Link>
        </div>
      </section>
    </div>
  );
}

function ProofCard({ Icon, title, body }: { Icon: any; title: string; body: string }) {
  return (
    <div className="p-8 rounded-[2rem] border border-white/[0.05] bg-white/[0.02] hover:bg-white/[0.04] transition-all">
      <div className="w-12 h-12 rounded-2xl bg-primary/10 flex items-center justify-center mb-6">
        <Icon className="h-6 w-6 text-primary" />
      </div>
      <h3 className="text-xl font-bold mb-4">{title}</h3>
      <p className="text-muted-foreground font-medium leading-relaxed text-sm">{body}</p>
    </div>
  );
}

function RewardItem({ Icon, title, body }: { Icon: any; title: string; body: string }) {
  return (
    <div className="flex flex-col items-center">
      <div className="w-14 h-14 rounded-2xl bg-white/[0.03] border border-white/[0.05] flex items-center justify-center mb-4">
        <Icon className="h-6 w-6 text-primary" />
      </div>
      <h4 className="text-lg font-bold mb-1">{title}</h4>
      <p className="text-xs text-muted-foreground font-medium">{body}</p>
    </div>
  );
}
