import type { LevelInfo } from "./types";

export const LEVEL_TABLE: LevelInfo[] = [
  { level: 1, minXp: 0, title: "Apprentice Coder" },
  { level: 2, minXp: 250, title: "Apprentice Coder" },
  { level: 3, minXp: 600, title: "Apprentice Coder" },
  { level: 4, minXp: 1000, title: "Apprentice Coder" },
  { level: 5, minXp: 1500, title: "Junior Developer" },
  { level: 6, minXp: 2200, title: "Junior Developer" },
  { level: 7, minXp: 3000, title: "Junior Developer" },
  { level: 8, minXp: 3900, title: "Junior Developer" },
  { level: 9, minXp: 4900, title: "Junior Developer" },
  { level: 10, minXp: 5000, title: "Senior Apprentice" },
  { level: 11, minXp: 6200, title: "Senior Apprentice" },
  { level: 12, minXp: 7600, title: "Senior Apprentice" },
  { level: 13, minXp: 9200, title: "Senior Apprentice" },
  { level: 14, minXp: 11000, title: "Senior Apprentice" },
  { level: 15, minXp: 12900, title: "Senior Apprentice" },
  { level: 16, minXp: 13700, title: "Senior Apprentice" },
  { level: 17, minXp: 14000, title: "Senior Apprentice" },
  { level: 18, minXp: 14400, title: "Senior Apprentice" },
  { level: 19, minXp: 14700, title: "Senior Apprentice" },
  { level: 20, minXp: 15000, title: "Tech Specialist" },
  { level: 21, minXp: 16700, title: "Tech Specialist" },
  { level: 22, minXp: 18500, title: "Tech Specialist" },
  { level: 23, minXp: 20400, title: "Tech Specialist" },
  { level: 24, minXp: 22500, title: "Tech Specialist" },
  { level: 25, minXp: 24800, title: "Tech Specialist" },
  { level: 26, minXp: 27200, title: "Tech Specialist" },
  { level: 27, minXp: 29800, title: "Tech Specialist" },
  { level: 28, minXp: 32500, title: "Tech Specialist" },
  { level: 29, minXp: 35400, title: "Tech Specialist" },
  { level: 30, minXp: 38500, title: "Tech Specialist" },
  { level: 31, minXp: 41700, title: "Tech Specialist" },
  { level: 32, minXp: 45100, title: "Tech Specialist" },
  { level: 33, minXp: 48700, title: "Tech Specialist" },
  { level: 34, minXp: 52400, title: "Tech Specialist" },
  { level: 35, minXp: 40000, title: "Architect" },
  { level: 36, minXp: 44000, title: "Architect" },
  { level: 37, minXp: 48400, title: "Architect" },
  { level: 38, minXp: 53200, title: "Architect" },
  { level: 39, minXp: 58500, title: "Architect" },
  { level: 40, minXp: 64300, title: "Architect" },
  { level: 41, minXp: 70700, title: "Architect" },
  { level: 42, minXp: 77700, title: "Architect" },
  { level: 43, minXp: 85400, title: "Architect" },
  { level: 44, minXp: 89000, title: "Architect" },
  { level: 45, minXp: 92000, title: "Architect" },
  { level: 46, minXp: 94500, title: "Architect" },
  { level: 47, minXp: 96500, title: "Architect" },
  { level: 48, minXp: 98000, title: "Architect" },
  { level: 49, minXp: 99000, title: "Architect" },
  { level: 50, minXp: 100000, title: "Legendary Dev" },
];

export function levelForXp(xp: number): LevelInfo {
  let current = LEVEL_TABLE[0]!;
  for (const entry of LEVEL_TABLE) {
    if (xp >= entry.minXp) current = entry;
    else break;
  }
  return current;
}

export function nextLevelInfo(xp: number): { current: LevelInfo; next: LevelInfo | null; progress: number } {
  const current = levelForXp(xp);
  const next = LEVEL_TABLE.find((l) => l.level === current.level + 1) ?? null;
  if (!next) return { current, next: null, progress: 1 };
  const span = next.minXp - current.minXp;
  const progress = span <= 0 ? 1 : Math.min(1, Math.max(0, (xp - current.minXp) / span));
  return { current, next, progress };
}
