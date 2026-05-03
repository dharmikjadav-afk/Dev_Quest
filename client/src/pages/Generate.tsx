import { motion, AnimatePresence } from "framer-motion";
import { useState } from "react";
import { Sparkles, ArrowRight, Loader2, Wand2 } from "lucide-react";
import { useGenerateRoadmap } from "@/lib/queries";
import { useLocation } from "wouter";
import { useToast } from "@/hooks/use-toast";

const SUGGESTIONS = [
  "I want to become an AI engineer who can ship LLM-powered apps",
  "Help me transition from frontend to full-stack with Postgres",
  "Plan my path from junior to senior DevOps engineer on AWS",
  "I want to be a data scientist focused on production ML",
  "Build me a path to becoming a backend engineer at scale",
];

export default function Generate() {
  const [, setLocation] = useLocation();
  const [goal, setGoal] = useState("");
  const generate = useGenerateRoadmap();
  const { toast } = useToast();

  const onGenerate = async (g: string) => {
    const finalGoal = g.trim();
    if (!finalGoal) return;
    
    try {
      const result = await generate.mutateAsync(finalGoal);
      toast({
        title: "Roadmap Assembled! 🗺️",
        description: `Your custom path for "${finalGoal.slice(0, 30)}..." is ready.`,
      });
      setLocation(`/roadmaps/${result.slug}`);
    } catch (e: any) {
      toast({
        variant: "destructive",
        title: "Generation Failed",
        description: e.message || "Failed to generate roadmap.",
      });
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-12 py-10 selection:bg-violet-500/30">
      {/* HEADER */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center"
      >
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-violet-500/20 bg-violet-500/5 text-[9px] font-bold uppercase tracking-[0.2em] text-violet-300/80 mb-6">
          <Wand2 className="h-3 w-3" />
          Roadmap Intelligence
        </div>
        <h1 className="text-4xl sm:text-6xl font-bold tracking-tight mb-6">
          What do you want to <span className="text-violet-400">become</span>?
        </h1>
        <p className="text-muted-foreground font-medium max-w-xl mx-auto leading-relaxed">
          Describe your career goal in your own words. Our engine will scan the library and assemble a custom path tailored to your ambition.
        </p>
      </motion.div>

      {/* GENERATION BOX */}
      <motion.div
        initial={{ opacity: 0, scale: 0.98 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.1 }}
        className="p-8 sm:p-10 rounded-[2.5rem] border border-violet-500/20 bg-violet-500/[0.02] backdrop-blur-3xl relative overflow-hidden group"
      >
        <div className="absolute top-0 right-0 w-[300px] h-[300px] bg-violet-500/10 blur-[100px] rounded-full -translate-y-1/2 translate-x-1/4 pointer-events-none" />
        
        <div className="relative z-10">
          <div className="text-[10px] font-bold uppercase tracking-widest text-violet-300/40 mb-3 ml-1">Your Vision</div>
          <textarea
            value={goal}
            onChange={(e) => setGoal(e.target.value)}
            disabled={generate.isPending}
            placeholder="e.g. I want to build AI-powered apps with Next.js and Python..."
            rows={4}
            className="w-full p-6 rounded-3xl bg-white/[0.02] border border-white/[0.05] text-lg font-medium placeholder:text-white/10 focus:outline-none focus:border-violet-500/40 transition-all resize-none mb-6"
          />

          <button
            onClick={() => onGenerate(goal)}
            disabled={generate.isPending || !goal.trim()}
            className="w-full h-16 rounded-2xl bg-violet-500 text-white font-bold inline-flex items-center justify-center gap-3 hover:scale-[1.02] transition-all active:scale-[0.98] disabled:opacity-50 shadow-2xl shadow-violet-500/20"
          >
            <AnimatePresence mode="wait">
              {generate.isPending ? (
                <motion.div key="loading" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex items-center gap-3">
                  <Loader2 className="h-5 w-5 animate-spin" />
                  Assembling Path...
                </motion.div>
              ) : (
                <motion.div key="cta" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex items-center gap-3">
                  <Sparkles className="h-5 w-5" />
                  Generate Roadmap
                  <ArrowRight className="h-5 w-5" />
                </motion.div>
              )}
            </AnimatePresence>
          </button>

          {generate.isPending && (
            <div className="mt-8 grid grid-cols-2 gap-4">
              {[
                "Analyzing ambition...",
                "Scanning library...",
                "Resolving dependencies...",
                "Finalizing sequence..."
              ].map((step, i) => (
                <motion.div
                  key={step}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.4 }}
                  className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest text-violet-300/40"
                >
                  <div className="w-1 h-1 rounded-full bg-violet-500 animate-pulse" />
                  {step}
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </motion.div>

      {/* SUGGESTIONS */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.3 }}
        className="space-y-6"
      >
        <div className="text-[10px] font-bold uppercase tracking-widest text-white/20 text-center">Inspiration</div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {SUGGESTIONS.map((s, i) => (
            <button
              key={i}
              onClick={() => {
                setGoal(s);
                onGenerate(s);
              }}
              disabled={generate.isPending}
              className="p-5 text-left rounded-2xl border border-white/[0.05] bg-white/[0.01] hover:bg-white/[0.03] hover:border-violet-500/20 transition-all group disabled:opacity-50"
            >
              <div className="flex items-start gap-3">
                <div className="text-violet-400 font-bold group-hover:translate-x-1 transition-transform">▸</div>
                <div className="text-sm font-medium text-white/60 group-hover:text-white transition-colors">{s}</div>
              </div>
            </button>
          ))}
        </div>
      </motion.div>
    </div>
  );
}
