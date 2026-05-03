import { motion, AnimatePresence } from "framer-motion";
import { useState, useEffect, useRef } from "react";
import { 
  Users, 
  Map, 
  Settings, 
  ShieldCheck, 
  Activity, 
  Plus, 
  Search,
  Trash2,
  Edit2,
  CheckCircle2,
  Zap,
  BarChart3,
  Loader2,
  X,
  Github,
  ExternalLink,
  ClipboardCheck
} from "lucide-react";
import { 
  useCurrentUser, 
  useRoadmaps, 
  useAdminStats, 
  useAdminUsers,
  useCreateAdminRoadmap,
  useUpdateAdminRoadmap,
  useDeleteAdminRoadmap,
  useAdminSubmissions,
  useRoadmap
} from "@/lib/queries";
import { useLocation } from "wouter";
import { cn } from "@/lib/utils";
import { Avatar } from "@/components/AppShell";

export default function Admin() {
  const { data: user } = useCurrentUser();
  const { data: roadmaps } = useRoadmaps();
  const { data: stats, isLoading: statsLoading } = useAdminStats();
  const { data: adminUsers, isLoading: usersLoading } = useAdminUsers();
  const { data: submissions, isLoading: submissionsLoading } = useAdminSubmissions();
  const deleteMutation = useDeleteAdminRoadmap();
  const [, setLocation] = useLocation();
  const [activeTab, setActiveTab] = useState<"users" | "roadmaps" | "stats" | "submissions">("stats");
  const [search, setSearch] = useState("");
  const [isForgeOpen, setIsForgeOpen] = useState(false);
  const [editRoadmapId, setEditRoadmapId] = useState<string | null>(null);

  const handleEdit = (id: string) => {
    setEditRoadmapId(id);
    setIsForgeOpen(true);
  };

  const handleDelete = async (id: string) => {
    if (confirm("Are you sure you want to purge this technology roadmap from the academy?")) {
      try {
        await deleteMutation.mutateAsync(id);
      } catch (e) {
        console.error("Purge failed:", e);
      }
    }
  };

  const closeForge = () => {
    setIsForgeOpen(false);
    setEditRoadmapId(null);
  };

  // Protection: Only admins can enter the cockpit
  if (user && !user.isAdmin) {
    setLocation("/dashboard");
    return null;
  }

  const filteredUsers = adminUsers?.filter(u => 
    u.username.toLowerCase().includes(search.toLowerCase()) || 
    u.email.toLowerCase().includes(search.toLowerCase())
  ) || [];

  return (
    <div className="space-y-8 pb-12">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.3em] text-primary mb-1">
            <ShieldCheck className="h-3 w-3" />
            System Command Center
          </div>
          <h1 className="text-4xl font-bold tracking-tight">Admin Dashboard</h1>
        </div>
        <button 
          onClick={() => setIsForgeOpen(true)}
          className="h-11 px-6 rounded-xl bg-primary text-primary-foreground font-bold hover:scale-[1.02] transition-all inline-flex items-center gap-2 shadow-xl shadow-primary/20"
        >
          <Plus className="h-4 w-4" />
          Create New Roadmap
        </button>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 p-1.5 rounded-2xl bg-white/[0.02] border border-white/[0.05] w-fit">
        <TabButton 
          active={activeTab === "stats"} 
          onClick={() => setActiveTab("stats")} 
          icon={BarChart3} 
          label="Intelligence" 
        />
        <TabButton 
          active={activeTab === "users"} 
          onClick={() => setActiveTab("users")} 
          icon={Users} 
          label="Users" 
        />
        <TabButton 
          active={activeTab === "submissions"} 
          onClick={() => setActiveTab("submissions")} 
          icon={Github} 
          label="Submissions" 
        />
        <TabButton 
          active={activeTab === "roadmaps"} 
          onClick={() => setActiveTab("roadmaps")} 
          icon={Map} 
          label="Roadmaps" 
        />
      </div>

      {/* Content */}
      <div className="min-h-[500px]">
        {activeTab === "stats" && <StatsView stats={stats} loading={statsLoading} />}
        {activeTab === "users" && (
          <UsersView 
            users={filteredUsers} 
            loading={usersLoading} 
            search={search}
            setSearch={setSearch}
          />
        )}
        {activeTab === "submissions" && (
          <SubmissionsView 
            submissions={submissions || []} 
            loading={submissionsLoading} 
          />
        )}
        {activeTab === "roadmaps" && (
          <RoadmapsView 
            roadmaps={roadmaps || []} 
            onEdit={handleEdit} 
            onDelete={handleDelete} 
            isDeleting={deleteMutation.isPending}
          />
        )}
      </div>

      {/* FORGE MODAL */}
      <AnimatePresence mode="wait">
        {isForgeOpen && (
          <ForgeModal 
            key={editRoadmapId || "new"}
            roadmapId={editRoadmapId} 
            onClose={closeForge} 
          />
        )}
      </AnimatePresence>
    </div>
  );
}

