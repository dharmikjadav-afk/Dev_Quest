/**
 * DevQuest API service layer.
 *
 * This module connects the frontend to Supabase.
 */

import { supabase } from "./supabase";
import type {
  ActivityDay,
  Badge,
  LeaderboardEntry,
  Quest,
  QuestCompletionProof,
  QuestCompletionResult,
  Roadmap,
  User,
} from "./types";

// ---------- READ ----------

export async function getCurrentUser(): Promise<User | null> {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;

  const { data: profile } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .single();

  if (!profile) return null;

  const { data: progress } = await supabase
    .from('user_progress')
    .select('*')
    .eq('user_id', user.id);

  const { data: userBadges } = await supabase
    .from('user_badges')
    .select('badge_id')
    .eq('user_id', user.id);

  return {
    id: profile.id,
    username: profile.username,
    email: profile.email,
    avatarUrl: profile.avatar_url,
    xp: profile.xp,
    level: profile.level,
    title: profile.title,
    streak: profile.streak,
    longestStreak: profile.longest_streak,
    completedQuestIds: (progress || []).filter(p => p.status === 'completed').map(p => p.quest_id),
    earnedBadgeIds: (userBadges || []).map(ub => ub.badge_id),
    joinedAt: profile.joined_at,
    lastActiveAt: profile.last_active_at,
    isAdmin: profile.is_admin || false,
    progress: progress || []
  };
}

export async function getRoadmaps(): Promise<Roadmap[]> {
  console.log(`[API] Fetching roadmaps from Supabase at ${new Date().toLocaleTimeString()}...`);
  const { data: roadmaps, error: rmError } = await supabase
    .from('roadmaps')
    .select('*')
    .order('created_at', { ascending: true });

  if (rmError) throw rmError;

  const { data: quests, error: qError } = await supabase
    .from('quests')
    .select('id, roadmap_id, xp_reward');

  if (qError) throw qError;

  return roadmaps.map(r => {
    const roadmapQuests = quests.filter(q => q.roadmap_id === r.id);
    return {
      id: r.id,
      slug: r.slug,
      title: r.title,
      description: r.description,
      category: r.category as any,
      iconKey: r.icon_key,
      accentColor: r.accent_color,
      difficulty: r.difficulty as any,
      estimatedHours: r.estimated_hours,
      questIds: roadmapQuests.map(q => q.id),
      totalQuests: roadmapQuests.length,
      totalXp: roadmapQuests.reduce((sum, q) => sum + q.xp_reward, 0),
      isCustom: r.is_custom
    };
  });
}

export async function getRoadmap(slugOrId: string): Promise<{ roadmap: Roadmap; quests: Quest[] }> {
  console.log("Fetching roadmap details for:", slugOrId);
  
  const normalizedSlug = slugOrId.replace(/_/g, '-');
  
  // Build the query
  let query = supabase.from('roadmaps').select('*');
  
  // Check if slugOrId looks like a UUID (e.g. 8-4-4-4-12 chars)
  const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(slugOrId);
  
  if (isUuid) {
    query = query.eq('id', slugOrId);
  } else {
    query = query.or(`slug.eq.${slugOrId},slug.eq.${normalizedSlug}`);
  }

  const { data: roadmap, error: rmError } = await query.single();

  if (rmError) throw rmError;

  const { data: quests, error: qError } = await supabase
    .from('quests')
    .select('*')
    .eq('roadmap_id', roadmap.id);

  if (qError) throw qError;

  const formattedQuests: Quest[] = quests.map(q => ({
    id: q.id,
    roadmapId: q.roadmap_id,
    title: q.title,
    shortDescription: q.short_description,
    description: q.description,
    prerequisiteIds: q.prerequisite_ids || [],
    tasks: q.tasks || [],
    resources: q.resources || [],
    quiz: q.quiz || [],
    xpReward: q.xp_reward,
    estimatedMinutes: q.estimated_minutes,
    position: { x: q.position_x, y: q.position_y }
  }));

  const formattedRoadmap: Roadmap = {
    id: roadmap.id,
    slug: roadmap.slug,
    title: roadmap.title,
    description: roadmap.description,
    category: roadmap.category as any,
    iconKey: roadmap.icon_key,
    accentColor: roadmap.accent_color,
    difficulty: roadmap.difficulty as any,
    estimatedHours: roadmap.estimated_hours,
    questIds: formattedQuests.map(q => q.id),
    isCustom: roadmap.is_custom
  };

  return { roadmap: formattedRoadmap, quests: formattedQuests };
}

