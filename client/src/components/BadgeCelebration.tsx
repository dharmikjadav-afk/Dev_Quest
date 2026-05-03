import React, { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Confetti from "react-confetti";
import { useWindowSize } from "react-use";
import { Award, Star, Zap, Trophy, ShieldCheck } from "lucide-react";
import { cn } from "@/lib/utils";

interface BadgeCelebrationProps {
  badge: {
    name: string;
    icon_key?: string;
    description?: string;
  };
  onClose: () => void;
}

const icons: Record<string, any> = {
  Award, Star, Zap, Trophy, ShieldCheck
};

export function BadgeCelebration({ badge, onClose }: BadgeCelebrationProps) {
  const { width, height } = useWindowSize();
  const Icon = icons[badge.icon_key || "Award"] || Award;
  const [show, setShow] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setShow(false);
      setTimeout(onClose, 500);
    }, 5000);
    return () => clearTimeout(timer);
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center pointer-events-none">
      <Confetti
        width={width}
        height={height}
        numberOfPieces={200}
        recycle={false}
        colors={["#06b6d4", "#8b5cf6", "#ec4899", "#10b981"]}
      />
      
      <AnimatePresence>
        {show && (
          <motion.div
            initial={{ scale: 0.5, opacity: 0, y: 40 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 1.2, opacity: 0, y: -40 }}
            className="pointer-events-auto relative p-1 px-1 rounded-[2.5rem] bg-gradient-to-br from-primary via-fuchsia-500 to-violet-500 shadow-2xl shadow-primary/40"
          >
            <div className="bg-background rounded-[2.4rem] p-10 flex flex-col items-center text-center max-w-sm">
              <div className="relative mb-6">
                <motion.div 
                  animate={{ rotate: [0, 10, -10, 10, 0] }}
                  transition={{ duration: 2, repeat: Infinity }}
                  className="w-24 h-24 rounded-3xl bg-primary/10 border-2 border-primary/20 flex items-center justify-center"
                >
                  <Icon className="h-12 w-12 text-primary" />
                </motion.div>
                <div className="absolute -top-2 -right-2 w-8 h-8 rounded-full bg-amber-400 flex items-center justify-center shadow-lg">
                  <Star className="h-4 w-4 text-amber-900 fill-amber-900" />
                </div>
              </div>

              <div className="space-y-2">
                <div className="text-[10px] font-bold uppercase tracking-[0.3em] text-primary">Badge Unlocked</div>
                <h2 className="text-3xl font-black tracking-tighter text-white">{badge.name}</h2>
                <p className="text-sm text-white/40 font-medium leading-relaxed mt-2">{badge.description}</p>
              </div>

              <button 
                onClick={() => setShow(false)}
                className="mt-8 h-10 px-6 rounded-xl bg-white/5 border border-white/10 text-xs font-bold uppercase tracking-widest hover:bg-white/10 transition-colors"
              >
                Dismiss
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