function ForgeModal({ roadmapId, onClose }: { roadmapId: string | null; onClose: () => void }) {
  const createMutation = useCreateAdminRoadmap();
  const updateMutation = useUpdateAdminRoadmap();
  const { data: existingData, isLoading: loadingExisting } = useRoadmap(roadmapId || undefined);
  
  const [step, setStep] = useState<1 | 2>(1);
  const [roadmap, setRoadmap] = useState({
    title: "",
    description: "",
    category: "fullstack",
    difficulty: "beginner",
    estimated_hours: 40,
    icon_key: "Map",
    accent_color: "violet"
  });
  
  const [quests, setQuests] = useState<any[]>([{
    title: "",
    description: "",
    xp_reward: 100,
    estimated_minutes: 30,
    tasks: [],
    resources: [],
    quiz: [],
    prerequisite_ids: []
  }]);

  const hasPrefilled = useRef(false);

  // Pre-fill data when editing
  useEffect(() => {
    if (existingData && roadmapId && !hasPrefilled.current) {
      console.log("[ADMIN] Pre-filling forge with existing data:", existingData);
      setRoadmap({
        title: existingData.roadmap.title,
        description: existingData.roadmap.description,
        category: existingData.roadmap.category,
        difficulty: existingData.roadmap.difficulty,
        estimated_hours: existingData.roadmap.estimatedHours,
        icon_key: existingData.roadmap.iconKey || "Map",
        accent_color: existingData.roadmap.accentColor || "violet"
      });
      setQuests(existingData.quests.map(q => ({
        title: q.title,
        description: q.description,
        xp_reward: q.xpReward,
        estimated_minutes: q.estimatedMinutes,
        tasks: q.tasks,
        resources: q.resources,
        quiz: q.quiz,
        prerequisite_ids: q.prerequisiteIds
      })));
      hasPrefilled.current = true;
    }
  }, [existingData, roadmapId]);

  const [activeQuestIndex, setActiveQuestIndex] = useState(0);

  const addQuest = () => {
    setQuests([...quests, {
      title: "",
      description: "",
      xp_reward: 100,
      estimated_minutes: 30,
      tasks: [],
      resources: [],
      quiz: [],
      prerequisite_ids: []
    }]);
    setActiveQuestIndex(quests.length);
  };

  const updateQuest = (patch: any) => {
    const newQuests = [...quests];
    newQuests[activeQuestIndex] = { ...newQuests[activeQuestIndex], ...patch };
    setQuests(newQuests);
  };

  const addResource = () => {
    const res = [...quests[activeQuestIndex].resources, { id: Math.random().toString(), type: 'youtube', title: '', url: '', source: 'YouTube' }];
    updateQuest({ resources: res });
  };

  const addTask = () => {
    const tks = [...quests[activeQuestIndex].tasks, { 
      id: Math.random().toString(), 
      label: '', 
      instructions: '', 
      hint: '' 
    }];
    updateQuest({ tasks: tks });
  };

  const addQuiz = () => {
    const qz = [...quests[activeQuestIndex].quiz, { id: Math.random().toString(), question: '', options: [{id: 'a', text: ''}, {id: 'b', text: ''}], correctOptionId: 'a' }];
    updateQuest({ quiz: qz });
  };

  const handleForge = async () => {
    console.log("[ADMIN] handleForge triggered. roadmapId:", roadmapId);
    try {
      if (roadmapId) {
        console.log("[ADMIN] Initiating update mutation...");
        await updateMutation.mutateAsync({ roadmapId, data: { roadmap, quests } });
        console.log("[ADMIN] Update mutation resolved successfully.");
      } else {
        console.log("[ADMIN] Initiating create mutation...");
        await createMutation.mutateAsync({ roadmap, quests });
        console.log("[ADMIN] Create mutation resolved successfully.");
      }
      console.log("[ADMIN] Calling onClose()...");
      onClose();
    } catch (e) {
      console.error("[ADMIN] Forge failed with error:", e);
    }
  };

  const currentQuest = quests[activeQuestIndex];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="absolute inset-0 bg-background/80 backdrop-blur-md"
      />
      <motion.div 
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 20 }}
        className="relative w-full max-w-5xl max-h-[95vh] overflow-hidden rounded-[2.5rem] border border-white/[0.05] bg-[#030711] shadow-2xl flex flex-col"
      >
        {/* Modal Header */}
        <div className="p-8 border-b border-white/[0.05] flex items-center justify-between bg-white/[0.01]">
          <div>
            <h2 className="text-2xl font-bold tracking-tight">
              {roadmapId ? "Mastery Architect: Recalibrating System" : "Academy Architect: New Blueprint"}
            </h2>
            <p className="text-xs text-white/40 uppercase tracking-widest mt-1">
              Step {step}: {step === 1 ? "Course Blueprint" : `Building Technology: ${currentQuest.title || "Untitled"}`}
            </p>
          </div>
          <button onClick={onClose} className="p-2 rounded-xl hover:bg-white/[0.05] transition-colors"><X className="h-5 w-5" /></button>
        </div>

        {/* Modal Body */}
        <div className="flex-1 overflow-y-auto p-8 custom-scrollbar">
          {loadingExisting ? (
            <div className="flex flex-col items-center justify-center h-full gap-4">
              <Loader2 className="h-10 w-10 text-primary animate-spin" />
              <div className="text-[10px] font-bold uppercase tracking-widest text-white/20">Accessing Academy Archives...</div>
            </div>
          ) : step === 1 ? (
            <div className="max-w-2xl mx-auto space-y-8">
              <div className="space-y-3">
                <label className="text-[10px] font-bold uppercase tracking-[0.2em] text-primary">Course Title</label>
                <input 
                  value={roadmap.title}
                  onChange={e => setRoadmap({...roadmap, title: e.target.value})}
                  placeholder="e.g. Master Full-Stack Engineering"
                  className="w-full h-14 px-6 rounded-2xl bg-white/[0.02] border border-white/[0.05] text-lg font-bold focus:outline-none focus:border-primary/40 transition-all shadow-inner"
                />
              </div>
              <div className="space-y-3">
                <label className="text-[10px] font-bold uppercase tracking-[0.2em] text-primary">Full Description</label>
                <textarea 
                  value={roadmap.description}
                  onChange={e => setRoadmap({...roadmap, description: e.target.value})}
                  placeholder="Provide a comprehensive overview of what the students will learn..."
                  className="w-full h-48 p-6 rounded-2xl bg-white/[0.02] border border-white/[0.05] text-sm focus:outline-none focus:border-primary/40 resize-none transition-all"
                />
              </div>

              {/* Roadmap Badge */}
              <div className="p-6 rounded-2xl bg-primary/5 border border-primary/20 space-y-4">
                <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest text-primary">
                  <ShieldCheck className="h-3 w-3" />
                  Course Mastery Badge
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-[10px] text-white/40 uppercase font-bold">Badge Name</label>
                    <input 
                      value={(roadmap as any).badge_name || ""}
                      onChange={e => setRoadmap({...roadmap, badge_name: e.target.value} as any)}
                      placeholder="e.g. MERN Sovereign"
                      className="w-full h-10 px-4 rounded-xl bg-white/5 border border-white/10 text-xs focus:outline-none focus:border-primary/40"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] text-white/40 uppercase font-bold">Badge Icon (Lucide)</label>
                    <input 
                      value={(roadmap as any).badge_icon || "Award"}
                      onChange={e => setRoadmap({...roadmap, badge_icon: e.target.value} as any)}
                      placeholder="e.g. Zap, Star, Trophy"
                      className="w-full h-10 px-4 rounded-xl bg-white/5 border border-white/10 text-xs focus:outline-none focus:border-primary/40"
                    />
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-12 gap-8 h-full">
              {/* Sidebar: Technology List */}
              <div className="col-span-3 border-r border-white/[0.05] pr-6 space-y-3">
                <div className="text-[10px] font-bold uppercase tracking-widest text-white/20 mb-4">Technology Chain</div>
                {quests.map((q, i) => (
                  <button 
                    key={i}
                    onClick={() => setActiveQuestIndex(i)}
                    className={cn(
                      "w-full text-left p-4 rounded-xl text-xs font-bold transition-all border",
                      activeQuestIndex === i 
                        ? "bg-primary/10 border-primary/20 text-primary" 
                        : "bg-white/[0.01] border-white/[0.05] text-white/40 hover:bg-white/[0.03]"
                    )}
                  >
                    {i + 1}. {q.title || "Untitled Technology"}
                  </button>
                ))}
                <button 
                  onClick={addQuest}
                  className="w-full p-4 rounded-xl border border-dashed border-white/10 text-white/20 text-[10px] font-bold uppercase tracking-widest hover:border-primary/40 hover:text-primary transition-all flex items-center justify-center gap-2"
                >
                  <Plus className="h-3 w-3" /> Add Tech
                </button>
              </div>

              {/* Main: Tech Details */}
              <div className="col-span-9 space-y-10 pb-12">
                <div className="space-y-4">
                  <label className="text-[10px] font-bold uppercase tracking-widest text-primary">Main Technology Name</label>
                  <input 
                    value={currentQuest.title}
                    onChange={e => updateQuest({ title: e.target.value })}
                    placeholder="e.g. React.js Fundamentals"
                    className="w-full h-12 px-5 rounded-xl bg-white/[0.02] border border-white/[0.05] font-bold focus:outline-none focus:border-primary/40"
                  />
                </div>

                <div className="space-y-4">
                  <label className="text-[10px] font-bold uppercase tracking-widest text-primary">Topics & Detailed Content</label>
                  <textarea 
                    value={currentQuest.description}
                    onChange={e => updateQuest({ description: e.target.value })}
                    placeholder="Write detailed lesson content here..."
                    className="w-full h-40 p-5 rounded-xl bg-white/[0.02] border border-white/[0.05] text-sm focus:outline-none focus:border-primary/40 resize-none"
                  />
                </div>

                {/* Quest Badge */}
                <div className="p-6 rounded-xl bg-white/[0.02] border border-white/[0.05] space-y-4">
                  <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest text-primary/60">
                    <Zap className="h-3 w-3" />
                    Technology Specialization Badge
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <label className="text-[10px] text-white/20 uppercase font-bold">Badge Name</label>
                      <input 
                        value={currentQuest.badge_name || ""}
                        onChange={e => updateQuest({ badge_name: e.target.value })}
                        placeholder="e.g. React.js Specialist"
                        className="w-full h-10 px-4 rounded-lg bg-white/5 border border-white/10 text-xs focus:outline-none focus:border-primary/40"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-[10px] text-white/20 uppercase font-bold">Badge Icon</label>
                      <input 
                        value={currentQuest.badge_icon || "Zap"}
                        onChange={e => updateQuest({ badge_icon: e.target.value })}
                        placeholder="e.g. Code, Layout, Database"
                        className="w-full h-10 px-4 rounded-lg bg-white/5 border border-white/10 text-xs focus:outline-none focus:border-primary/40"
                      />
                    </div>
                  </div>
                </div>

                {/* Videos */}
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <label className="text-[10px] font-bold uppercase tracking-widest text-primary">Video Masterclasses (YouTube)</label>
                    <button onClick={addResource} className="text-[10px] font-bold text-primary hover:underline">Add Video</button>
                  </div>
                  <div className="space-y-3">
                    {currentQuest.resources.map((res: any, ri: number) => (
                      <div key={res.id} className="flex gap-3">
                        <input 
                          placeholder="Video Title" 
                          className="flex-1 h-10 px-4 rounded-lg bg-white/[0.02] border border-white/[0.05] text-xs"
                          value={res.title}
                          onChange={e => {
                            const newRes = [...currentQuest.resources];
                            newRes[ri].title = e.target.value;
                            updateQuest({ resources: newRes });
                          }}
                        />
                        <input 
                          placeholder="YouTube URL" 
                          className="flex-[2] h-10 px-4 rounded-lg bg-white/[0.02] border border-white/[0.05] text-xs"
                          value={res.url}
                          onChange={e => {
                            const newRes = [...currentQuest.resources];
                            newRes[ri].url = e.target.value;
                            updateQuest({ resources: newRes });
                          }}
                        />
                      </div>
                    ))}
                  </div>
                </div>

                {/* Tasks */}
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <label className="text-[10px] font-bold uppercase tracking-widest text-primary">Practical Tasks</label>
                    <button onClick={addTask} className="text-[10px] font-bold text-primary hover:underline">Add Task</button>
                  </div>
                  <div className="space-y-6">
                    {currentQuest.tasks.map((t: any, ti: number) => (
                      <div key={t.id} className="p-4 rounded-xl bg-white/[0.01] border border-white/[0.05] space-y-4">
                        <input 
                          placeholder="Task Label (e.g. Create your first HTML file)" 
                          className="w-full h-10 px-4 rounded-lg bg-white/[0.02] border border-white/[0.05] text-xs font-bold"
                          value={t.label}
                          onChange={e => {
                            const newTks = [...currentQuest.tasks];
                            newTks[ti].label = e.target.value;
                            updateQuest({ tasks: newTks });
                          }}
                        />
                        <textarea 
                          placeholder="Instructions (What should the student do?)" 
                          className="w-full h-20 p-4 rounded-lg bg-white/[0.02] border border-white/[0.05] text-[10px] resize-none"
                          value={t.instructions}
                          onChange={e => {
                            const newTks = [...currentQuest.tasks];
                            newTks[ti].instructions = e.target.value;
                            updateQuest({ tasks: newTks });
                          }}
                        />
                        <input 
                          placeholder="Helpful Hint..." 
                          className="w-full h-10 px-4 rounded-lg bg-white/[0.02] border border-white/[0.05] text-[10px] text-primary/60 italic"
                          value={t.hint}
                          onChange={e => {
                            const newTks = [...currentQuest.tasks];
                            newTks[ti].hint = e.target.value;
                            updateQuest({ tasks: newTks });
                          }}
                        />
                      </div>
                    ))}
                  </div>
                </div>

                {/* Quiz */}
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <label className="text-[10px] font-bold uppercase tracking-widest text-primary">Mastery Quiz</label>
                    <button onClick={addQuiz} className="text-[10px] font-bold text-primary hover:underline">Add Question</button>
                  </div>
                  <div className="space-y-6">
                    {currentQuest.quiz.map((q: any, qi: number) => (
                      <div key={q.id} className="p-4 rounded-xl bg-white/[0.01] border border-white/[0.05] space-y-4">
                        <input 
                          placeholder="Question..." 
                          className="w-full h-10 px-4 rounded-lg bg-white/[0.02] border border-white/[0.05] text-xs font-bold"
                          value={q.question}
                          onChange={e => {
                            const newQz = [...currentQuest.quiz];
                            newQz[qi].question = e.target.value;
                            updateQuest({ quiz: newQz });
                          }}
                        />
                        <div className="grid grid-cols-2 gap-3">
                          {q.options.map((opt: any, oi: number) => (
                            <input 
                              key={opt.id}
                              placeholder={`Option ${opt.id.toUpperCase()}...`} 
                              className={cn(
                                "h-10 px-4 rounded-lg bg-white/[0.02] border text-[10px]",
                                q.correctOptionId === opt.id ? "border-primary/40" : "border-white/[0.05]"
                              )}
                              value={opt.text}
                              onChange={e => {
                                const newQz = [...currentQuest.quiz];
                                newQz[qi].options[oi].text = e.target.value;
                                updateQuest({ quiz: newQz });
                              }}
                              onDoubleClick={() => {
                                const newQz = [...currentQuest.quiz];
                                newQz[qi].correctOptionId = opt.id;
                                updateQuest({ quiz: newQz });
                              }}
                            />
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="p-8 border-t border-white/[0.05] flex items-center justify-between bg-white/[0.01]">
          <button onClick={() => step === 1 ? onClose() : setStep(1)} className="text-[10px] font-bold uppercase tracking-widest text-white/40 hover:text-white transition-colors">
            {step === 1 ? "Cancel Architect" : "Back to Blueprint"}
          </button>
          <div className="flex gap-4">
            {step === 2 && (
              <button 
                onClick={addQuest}
                className="h-12 px-6 rounded-xl border border-primary/20 text-primary font-bold text-xs hover:bg-primary/5 transition-all"
              >
                Add Another Technology
              </button>
            )}
            <button 
              onClick={() => {
                if (roadmapId) {
                  handleForge();
                } else if (step === 1) {
                  setStep(2);
                } else {
                  handleForge();
                }
              }}
              disabled={createMutation.isPending || updateMutation.isPending}
              className="h-12 px-10 rounded-xl bg-primary text-primary-foreground font-bold text-xs hover:scale-[1.02] transition-all flex items-center gap-2 shadow-xl shadow-primary/20"
            >
              {(createMutation.isPending || updateMutation.isPending) && <Loader2 className="h-4 w-4 animate-spin" />}
              {roadmapId ? "Update System" : (step === 1 ? "Next: Forge Technologies" : "Finalize Academy")}
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  );
}

function TabButton({ active, onClick, icon: Icon, label }: any) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "flex items-center gap-2 px-6 py-2.5 rounded-xl text-sm font-bold transition-all",
        active 
          ? "bg-primary text-primary-foreground shadow-lg shadow-primary/10" 
          : "text-white/40 hover:text-white/60 hover:bg-white/[0.02]"
      )}
    >
      <Icon className="h-4 w-4" />
      {label}
    </button>
  );
}

function StatsView({ stats, loading }: any) {
  if (loading) return <div className="flex items-center justify-center h-48"><Loader2 className="h-8 w-8 text-primary animate-spin" /></div>;
  
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      <StatCard icon={Users} label="Total Users" value={stats?.totalUsers || 0} trend="+12% this week" />
      <StatCard icon={Map} label="Active Roadmaps" value={stats?.totalRoadmaps || 0} trend="+2 new" />
      <StatCard icon={Zap} label="Total XP Awarded" value={(stats?.totalXpAwarded || 0).toLocaleString()} trend="+450k today" />
      <StatCard icon={Activity} label="System Health" value={stats?.systemHealth || "100%"} trend="Operational" />
    </div>
  );
}

