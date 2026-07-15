import type { GameSession, LeaderboardEntry, PlayerProgress } from "./types";

const KEYS = {
  progress: "mm-progress",
  history: "mm-history",
  leaderboard: "mm-leaderboard",
  settings: "mm-settings",
  cachedGame: "mm-cached-game",
} as const;

const DEFAULT_PROGRESS: PlayerProgress = {
  streak: 0,
  lastPlayedDate: "",
  totalGames: 0,
  totalWins: 0,
  masteryPercent: 0,
  themeBests: {},
};

function safeParse<T>(value: string | null, fallback: T): T {
  if (!value) return fallback;
  try {
    return JSON.parse(value) as T;
  } catch {
    return fallback;
  }
}

export function getProgress(): PlayerProgress {
  if (typeof window === "undefined") return DEFAULT_PROGRESS;
  return safeParse(localStorage.getItem(KEYS.progress), DEFAULT_PROGRESS);
}

export function saveProgress(progress: PlayerProgress): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(KEYS.progress, JSON.stringify(progress));
}

export function getHistory(): GameSession[] {
  if (typeof window === "undefined") return [];
  return safeParse(localStorage.getItem(KEYS.history), []);
}

export function addToHistory(session: GameSession): void {
  if (typeof window === "undefined") return;
  const history = getHistory();
  history.unshift(session);
  localStorage.setItem(KEYS.history, JSON.stringify(history.slice(0, 50)));
}

export function getLeaderboard(): LeaderboardEntry[] {
  if (typeof window === "undefined") return [];
  const entries = safeParse<LeaderboardEntry[]>(
    localStorage.getItem(KEYS.leaderboard),
    []
  );
  return entries
    .sort((a, b) => b.score - a.score)
    .slice(0, 20)
    .map((entry, i) => ({ ...entry, rank: i + 1 }));
}

export function addToLeaderboard(session: GameSession): void {
  if (typeof window === "undefined") return;
  const board = safeParse<LeaderboardEntry[]>(
    localStorage.getItem(KEYS.leaderboard),
    []
  );
  board.push(session);
  localStorage.setItem(
    KEYS.leaderboard,
    JSON.stringify(
      board.sort((a, b) => b.score - a.score).slice(0, 20)
    )
  );
}

export function updateStreakOnWin(): PlayerProgress {
  const progress = getProgress();
  const today = new Date().toISOString().split("T")[0];
  const yesterday = new Date(Date.now() - 86400000)
    .toISOString()
    .split("T")[0];

  let newStreak = progress.streak;
  if (progress.lastPlayedDate === today) {
    // same day, keep streak
  } else if (progress.lastPlayedDate === yesterday) {
    newStreak += 1;
  } else {
    newStreak = 1;
  }

  const updated: PlayerProgress = {
    ...progress,
    streak: newStreak,
    lastPlayedDate: today,
    totalGames: progress.totalGames + 1,
    totalWins: progress.totalWins + 1,
    masteryPercent: getMasteryPercent(progress.totalWins + 1, progress.totalGames + 1),
  };

  saveProgress(updated);
  return updated;
}

export function recordGamePlayed(): void {
  const progress = getProgress();
  saveProgress({
    ...progress,
    totalGames: progress.totalGames + 1,
    masteryPercent: getMasteryPercent(progress.totalWins, progress.totalGames + 1),
  });
}

function getMasteryPercent(wins: number, games: number): number {
  if (games === 0) return 0;
  return Math.min(100, Math.round((wins / games) * 100));
}

export function updateThemeBest(
  themeName: string,
  score: number,
  time: number,
  moves: number
): void {
  const progress = getProgress();
  const current = progress.themeBests[themeName];
  if (!current || score > current.score) {
    progress.themeBests[themeName] = { score, time, moves };
    saveProgress(progress);
  }
}

export function cacheGame(key: string, data: unknown): void {
  if (typeof window === "undefined") return;
  sessionStorage.setItem(`${KEYS.cachedGame}-${key}`, JSON.stringify(data));
}

export function getCachedGame<T>(key: string): T | null {
  if (typeof window === "undefined") return null;
  return safeParse<T | null>(
    sessionStorage.getItem(`${KEYS.cachedGame}-${key}`),
    null
  );
}

// Supabase integration point:
// export async function syncLeaderboardToSupabase(entry: GameSession) { ... }
// export async function fetchGlobalLeaderboard() { ... }