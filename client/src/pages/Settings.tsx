import { motion } from "framer-motion";
import { useState } from "react";
import { useCurrentUser, useUpdateProfile } from "@/lib/queries";
import { User as UserIcon, Bell, Shield, Database, Save, CheckCircle2, Palette, KeyRound, Terminal } from "lucide-react";
import { supabase } from "@/lib/supabase";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";

export default function Settings() {
  const { data: user } = useCurrentUser();
  const update = useUpdateProfile();
  const [username, setUsername] = useState(user?.username ?? "");
  const [email, setEmail] = useState(user?.email ?? "");
  const [saved, setSaved] = useState(false);
  const { toast } = useToast();

  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [submittingPassword, setSubmittingPassword] = useState(false);

  // Sync if user loads later
  if (user && username === "" && email === "") {
    setUsername(user.username);
    setEmail(user.email);
  }

  const onSave = async () => {
    await update.mutateAsync({ username, email });
    setSaved(true);
    setTimeout(() => setSaved(false), 2200);
  };

  const onChangePassword = async () => {
    if (!newPassword || newPassword !== confirmPassword) {
      toast({
        variant: "destructive",
        title: "Error",
        description: !newPassword ? "Please enter a password" : "Passwords do not match",
      });
      return;
    }

    setSubmittingPassword(true);
    try {
      const { error } = await supabase.auth.updateUser({ password: newPassword });
      if (error) throw error;
      toast({
        title: "Success",
        description: "Your password has been updated.",
      });
      setNewPassword("");
      setConfirmPassword("");
    } catch (err: any) {
      toast({
        variant: "destructive",
        title: "Update failed",
        description: err.message,
      });
    } finally {
      setSubmittingPassword(false);
    }
  };

  if (!user) return <SettingsSkeleton />;

  return (
    <div className="space-y-12 selection:bg-primary/30 pb-20">
      {/* HEADER */}
      <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-8">
        <div className="flex-1">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-white/[0.08] bg-white/[0.03] text-[9px] font-bold uppercase tracking-[0.2em] text-primary/80 mb-6">
            <Terminal className="h-3 w-3" />
            System Control
          </div>
          <h1 className="text-4xl font-bold tracking-tight mb-3">Settings</h1>
          <p className="text-muted-foreground font-medium max-w-lg leading-relaxed">
            Manage your digital identity, security protocols, and interface preferences.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-8">
        {/* PROFILE SECTION */}
        <EliteSection title="Identity" icon={UserIcon}>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <EliteField 
              label="Callsign" 
              value={username} 
              onChange={setUsername} 
              placeholder="your_name" 
              testId="input-settings-username" 
            />
            <EliteField 
              label="Email Address" 
              value={email} 
              onChange={setEmail} 
              type="email" 
              placeholder="you@example.com" 
              testId="input-settings-email" 
            />
          </div>
          <div className="mt-8 flex items-center gap-3">
            <button
              onClick={onSave}
              disabled={update.isPending}
              className="inline-flex items-center gap-2 h-12 px-8 rounded-full bg-primary text-primary-foreground font-bold hover:scale-105 transition-all shadow-xl shadow-primary/20 disabled:opacity-60"
              data-testid="button-save-profile"
            >
              {saved ? <CheckCircle2 className="h-4 w-4" /> : <Save className="h-4 w-4" />}
              {saved ? "Changes Saved" : update.isPending ? "Saving..." : "Save Identity"}
            </button>
          </div>
        </EliteSection>

        {/* SECURITY SECTION */}
        <EliteSection title="Security" icon={Shield}>
          <div className="space-y-8">
            <EliteToggle label="Two-factor auth" hint="Additional security layer for your account" locked />
            <EliteToggle label="Session persistence" hint="Keep me signed in for 30 days" defaultOn />
            
            <div className="pt-8 border-t border-white/[0.05]">
              <h3 className="text-sm font-bold mb-6 flex items-center gap-2 text-white/90">
                <KeyRound className="h-4 w-4 text-primary" />
                Update Credentials
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <EliteField 
                  label="New Password" 
                  placeholder="••••••••" 
                  type="password" 
                  value={newPassword} 
                  onChange={setNewPassword} 
                  testId="input-settings-password" 
                />
                <EliteField 
                  label="Confirm Password" 
                  placeholder="••••••••" 
                  type="password" 
                  value={confirmPassword} 
                  onChange={setConfirmPassword} 
                  testId="input-settings-confirm-password" 
                />
              </div>
              <button
                onClick={onChangePassword}
                disabled={submittingPassword}
                className="mt-6 inline-flex items-center gap-2 h-12 px-8 rounded-full bg-white/[0.03] border border-white/[0.05] text-sm font-bold hover:bg-white/[0.05] transition-all disabled:opacity-50"
              >
                {submittingPassword ? "Processing..." : "Update password"}
              </button>
            </div>
          </div>
        </EliteSection>

        {/* PREFERENCES */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <EliteSection title="Interface" icon={Palette}>
            <div className="space-y-6">
              <EliteToggle label="Cinema mode" hint="Premium animations and transitions" defaultOn />
              <EliteToggle label="Developer font" hint="Use JetBrains Mono for code blocks" defaultOn />
              <EliteToggle label="High contrast" hint="Sharpen text and borders" />
            </div>
          </EliteSection>

          <EliteSection title="Alerts" icon={Bell}>
            <div className="space-y-6">
              <EliteToggle label="Quest reminders" hint="Daily alerts for active missions" defaultOn />
              <EliteToggle label="XP digests" hint="Weekly summary of your progress" defaultOn />
              <EliteToggle label="Rank shifts" hint="Notify me when I move up/down" />
            </div>
          </EliteSection>
        </div>

        {/* DATA MANAGEMENT */}
        <EliteSection title="Account Persistence" icon={Database}>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
            <div>
              <div className="text-sm font-bold text-white/90">Deactivate Account</div>
              <div className="text-xs text-white/40 mt-1 leading-relaxed max-w-sm">
                Permanently delete your profile, progress, and badges. This action is irreversible.
              </div>
            </div>
            <button
              className="inline-flex items-center gap-2 h-12 px-8 rounded-full border border-destructive/20 text-destructive text-sm font-bold hover:bg-destructive/10 transition-all"
              data-testid="button-delete-account"
            >
              Request Deletion
            </button>
          </div>
        </EliteSection>
      </div>
    </div>
  );
}

function EliteSection({ title, icon: Icon, children }: any) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="p-8 sm:p-10 rounded-[2.5rem] border border-white/[0.05] bg-white/[0.01]"
    >
      <div className="flex items-center gap-3 mb-10 pb-6 border-b border-white/[0.05]">
        <div className="w-10 h-10 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center">
          <Icon className="h-5 w-5 text-primary" />
        </div>
        <h2 className="text-lg font-bold tracking-tight text-white/90">{title}</h2>
      </div>
      {children}
    </motion.div>
  );
}