export async function getQuest(id: string): Promise<Quest> {
  const { data, error } = await supabase
    .from('quests')
    .select('*')
    .eq('id', id)
    .single();

  if (error) throw error;

  return {
    id: data.id,
    roadmapId: data.roadmap_id,
    title: data.title,
    shortDescription: data.short_description,
    description: data.description,
    prerequisiteIds: data.prerequisite_ids || [],
    tasks: data.tasks || [],
    resources: data.resources || [],
    quiz: data.quiz || [],
    xpReward: data.xp_reward,
    estimatedMinutes: data.estimated_minutes,
    position: { x: data.position_x, y: data.position_y }
  };
}

export async function getBadges(): Promise<Badge[]> {
  const { data, error } = await supabase.from('badges').select('*');
  if (error) return [];
  return data;
}

export async function getActivityHeatmap(userId: string): Promise<ActivityDay[]> {
  const response = await fetch(`/api/activity/${userId}`);
  if (!response.ok) return [];
  const data = await response.json();
  return data.map((a: any) => ({
    date: a.activity_date,
    count: a.xp_gained
  }));
}

export async function getLeaderboard(): Promise<LeaderboardEntry[]> {
  const { data, error } = await supabase
    .from('profiles')
    .select('id, username, avatar_url, level, xp, streak, title')
    .order('xp', { ascending: false })
    .limit(10);

  if (error) return [];

  return data.map((p, i) => ({
    rank: i + 1,
    user: {
      id: p.id,
      username: p.username,
      avatarUrl: p.avatar_url,
      level: p.level,
      xp: p.xp,
      streak: p.streak,
      title: p.title
    }
  }));
}

export async function getDashboardSummary(): Promise<any> {
  const user = await getCurrentUser();
  if (!user) return null;

  const { data: roadmaps } = await supabase.from('roadmaps').select('*');
  const { data: quests } = await supabase.from('quests').select('id, roadmap_id');
  const activity = await getActivityHeatmap(user.id);
  
  const completedQuestIds = new Set(user.completedQuestIds || []);

  const activeRoadmaps = (roadmaps || []).map(r => {
    const roadmapQuests = (quests || []).filter(q => q.roadmap_id === r.id);
    const questIds = roadmapQuests.map(q => q.id);
    const completedCount = questIds.filter(id => completedQuestIds.has(id)).length;
    
    return {
      roadmap: {
        id: r.id,
        slug: r.slug,
        title: r.title,
        questIds: questIds
      },
      completedCount,
      totalQuests: questIds.length
    };
  }).filter(r => r.completedCount > 0 || r.roadmap.slug === 'mern-stack'); // Show progress or featured

  const { data: allBadges } = await supabase.from('badges').select('id');
  
  const today = new Date().toISOString().split('T')[0];
  const xpToday = activity.find(a => a.date === today)?.count || 0;

  return {
    activeRoadmaps: activeRoadmaps.slice(0, 3),
    questsCompleted: completedQuestIds.size,
    totalQuests: (quests || []).length,
    badgesEarned: user.earnedBadgeIds?.length || 0,
    totalBadges: allBadges?.length || 0,
    streak: user.streak || 0,
    xpToday
  };
}

// ---------- WRITE ----------

export async function submitTask(userId: string, questId: string, taskId: string, githubUrl: string) {
  const response = await fetch('/api/submit-task', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ userId, questId, taskId, githubUrl })
  });
  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || "Failed to submit task");
  }
  return response.json();
}

export async function completeQuest(
  questId: string,
  proof: QuestCompletionProof
): Promise<QuestCompletionResult> {
  const { data: { user: authUser } } = await supabase.auth.getUser();
  if (!authUser) throw new Error("Not authenticated");

  const quest = await getQuest(questId);
  
  const response = await fetch('/api/complete-quest', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      questId,
      userId: authUser.id,
      xpReward: quest.xpReward,
      github_url: proof.type === 'github' ? proof.url : null
    })
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || "Failed to complete quest");
  }

  const result = await response.json();
  const updatedUser = await getCurrentUser();

  return {
    user: updatedUser!,
    unlockedQuestIds: [], 
    leveledUp: result.leveledUp,
    xpAwarded: quest.xpReward
  };
}

