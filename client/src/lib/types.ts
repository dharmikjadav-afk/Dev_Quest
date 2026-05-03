export type User = {
  id: string;
  username: string;
  email: string;
  avatarUrl: string;
  xp: number;
  level: number;
  title: string;
  streak: number;
  longestStreak: number;
  completedQuestIds: string[];
  earnedBadgeIds: string[];
  joinedAt: string;
  lastActiveAt: string;
  isAdmin: boolean;
};

export type Roadmap = {
  id: string;
  slug: string;
  title: string;
  description: string;
  category: "fullstack" | "devops" | "data-science" | "cybersec" | "cloud" | "ai-ml" | "custom";
  iconKey: string;
  accentColor: string;
  difficulty: "beginner" | "intermediate" | "advanced";
  estimatedHours: number;
  questIds: string[];
  totalQuests?: number;
  totalXp?: number;
  isCustom?: boolean;
};

export type Quest = {
  id: string;
  roadmapId: string;
  title: string;
  shortDescription: string;
  description: string;
  prerequisiteIds: string[];
  tasks: { id: string; label: string }[];
  resources: Resource[];
  quiz: QuizQuestion[];
  xpReward: number;
  estimatedMinutes: number;
  position: { x: number; y: number };
};

export type Resource = {
  id: string;
  type: "docs" | "youtube" | "github" | "exercise" | "article";
  title: string;
  url: string;
  source: string;
  durationMinutes?: number;
};

export type QuizQuestion = {
  id: string;
  question: string;
  options: { id: string; text: string }[];
  correctOptionId: string;
  explanation: string;
};

export type Badge = {
  id: string;
  name: string;
  description: string;
  iconKey: string;
  rarity: "common" | "rare" | "epic" | "legendary";
  requirement: string;
};

export type ActivityDay = { date: string; xpEarned: number; questsCompleted: number };
export type LeaderboardEntry = { rank: number; user: Pick<User, "id"|"username"|"avatarUrl"|"level"|"xp"|"streak"|"title"> };
export type LevelInfo = { level: number; minXp: number; title: string };

export type QuestCompletionProof =
  | { type: "quiz"; score: number }
  | { type: "github"; url: string };

export type QuestCompletionResult = {
  user: User;
  unlockedQuestIds: string[];
  leveledUp: boolean;
  newLevel?: number;
  xpAwarded: number;
};
