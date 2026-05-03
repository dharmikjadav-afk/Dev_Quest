import { Link, useLocation } from "wouter";
import { motion } from "framer-motion";
import { Terminal, ArrowRight, Mail } from "lucide-react";
import { useState } from "react";
import { supabase } from "@/lib/supabase";
import { useToast } from "@/hooks/use-toast";

export function AuthPage({ mode: initialMode }: { mode: "login" | "register" | "forgot-password" }) {
  const [mode, setMode] = useState<"login" | "register" | "forgot-password">(initialMode);
  const [, setLocation] = useLocation();
  const [submitting, setSubmitting] = useState(false);
  const [verificationSent, setVerificationSent] = useState(false);
  const { toast } = useToast();

  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSubmitting(true);

    const formData = new FormData(e.currentTarget);
    const email = formData.get("email") as string;
    const password = formData.get("password") as string;
    const username = formData.get("username") as string;

    try {
      if (mode === "register") {
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: { username },
            emailRedirectTo: `${window.location.origin}/dashboard`,
          },
        });
        
        if (error) throw error;

        if (data.user && !data.session) {
          setVerificationSent(true);
          toast({
            title: "Verification Email Sent! 📧",
            description: "Please check your inbox and verify your email address to continue.",
          });
          return;
        }

        toast({
          title: "Account Created! 🚀",
          description: "Welcome! We're glad you're here.",
        });
        setLocation("/dashboard");
      } else if (mode === "login") {
        const { error } = await supabase.auth.signInWithPassword({
          email,
          password,
        });
        if (error) throw error;
        toast({
          title: "Welcome Back! 👋",
          description: "Ready to keep building?",
        });
        setLocation("/dashboard");
      } else if (mode === "forgot-password") {
        const { error } = await supabase.auth.resetPasswordForEmail(email, {
          redirectTo: `${window.location.origin}/reset-password`,
        });
        if (error) throw error;
        setVerificationSent(true);
        toast({
          title: "Reset Link Sent! 🔑",
          description: "Check your email for the password reset link.",
        });
      }
    } catch (err: any) {
      toast({
        variant: "destructive",
        title: "Something went wrong",
        description: err.message || "Please check your details and try again.",
      });
    } finally {
      setSubmitting(false);
    }
  };

  const isRegister = mode === "register";
  const isForgot = mode === "forgot-password";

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
        <Link href="/" className="flex items-center justify-center gap-3 mb-10 group">
          <div className="w-10 h-10 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center group-hover:scale-110 transition-transform duration-500">
            <Terminal className="h-5 w-5 text-primary" />
          </div>
          <div className="text-xl font-bold tracking-tight text-white/90">
            Dev<span className="text-primary">Quest</span>
          </div>
        </Link>

        <div className="rounded-[2.5rem] border border-white/[0.05] bg-white/[0.02] backdrop-blur-2xl p-10 shadow-2xl">
          {verificationSent ? (
            <div className="text-center py-6">
              <div className="w-16 h-16 rounded-2xl bg-primary/10 border border-primary/20 flex items-center justify-center mx-auto mb-6">
                <Mail className="h-8 w-8 text-primary animate-pulse" />
              </div>
              <h2 className="text-2xl font-bold mb-4">{isForgot ? "Reset link sent" : "Check your email"}</h2>
              <p className="text-muted-foreground font-medium leading-relaxed">
                {isForgot 
                  ? "We've sent a password reset link to your email address. Follow the link to choose a new password."
                  : "We've sent a verification link to your email address. Please click the link to verify your account and start your journey."}
              </p>
              <button 
                onClick={() => {
                  setVerificationSent(false);
                  setMode("login");
                }}
                className="mt-8 text-sm font-bold text-primary hover:underline"
              >
                Back to sign in
              </button>
            </div>
          ) : (
            <>
              <div className="mb-10">
                <div className="text-[10px] font-mono uppercase tracking-[0.3em] text-primary mb-2">
                  {isForgot ? "Security" : isRegister ? "Join us" : "Welcome back"}
                </div>
                <h1 className="text-3xl font-bold tracking-tight mb-2">
                  {isForgot ? "Reset password" : isRegister ? "Create your account" : "Sign in to your account"}
                </h1>
                <p className="text-sm text-muted-foreground font-medium">
                  {isForgot
                    ? "Enter your email and we'll send you a link to reset your password."
                    : isRegister
                    ? "Join thousands of builders learning by doing."
                    : "Good to see you again. Let's keep learning."}
                </p>
              </div>

              <form onSubmit={onSubmit} className="space-y-6">
                {isRegister && (
                  <Field label="Username" placeholder="your_name" type="text" name="username" />
                )}
                <Field label="Email address" placeholder="you@example.com" type="email" name="email" />
                {!isForgot && (
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <div className="text-[10px] font-mono uppercase tracking-[0.2em] text-muted-foreground/60 ml-1">Password</div>
                      {!isRegister && (
                        <button 
                          type="button"
                          onClick={() => setMode("forgot-password")}
                          className="text-[10px] font-bold text-primary/60 hover:text-primary transition-colors uppercase tracking-wider"
                        >
                          Forgot?
                        </button>
                      )}
                    </div>
                    <input
                      name="password"
                      type="password"
                      placeholder="••••••••"
                      required
                      className="w-full h-12 px-5 rounded-2xl bg-white/[0.02] border border-white/[0.05] text-sm font-medium focus:outline-none focus:border-primary/40 transition-colors"
                    />
                  </div>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full h-14 rounded-2xl bg-primary text-primary-foreground font-bold inline-flex items-center justify-center gap-2 hover:opacity-90 transition-all active:scale-[0.98] shadow-2xl shadow-primary/20 disabled:opacity-60"
                >
                  {submitting ? "Processing..." : isForgot ? "Send reset link" : isRegister ? "Create account" : "Sign in"}
                  {!submitting && <ArrowRight className="h-4 w-4" />}
                </button>
              </form>

              <div className="mt-8 pt-8 border-t border-white/[0.05] text-center text-sm">
                {isForgot ? (
                  <button 
                    onClick={() => setMode("login")}
                    className="text-primary hover:underline font-bold"
                  >
                    Back to sign in
                  </button>
                ) : isRegister ? (
                  <span className="text-muted-foreground font-medium">
                    Already have an account?{" "}
                    <button 
                      onClick={() => setMode("login")}
                      className="text-primary hover:underline font-bold"
                    >
                      Sign in
                    </button>
                  </span>
                ) : (
                  <span className="text-muted-foreground font-medium">
                    New here?{" "}
                    <button 
                      onClick={() => setMode("register")}
                      className="text-primary hover:underline font-bold"
                    >
                      Create an account
                    </button>
                  </span>
                )}
              </div>
            </>
          )}
        </div>

        <p className="text-center text-[10px] text-muted-foreground/40 mt-10 font-mono uppercase tracking-widest">
          Your data is secure and private.
        </p>
      </motion.div>
    </div>
  );
}

function Field({
  label,
  placeholder,
  type,
  name,
}: {
  label: string;
  placeholder: string;
  type: string;
  name: string;
}) {
  return (
    <div className="space-y-2">
      <div className="text-[10px] font-mono uppercase tracking-[0.2em] text-muted-foreground/60 ml-1">{label}</div>
      <input
        name={name}
        type={type}
        placeholder={placeholder}
        required
        className="w-full h-12 px-5 rounded-2xl bg-white/[0.02] border border-white/[0.05] text-sm font-medium focus:outline-none focus:border-primary/40 transition-colors"
      />
    </div>
  );
}
