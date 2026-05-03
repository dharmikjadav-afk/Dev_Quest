import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import * as api from "./api";
import type { QuestCompletionProof, User } from "./types";

export const queryKeys = {
  user: ["user"] as const,
  roadmaps: ["roadmaps"] as const,
  roadmap: (id: string) => ["roadmap", id] as const,
  quest: (id: string) => ["quest", id] as const,
  badges: ["badges"] as const,
  activity: (userId: string) => ["activity", userId] as const,
  leaderboard: ["leaderboard"] as const,
  dashboard: ["dashboard"] as const,
};

export function useCurrentUser() {
  return useQuery({ queryKey: queryKeys.user, queryFn: api.getCurrentUser });
}

export function useRoadmaps() {
  return useQuery({ queryKey: queryKeys.roadmaps, queryFn: api.getRoadmaps });
}

export function useRoadmap(id: string | undefined) {
  return useQuery({
    queryKey: queryKeys.roadmap(id ?? "_none"),
    queryFn: () => api.getRoadmap(id!),
    enabled: !!id,
  });
}

export function useQuest(id: string | undefined) {
  return useQuery({
    queryKey: queryKeys.quest(id ?? "_none"),
    queryFn: () => api.getQuest(id!),
    enabled: !!id,
  });
}

export function useBadges() {
  return useQuery({ queryKey: queryKeys.badges, queryFn: api.getBadges });
}

export function useActivityHeatmap(userId: string | undefined) {
  return useQuery({
    queryKey: queryKeys.activity(userId ?? "_none"),
    queryFn: () => api.getActivityHeatmap(userId!),
    enabled: !!userId,
  });
}

export function useLeaderboard() {
  return useQuery({ queryKey: queryKeys.leaderboard, queryFn: api.getLeaderboard });
}

export function useDashboard() {
  return useQuery({ queryKey: queryKeys.dashboard, queryFn: api.getDashboardSummary });
}

export function useSubmitTask() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: { userId: string, questId: string, taskId: string, githubUrl: string }) => 
      api.submitTask(data.userId, data.questId, data.taskId, data.githubUrl),
    onSuccess: (_, variables) => {
      qc.invalidateQueries({ queryKey: ["user"] });
      qc.invalidateQueries({ queryKey: ["progress"] });
      qc.invalidateQueries({ queryKey: queryKeys.activity(variables.userId) });
    }
  });
}

export function useCompleteQuest() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ questId, proof }: { questId: string; proof: QuestCompletionProof }) =>
      api.completeQuest(questId, proof),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.user });
      qc.invalidateQueries({ queryKey: queryKeys.dashboard });
      qc.invalidateQueries({ queryKey: queryKeys.roadmaps });
      qc.invalidateQueries({ queryKey: queryKeys.leaderboard });
      const user = qc.getQueryData<any>(queryKeys.user);
      if (user?.id) {
        qc.invalidateQueries({ queryKey: queryKeys.activity(user.id) });
      }
    },
  });
}

export function useSubmitQuiz() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ questId, answers }: { questId: string; answers: Record<string, string> }) =>
      api.submitQuizAttempt(questId, answers),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.user });
      qc.invalidateQueries({ queryKey: queryKeys.dashboard });
      qc.invalidateQueries({ queryKey: ["progress"] });
      const user = qc.getQueryData<any>(queryKeys.user);
      if (user?.id) {
        qc.invalidateQueries({ queryKey: queryKeys.activity(user.id) });
      }
    }
  });
}

export function useGenerateRoadmap() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (goal: string) => api.generateDynamicRoadmap(goal),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.roadmaps });
    },
  });
}

export function useUpdateProfile() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (patch: Partial<Pick<User, "username" | "email" | "avatarUrl">>) =>
      api.updateUserProfile(patch),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.user });
      qc.invalidateQueries({ queryKey: queryKeys.dashboard });
    },
  });
}

export function useSearch(query: string) {
  return useQuery({
    queryKey: ["search", query],
    queryFn: () => api.globalSearch(query),
    enabled: query.length >= 2,
    staleTime: 60000,
  });
}

// ---------- ADMIN ----------

export function useAdminStats() {
  return useQuery({ 
    queryKey: ["admin", "stats"], 
    queryFn: api.getAdminStats,
    refetchInterval: 30000 // Auto-refresh every 30s
  });
}

export function useAdminUsers() {
  return useQuery({ 
    queryKey: ["admin", "users"], 
    queryFn: api.getAdminUsers 
  });
}

export function useAdminSubmissions() {
  return useQuery({ 
    queryKey: ["admin", "submissions"], 
    queryFn: api.getAdminSubmissions 
  });
}

export function useCreateAdminRoadmap() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: api.createAdminRoadmap,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.roadmaps });
      qc.invalidateQueries({ queryKey: ["admin", "stats"] });
    },
  });
}

export function useUpdateAdminRoadmap() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ roadmapId, data }: { roadmapId: string; data: { roadmap: any; quests: any[] } }) =>
      api.updateAdminRoadmap(roadmapId, data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.roadmaps });
      qc.invalidateQueries({ queryKey: ["admin", "stats"] });
    },
  });
}

export function useDeleteAdminRoadmap() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => api.deleteAdminRoadmap(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.roadmaps });
      qc.invalidateQueries({ queryKey: ["admin", "stats"] });
    },
  });
}
