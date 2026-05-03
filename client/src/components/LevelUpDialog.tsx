import { motion, AnimatePresence } from "framer-motion";
import { Sparkles, X } from "lucide-react";
import { useEffect, useState } from "react";

export function LevelUpDialog({
  open,
  level,
  title,
  onClose,
}: {
  open: boolean;
  level: number;
  title: string;
  onClose: () => void;
}) {
  const [particles, setParticles] = useState<{ id: number; x: number; y: number; r: number }[]>([]);

  useEffect(() => {
    if (open) {
      setParticles(
        Array.from({ length: 36 }).map((_, i) => ({
          id: i,
          x: 50 + (Math.random() - 0.5) * 100,
          y: 50 + (Math.random() - 0.5) * 100,
          r: Math.random() * 2 + 1,
        })),
      );
    }
  }, [open]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-md p-4"
          onClick={onClose}
          data-testid="dialog-level-up"
        >
          <motion.div
            initial={{ scale: 0.7, opacity: 0, rotateX: -20 }}
            animate={{ scale: 1, opacity: 1, rotateX: 0 }}
            exit={{ scale: 0.85, opacity: 0 }}
            transition={{ type: "spring", stiffness: 240, damping: 22 }}
            className="relative w-full max-w-md rounded-3xl border border-primary/40 bg-gradient-to-br from-card via-card to-primary/5 p-8 ring-glow"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={onClose}
              className="absolute top-4 right-4 p-1.5 rounded-md text-muted-foreground hover:bg-secondary"
              data-testid="button-close-level-up"
              aria-label="Close"
            >
              <X className="h-4 w-4" />
            </button>

            {/* Particle burst */}
            <div className="absolute inset-0 pointer-events-none overflow-hidden rounded-3xl">
              {particles.map((p) => (
                <motion.span
                  key={p.id}
                  className="absolute rounded-full bg-primary"
                  initial={{ left: "50%", top: "50%", opacity: 1, scale: 0 }}
                  animate={{ left: `${p.x}%`, top: `${p.y}%`, opacity: 0, scale: 1 }}
                  transition={{ duration: 1.4, delay: 0.1, ease: "easeOut" }}
                  style={{ width: p.r * 4, height: p.r * 4 }}
                />
              ))}
            </div>

            <div className="relative text-center space-y-4">
              <motion.div
                initial={{ scale: 0, rotate: -180 }}
                animate={{ scale: 1, rotate: 0 }}
                transition={{ type: "spring", stiffness: 200, damping: 12, delay: 0.15 }}
                className="mx-auto w-20 h-20 rounded-2xl bg-gradient-to-br from-primary to-cyan-300 flex items-center justify-center shadow-[0_0_48px_hsl(187_100%_50%/0.6)]"
              >
                <Sparkles className="h-10 w-10 text-background" />
              </motion.div>

              <div>
                <div className="text-[10px] font-mono uppercase tracking-[0.3em] text-primary">Level Up</div>
                <h2 className="text-5xl font-bold font-mono text-glow tracking-tight">LV {level}</h2>
                <div className="text-base text-foreground mt-1">{title}</div>
              </div>

              <p className="text-sm text-muted-foreground max-w-xs mx-auto">
                Your skills sharpened. New quests are now within your reach — go claim them.
              </p>

              <button
                onClick={onClose}
                className="w-full mt-2 h-11 rounded-lg bg-primary text-primary-foreground font-semibold hover:bg-primary/90 transition-colors"
                data-testid="button-continue-level-up"
              >
                Continue the journey
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
