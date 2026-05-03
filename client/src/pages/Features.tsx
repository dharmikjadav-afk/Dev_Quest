import { Link } from "wouter";
import { motion } from "framer-motion";
import {
  Map,
  Zap,
  Flame,
  Trophy,
  Sparkles,
  ArrowRight,
  Award,
  CalendarCheck,
  Target,
} from "lucide-react";

export default function Features() {
  return (
    <div className="relative selection:bg-primary/30">
      {/* HERO SECTION */}
      <section className="relative px-4 sm:px-6 lg:px-8 pt-24 pb-20 overflow-hidden">
        <div className="relative max-w-4xl mx-auto text-center z-10">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-white/[0.08] bg-white/[0.03] text-[10px] font-mono uppercase tracking-[0.2em] text-primary mb-8"
          >
            <Sparkles className="h-3 w-3" />
            What's inside
          </motion.div>
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-4xl sm:text-6xl font-bold tracking-tight mb-6"
          >
            Built like the games you
            <br />
            <span className="text-white/40">actually finished.</span>
          </motion.h1>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto leading-relaxed font-medium">
            We've taken everything that makes games addictive and applied it to learning. No more boring lectures—just a clear path to mastery.
          </p>
        </div>
      </section>

      {/* FEATURE BENTO GRID */}
      <section className="px-4 sm:px-6 lg:px-8 pb-32">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-6">
          <FeatureBento
            Icon={Map}
            title="Your own skill tree"
            body="See your whole journey from start to finish. Unlock new skills as you go, just like in your favorite RPG."
            span="md:col-span-2"
            delay={0}
          />
          <FeatureBento
            Icon={Zap}
            title="Watch your level grow"
            body="Earn XP for everything you do. Climb through 50 levels as you transform from a beginner to a pro."
            delay={0.1}
          />
          <FeatureBento
            Icon={Flame}
            title="Keep the streak alive"
            body="Consistency is everything. Our daily streak counter helps you stay on track and build a real habit."
            delay={0.2}
          />
          <FeatureBento
            Icon={Trophy}
            title="Show what you built"
            body="Don't just take tests. Submit real code from your GitHub projects to prove you've actually got the skills."
            span="md:col-span-2"
            delay={0.3}
          />
        </div>
      </section>

      {/* DETAIL LIST */}
      <section className="px-4 sm:px-6 lg:px-8 pb-32">
        <div className="max-w-4xl mx-auto space-y-4">
          <FeatureDetail
            Icon={Award}
            tag="Badges"
            title="Collect rare achievements."
            body="Earn special badges for hitting big milestones. Some are easy, some are legendary. Can you find them all?"
          />
          <FeatureDetail
            Icon={CalendarCheck}
            tag="History"
            title="Track your grind."
            body="A simple heatmap shows your progress over the last year. Don't let those squares go gray!"
          />
          <FeatureDetail
            Icon={Target}
            tag="Quizzes"
            title="Test what you've learned."
            body="Quick, fun quizzes at the end of each quest to make sure you really understood the core concepts."
          />
        </div>
      </section>

      {/* FINAL CTA */}
      <section className="px-4 sm:px-6 lg:px-8 pb-32">
        <div className="max-w-4xl mx-auto rounded-[2.5rem] border border-primary/20 bg-gradient-to-b from-primary/[0.05] to-transparent p-12 sm:p-20 text-center relative overflow-hidden group">
          <div className="absolute inset-0 bg-grid opacity-10" />
          <h2 className="text-4xl sm:text-5xl font-bold tracking-tight mb-6 relative z-10">
            Ready to jump in?
          </h2>
          <p className="text-muted-foreground mb-10 max-w-md mx-auto relative z-10 font-medium text-lg">
            Stop overthinking it. Create an account and start your first quest in less than a minute.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 relative z-10">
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
              See the roadmaps
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}

function FeatureBento({
  Icon,
  title,
  body,
  span,
  delay,
}: {
  Icon: React.ComponentType<{ className?: string }>;
  title: string;
  body: string;
  span?: string;
  delay: number;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5, delay }}
      className={`group relative p-8 rounded-[2rem] border border-white/[0.05] bg-white/[0.02] hover:bg-white/[0.04] transition-all duration-300 overflow-hidden ${span ?? ""}`}
    >
      <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-br from-primary/5 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
      <div className="relative z-10">
        <div className="w-12 h-12 rounded-2xl bg-primary/10 border border-primary/20 flex items-center justify-center mb-8 group-hover:scale-110 transition-transform duration-500">
          <Icon className="h-6 w-6 text-primary" />
        </div>
        <h3 className="text-2xl font-bold mb-4 tracking-tight">{title}</h3>
        <p className="text-muted-foreground leading-relaxed text-sm font-medium">{body}</p>
      </div>
    </motion.div>
  );
}

function FeatureDetail({
  Icon,
  tag,
  title,
  body,
}: {
  Icon: React.ComponentType<{ className?: string }>;
  tag: string;
  title: string;
  body: string;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, x: -10 }}
      whileInView={{ opacity: 1, x: 0 }}
      viewport={{ once: true }}
      className="flex items-center gap-8 p-8 rounded-3xl border border-white/[0.03] bg-white/[0.01] hover:bg-white/[0.02] transition-colors group"
    >
      <div className="flex-shrink-0 w-14 h-14 rounded-2xl bg-white/[0.03] border border-white/[0.05] flex items-center justify-center group-hover:border-primary/20 transition-colors">
        <Icon className="h-6 w-6 text-white/40 group-hover:text-primary transition-colors" />
      </div>
      <div>
        <div className="text-[9px] font-mono uppercase tracking-[0.3em] text-primary/60 mb-1">{tag}</div>
        <h3 className="text-xl font-bold tracking-tight mb-1">{title}</h3>
        <p className="text-sm text-muted-foreground font-medium">{body}</p>
      </div>
    </motion.div>
  );
}
