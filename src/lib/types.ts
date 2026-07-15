export type Difficulty = "easy" | "medium" | "hard";

export interface CardData {
  id: string;
  pairId: string;
  imagePrompt: string;
  emoji: string;
  label: string;
  gradient: string;
  imageUrl?: string;
}

export interface GameData {
  themeName: string;
  backgroundPrompt: string;
  cardCount: number;
  cards: CardData[];
  hintPool: string[];
  backDesign: {
    pattern: string;
    accentColor: string;
  };
}

export interface BoardCard extends CardData {
  index: number;
  isFlipped: boolean;
  isMatched: boolean;
}

export interface GameSettings {
  enableImageGen: boolean;
  difficulty: Difficulty;
  soundEnabled: boolean;
  movingCards: boolean;
}

export interface GameStats {
  score: number;
  moves: number;
  matches: number;
  misses: number;
  elapsedSeconds: number;
  hintsUsed: number;
}

export interface GameSession {
  id: string;
  themeName: string;
  themeInput: string;
  score: number;
  moves: number;
  time: number;
  difficulty: Difficulty;
  completedAt: string;
}

export interface LeaderboardEntry extends GameSession {
  rank?: number;
}

export interface PlayerProgress {
  streak: number;
  lastPlayedDate: string;
  totalGames: number;
  totalWins: number;
  masteryPercent: number;
  themeBests: Record<string, { score: number; time: number; moves: number }>;
}

export interface HintRequest {
  themeName: string;
  flippedCards: Array<{ pairId: string; label: string; emoji: string }>;
  matchedPairIds: string[];
  unmatchedCount: number;
  moves: number;
  misses: number;
  hintPool: string[];
}

export interface HintResponse {
  hint: string;
  source: "ai" | "pool";
}

export const DEFAULT_SETTINGS: GameSettings = {
  enableImageGen: false,
  difficulty: "easy",
  soundEnabled: true,
  movingCards: false,
};

export const DIFFICULTY_CONFIG: Record<
  Difficulty,
  { pairs: number; cardCount: number; cols: number; movingCards: boolean }
> = {
  easy: { pairs: 8, cardCount: 16, cols: 4, movingCards: false },
  medium: { pairs: 12, cardCount: 24, cols: 4, movingCards: true },
  hard: { pairs: 18, cardCount: 36, cols: 6, movingCards: true },
};