export async function submitQuizAttempt(
  questId: string,
  answers: Record<string, string>
): Promise<any> {
  const { data: { user: authUser } } = await supabase.auth.getUser();
  if (!authUser) throw new Error("Not authenticated");

  const response = await fetch('/api/submit-quiz', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      questId,
      userId: authUser.id,
      answers
    })
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || "Failed to submit quiz");
  }

  return response.json();
}

export async function generateDynamicRoadmap(goal: string): Promise<Roadmap> {
  const response = await fetch('/api/generate-roadmap', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ topic: goal })
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || 'Failed to generate roadmap');
  }

  const { slug } = await response.json();
  
  // We need to fetch the full roadmap object now that it's created
  const { roadmap } = await getRoadmap(slug);
  return roadmap;
}

export async function updateUserProfile(
  patch: Partial<Pick<User, "username" | "email" | "avatarUrl">>
): Promise<User> {
  const { data: { user: authUser } } = await supabase.auth.getUser();
  if (!authUser) throw new Error("Not authenticated");

  const { error } = await supabase
    .from('profiles')
    .update({
      username: patch.username,
      avatar_url: patch.avatarUrl
    })
    .eq('id', authUser.id);

  if (error) throw error;
  const user = await getCurrentUser();
  return user!;
}

// ---------- ADMIN ----------

export async function getAdminStats(): Promise<any> {
  const response = await fetch('/api/admin/stats');
  if (!response.ok) throw new Error("Failed to fetch admin stats");
  return response.json();
}

export async function getAdminUsers(): Promise<User[]> {
  const response = await fetch('/api/admin/users');
  if (!response.ok) throw new Error("Failed to fetch admin users");
  const data = await response.json();
  return data.map((profile: any) => ({
    id: profile.id,
    username: profile.username,
    email: profile.email,
    avatarUrl: profile.avatar_url,
    xp: profile.xp,
    level: profile.level,
    title: profile.title,
    streak: profile.streak,
    longestStreak: profile.longest_streak,
    completedQuestIds: [],
    earnedBadgeIds: [],
    joinedAt: profile.joined_at,
    lastActiveAt: profile.last_active_at,
    isAdmin: profile.is_admin || false,
    completedCount: profile.completed_count || 0
  }));
}

export async function getAdminSubmissions(): Promise<any[]> {
  const response = await fetch('/api/admin/submissions');
  if (!response.ok) throw new Error("Failed to fetch admin submissions");
  return response.json();
}

export async function createAdminRoadmap(data: { roadmap: any; quests: any[] }): Promise<any> {
  const response = await fetch('/api/admin/roadmaps', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || "Failed to create roadmap");
  }

  return response.json();
}

export async function globalSearch(query: string): Promise<any> {
  if (!query || query.length < 2) return { roadmaps: [], quests: [] };

  const [rmRes, qRes] = await Promise.all([
    supabase.from('roadmaps').select('*').ilike('title', `%${query}%`).limit(5),
    supabase.from('quests').select('*, roadmaps:roadmap_id(slug)').ilike('title', `%${query}%`).limit(5)
  ]);

  return {
    roadmaps: rmRes.data || [],
    quests: qRes.data || []
  };
}

export async function updateAdminRoadmap(roadmapId: string, data: { roadmap: any; quests: any[] }): Promise<any> {
  console.log(`[API] Updating roadmap ${roadmapId}...`, data);
  const response = await fetch(`/api/admin/roadmaps/${roadmapId}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  });

  if (!response.ok) {
    const error = await response.json();
    console.error(`[API] Roadmap update failed:`, error);
    throw new Error(error.error || "Failed to update roadmap");
  }

  const result = await response.json();
  console.log(`[API] Roadmap update successful:`, result);
  return result;
}

export async function deleteAdminRoadmap(id: string): Promise<any> {
  console.log(`[API] Deleting roadmap ${id}...`);
  const response = await fetch(`/api/admin/roadmaps/${id}`, {
    method: 'DELETE'
  });

  if (!response.ok) {
    const error = await response.json();
    console.error(`[API] Roadmap deletion failed:`, error);
    throw new Error(error.error || "Failed to delete roadmap");
  }

  const result = await response.json();
  console.log(`[API] Roadmap deletion successful:`, result);
  return result;
}