function StatCard({ icon: Icon, label, value, trend }: any) {
  return (
    <div className="p-6 rounded-[2rem] border border-white/[0.05] bg-white/[0.01]">
      <div className="w-10 h-10 rounded-2xl bg-white/[0.02] border border-white/[0.05] flex items-center justify-center mb-4 text-primary">
        <Icon className="h-5 w-5" />
      </div>
      <div className="text-3xl font-bold mb-1">{value}</div>
      <div className="text-[10px] font-bold uppercase tracking-widest text-white/40 mb-3">{label}</div>
      <div className="text-[10px] font-bold text-primary/60">{trend}</div>
    </div>
  );
}

function UsersView({ users, loading, search, setSearch }: any) {
  return (
    <div className="space-y-6">
      {/* Search & Header */}
      <div className="flex items-center justify-between">
        <h3 className="font-bold text-lg">User Directory ({users.length})</h3>
        <div className="relative group">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-white/20 group-focus-within:text-primary transition-colors" />
          <input 
            placeholder="Search travelers..." 
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="h-10 pl-10 pr-4 rounded-xl bg-white/[0.02] border border-white/[0.05] text-xs focus:outline-none focus:border-primary/40 transition-all w-64 shadow-inner"
          />
        </div>
      </div>

      {/* Directory Table */}
      <div className="rounded-[2.5rem] border border-white/[0.05] bg-white/[0.01] overflow-hidden">
        {loading ? (
          <div className="p-12 flex justify-center"><Loader2 className="h-8 w-8 text-primary animate-spin" /></div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-white/[0.05] bg-white/[0.01]">
                  <th className="p-6 text-[10px] font-bold uppercase tracking-widest text-white/20">Traveler</th>
                  <th className="p-6 text-[10px] font-bold uppercase tracking-widest text-white/20">Title & Status</th>
                  <th className="p-6 text-[10px] font-bold uppercase tracking-widest text-white/20 text-center">Mission Progress</th>
                  <th className="p-6 text-[10px] font-bold uppercase tracking-widest text-white/20 text-right">XP & Level</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.05]">
                {users.map((u: any) => (
                  <tr key={u.id} className="hover:bg-white/[0.02] transition-colors group">
                    <td className="p-6">
                      <div className="flex items-center gap-3">
                        <Avatar username={u.username} />
                        <div className="flex flex-col">
                          <span className="font-bold text-sm flex items-center gap-2">
                            {u.username}
                            {u.isAdmin && <ShieldCheck className="h-3 w-3 text-primary" />}
                          </span>
                          <span className="text-[10px] text-white/20">{u.email}</span>
                        </div>
                      </div>
                    </td>
                    <td className="p-6">
                      <div className="flex flex-col">
                        <span className="text-xs font-bold text-white/60">{u.title}</span>
                        <div className="flex items-center gap-2 mt-1">
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 text-[8px] font-bold uppercase tracking-widest border border-emerald-500/20">
                            Active
                          </span>
                        </div>
                      </div>
                    </td>
                    <td className="p-6">
                      <div className="flex flex-col items-center">
                        <div className="text-sm font-bold text-primary flex items-center gap-2">
                          <ClipboardCheck className="h-4 w-4" />
                          {u.completedCount} Missions
                        </div>
                        <div className="w-24 h-1 bg-white/[0.05] rounded-full mt-2 overflow-hidden">
                          <motion.div 
                            initial={{ width: 0 }}
                            animate={{ width: `${Math.min((u.completedCount / 16) * 100, 100)}%` }}
                            className="h-full bg-primary shadow-[0_0_10px_rgba(var(--primary),0.5)]"
                          />
                        </div>
                      </div>
                    </td>
                    <td className="p-6 text-right">
                      <div className="flex flex-col items-end">
                        <span className="text-sm font-bold text-white/80">{u.xp.toLocaleString()} XP</span>
                        <span className="text-[10px] font-mono text-primary uppercase tracking-tighter">LVL {u.level}</span>
                      </div>
                    </td>
                  </tr>
                ))}
                {users.length === 0 && (
                  <tr>
                    <td colSpan={4} className="p-12 text-center text-white/20 font-bold text-sm">
                      No travelers found in the system archives. 🛡️🌌
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

function RoadmapsView({ roadmaps, onEdit, onDelete, isDeleting }: { roadmaps: any[]; onEdit: (id: string) => void; onDelete: (id: string) => void; isDeleting: boolean }) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {roadmaps.map((rm) => (
        <div key={rm.id} className="p-6 rounded-[2rem] border border-white/[0.05] bg-white/[0.01] group">
          <div className="flex items-start justify-between mb-6">
            <div className="w-10 h-10 rounded-2xl bg-white/[0.02] border border-white/[0.05] flex items-center justify-center text-white/40 group-hover:text-primary transition-colors">
              <Map className="h-5 w-5" />
            </div>
            <div className="flex gap-2">
              <button 
                onClick={() => onEdit(rm.id)}
                className="p-2 rounded-lg bg-white/[0.02] border border-white/[0.05] hover:text-primary transition-colors"
              >
                <Edit2 className="h-3.5 w-3.5" />
              </button>
              <button 
                onClick={() => onDelete(rm.id)}
                disabled={isDeleting}
                className="p-2 rounded-lg bg-white/[0.02] border border-white/[0.05] hover:text-destructive transition-colors disabled:opacity-50"
              >
                {isDeleting ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Trash2 className="h-3.5 w-3.5" />}
              </button>
            </div>
          </div>
          <h3 className="font-bold mb-1">{rm.title}</h3>
          <p className="text-xs text-white/40 line-clamp-2 mb-6">{rm.description}</p>
          <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-widest text-white/20">
            <span>{rm.questIds?.length || 0} Quests</span>
            <span>{rm.difficulty}</span>
          </div>
        </div>
      ))}
    </div>
  );
}

function SubmissionsView({ submissions, loading }: { submissions: any[], loading: boolean }) {
  if (loading) return <div className="flex items-center justify-center h-48"><Loader2 className="h-8 w-8 text-primary animate-spin" /></div>;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="font-bold text-lg">Build Shipments ({submissions.length})</h3>
        <div className="text-[10px] font-bold uppercase tracking-widest text-white/20">Real-time Proof of Work Feed</div>
      </div>

      <div className="rounded-[2.5rem] border border-white/[0.05] bg-white/[0.01] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-white/[0.05] bg-white/[0.01]">
                <th className="p-6 text-[10px] font-bold uppercase tracking-widest text-white/20">Traveler</th>
                <th className="p-6 text-[10px] font-bold uppercase tracking-widest text-white/20">Technology</th>
                <th className="p-6 text-[10px] font-bold uppercase tracking-widest text-white/20">GitHub Shipment</th>
                <th className="p-6 text-[10px] font-bold uppercase tracking-widest text-white/20 text-right">Verification</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.05]">
              {submissions.map((sub: any, i: number) => (
                <tr key={i} className="hover:bg-white/[0.02] transition-colors">
                  <td className="p-6">
                    <div className="flex items-center gap-3">
                      <Avatar username={sub.user_username || 'User'} />
                      <div className="flex flex-col">
                        <span className="font-bold text-sm">{sub.user_username}</span>
                        <span className="text-[10px] text-white/20">ID: {sub.user_id.slice(0, 8)}</span>
                      </div>
                    </div>
                  </td>
                  <td className="p-6">
                    <div className="flex flex-col">
                      <span className="text-xs font-bold">{sub.quest_title || 'Untitled Tech'}</span>
                      <span className="text-[10px] text-white/20 mt-1 uppercase tracking-widest">Mastery Level Proof</span>
                    </div>
                  </td>
                  <td className="p-6">
                    <a 
                      href={sub.github_url} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-white/[0.02] border border-white/[0.05] text-[10px] font-bold text-primary hover:bg-primary/5 transition-all"
                    >
                      <Github className="h-3 w-3" />
                      View Repository
                      <ExternalLink className="h-2.5 w-2.5 opacity-40" />
                    </a>
                  </td>
                  <td className="p-6 text-right">
                    <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded bg-emerald-500/10 text-emerald-400 text-[9px] font-bold uppercase tracking-widest border border-emerald-500/20">
                      <CheckCircle2 className="h-3 w-3" />
                      Shipped
                    </div>
                  </td>
                </tr>
              ))}
              {submissions.length === 0 && (
                <tr>
                  <td colSpan={4} className="p-12 text-center text-white/20 font-bold text-sm">
                    Waiting for the first traveler to ship their build. 🛠️🌌
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
