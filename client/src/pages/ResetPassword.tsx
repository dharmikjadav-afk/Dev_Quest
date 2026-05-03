import { useState } from "react";
import { useLocation, Link } from "wouter";
import { motion } from "framer-motion";
import { Terminal, KeyRound, ArrowRight } from "lucide-react";
import { supabase } from "@/lib/supabase";
import { useToast } from "@/hooks/use-toast";

export default function ResetPassword() {
  const [, setLocation] = useLocation();
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const { toast } = useToast();

  const onReset = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!password || password !== confirmPassword) {
      toast({
        variant: "destructive",
        title: "Error",
        description: !password ? "Please enter a new password" : "Passwords do not match",
      });
      return;
    }

    setSubmitting(true);
    try {
      const { error } = await supabase.auth.updateUser({ password });
      if (error) throw error;
      
      toast({
        title: "Success! 🔒",
        description: "Your password has been reset. Please log in with your new password.",
      });
      
      // Sign out and redirect to login
      await supabase.auth.signOut();
      setLocation("/login");
    } catch (err: any) {
      toast({
        variant: "destructive",
        title: "Reset failed",
        description: err.message,
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center px-4 relative overflow-hidden bg-[#030711]">
      <div className="absolute inset-0 bg-grid opacity-20" />
      <div className="absolute -top-32 left-1/2 -translate-x-1/2 w-[600px] h-[600px] rounded-full bg-primary/10 blur-[120px]" />

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="relative w-full max-w-md"
      >
        <div className="flex items-center justify-center gap-3 mb-10 group">
          <div className="w-10 h-10 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center group-hover:scale-110 transition-transform duration-500">
            <Terminal className="h-5 w-5 text-primary" />
          </div>
          <div className="text-xl font-bold tracking-tight text-white/90">
            Dev<span className="text-primary">Quest</span>
          </div>
        </div>

        <div className="rounded-[2.5rem] border border-white/[0.05] bg-white/[0.02] backdrop-blur-2xl p-10 shadow-2xl">
          <div className="mb-10">
            <div className="text-[10px] font-mono uppercase tracking-[0.3em] text-primary mb-2">Security</div>
            <h1 className="text-3xl font-bold tracking-tight mb-2">New password</h1>
            <p className="text-sm text-muted-foreground font-medium">
              Choose a strong password to protect your progress.
            </p>
          </div>

          <form onSubmit={onReset} className="space-y-6">
            <div className="space-y-2">
              <div className="text-[10px] font-mono uppercase tracking-[0.2em] text-muted-foreground/60 ml-1">New Password</div>
              <input
                type="password"
                placeholder="••••••••"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full h-12 px-5 rounded-2xl bg-white/[0.02] border border-white/[0.05] text-sm font-medium focus:outline-none focus:border-primary/40 transition-colors"
              />
            </div>

            <div className="space-y-2">
              <div className="text-[10px] font-mono uppercase tracking-[0.2em] text-muted-foreground/60 ml-1">Confirm Password</div>
              <input
                type="password"
                placeholder="••••••••"
                required
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="w-full h-12 px-5 rounded-2xl bg-white/[0.02] border border-white/[0.05] text-sm font-medium focus:outline-none focus:border-primary/40 transition-colors"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full h-14 rounded-2xl bg-primary text-primary-foreground font-bold inline-flex items-center justify-center gap-2 hover:opacity-90 transition-all active:scale-[0.98] shadow-2xl shadow-primary/20 disabled:opacity-60"
            >
              {submitting ? "Updating..." : "Reset password"}
              {!submitting && <ArrowRight className="h-4 w-4" />}
            </button>
          </form>
        </div>
      </motion.div>
    </div>
  );
}