function EliteField({ label, value, onChange, placeholder, type = "text", testId }: any) {
  return (
    <div className="space-y-2.5">
      <div className="text-[10px] font-bold uppercase tracking-widest text-white/20 ml-1">{label}</div>
      <input
        type={type}
        value={value}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
        className="w-full h-12 px-5 rounded-2xl bg-white/[0.02] border border-white/[0.05] text-sm font-medium placeholder:text-white/10 focus:outline-none focus:border-primary/40 transition-all"
        data-testid={testId}
      />
    </div>
  );
}

function EliteToggle({ label, hint, defaultOn = false, locked = false }: any) {
  const [on, setOn] = useState(defaultOn);
  const enabled = locked ? defaultOn : on;
  return (
    <div className="flex items-center justify-between py-2">
      <div>
        <div className="text-sm font-bold text-white/90">{label}</div>
        <div className="text-[11px] text-white/40 mt-1 font-medium">{hint}</div>
      </div>
      <button
        onClick={() => !locked && setOn(!on)}
        disabled={locked}
        className={cn(
          "relative w-12 h-6 rounded-full transition-all flex-shrink-0 border",
          enabled ? "bg-primary border-primary shadow-[0_0_15px_rgba(var(--primary-rgb),0.3)]" : "bg-white/[0.02] border-white/[0.1]",
          locked && "opacity-40 cursor-not-allowed"
        )}
      >
        <span
          className={cn(
            "absolute top-1 left-1 w-4 h-4 rounded-full transition-all",
            enabled ? "translate-x-6 bg-primary-foreground shadow-sm" : "bg-white/20"
          )}
        />
      </button>
    </div>
  );
}

function SettingsSkeleton() {
  return (
    <div className="space-y-12 animate-pulse">
      <div className="h-40 rounded-[2rem] bg-white/[0.02] border border-white/[0.05]" />
      <div className="grid grid-cols-1 gap-8">
        {[1, 2, 3].map(i => (
          <div key={i} className="h-64 rounded-[2.5rem] bg-white/[0.02] border border-white/[0.05]" />
        ))}
      </div>
    </div>
  );
}
