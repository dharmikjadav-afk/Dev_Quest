import { Link } from "wouter";
import { motion } from "framer-motion";
import { Home, Compass, AlertTriangle } from "lucide-react";

export default function NotFound() {
  return (
    <div className="min-h-screen w-full flex items-center justify-center px-4 relative overflow-hidden">
      <div className="absolute inset-0 bg-grid opacity-20 [mask-image:radial-gradient(ellipse_60%_50%_at_50%_50%,black_20%,transparent_80%)]" />
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="relative text-center max-w-md"
      >
        <div className="inline-flex items-center justify-center w-20 h-20 rounded-2xl border border-amber-500/30 bg-amber-500/5 mb-6">
          <AlertTriangle className="h-10 w-10 text-amber-400" />
        </div>
        <div className="text-[10px] font-mono uppercase tracking-[0.3em] text-primary mb-2">
          Quest Not Found
        </div>
        <h1 className="text-7xl font-bold font-mono text-glow tracking-tight mb-3">404</h1>
        <p className="text-muted-foreground mb-8">
          The path you sought has fallen off the map. Return to known territory.
        </p>
        <div className="flex flex-col sm:flex-row gap-2 justify-center">
          <Link
            href="/dashboard"
            className="inline-flex items-center justify-center gap-2 h-11 px-5 rounded-lg bg-primary text-primary-foreground font-semibold hover:bg-primary/90 transition-colors"
            data-testid="link-404-dashboard"
          >
            <Home className="h-4 w-4" />
            Dashboard
          </Link>
          <Link
            href="/roadmaps"
            className="inline-flex items-center justify-center gap-2 h-11 px-5 rounded-lg border border-border bg-card font-semibold hover:border-primary/50 transition-colors"
            data-testid="link-404-roadmaps"
          >
            <Compass className="h-4 w-4" />
            Browse roadmaps
          </Link>
        </div>
      </motion.div>
    </div>
  );
}
