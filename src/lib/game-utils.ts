import type { BoardCard, CardData, Difficulty, GameStats } from "./types";
import { DIFFICULTY_CONFIG } from "./types";

export function shuffle<T>(array: T[]): T[] {
  const result = [...array];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

export function validateCardDeck(
  cards: CardData[],
  expectedCardCount: number
): { valid: boolean; error?: string } {
  if (cards.length !== expectedCardCount) {
    return {
      valid: false,
      error: `Expected ${expectedCardCount} cards, got ${cards.length}`,
    };
  }

  const pairCounts = new Map<string, number>();
  for (const card of cards) {
    pairCounts.set(card.pairId, (pairCounts.get(card.pairId) ?? 0) + 1);
  }

  const expectedPairs = expectedCardCount / 2;
  if (pairCounts.size !== expectedPairs) {
    return {
      valid: false,
      error: `Expected ${expectedPairs} unique pairs, got ${pairCounts.size}`,
    };
  }

  for (const [pairId, count] of pairCounts) {
    if (count !== 2) {
      return {
        valid: false,
        error: `Pair "${pairId}" has ${count} cards (need exactly 2)`,
      };
    }
  }

  const uniqueFronts = new Set(cards.map((c) => `${c.emoji}|${c.label}`));
  if (uniqueFronts.size < expectedPairs) {
    return {
      valid: false,
      error: `Only ${uniqueFronts.size} visually distinct cards (need ${expectedPairs})`,
    };
  }

  return { valid: true };
}

export function createBoard(cards: CardData[]): BoardCard[] {
  return shuffle(cards).map((card, index) => ({
    ...card,
    index,
    isFlipped: false,
    isMatched: false,
  }));
}

export function getGridConfig(cardCount: number, difficulty: Difficulty) {
  const config = DIFFICULTY_CONFIG[difficulty];
  if (cardCount <= 16) return { cols: 4, rows: 4 };
  if (cardCount <= 24) return { cols: 4, rows: 6 };
  return { cols: config.cols, rows: Math.ceil(cardCount / config.cols) };
}

export function calculateScore(
  stats: Pick<GameStats, "matches" | "moves" | "misses" | "elapsedSeconds" | "hintsUsed">,
  totalPairs: number
): number {
  const base = totalPairs * 100;
  const timeBonus = Math.max(0, 300 - stats.elapsedSeconds * 2);
  const movePenalty = stats.moves * 3;
  const missPenalty = stats.misses * 8;
  const hintPenalty = stats.hintsUsed * 15;
  const accuracyBonus = Math.round(
    (stats.matches / Math.max(stats.moves, 1)) * 50
  );

  return Math.max(
    100,
    Math.round(base + timeBonus + accuracyBonus - movePenalty - missPenalty - hintPenalty)
  );
}

export function formatTime(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins}:${secs.toString().padStart(2, "0")}`;
}

export function getMasteryPercent(totalWins: number, totalGames: number): number {
  if (totalGames === 0) return 0;
  return Math.min(100, Math.round((totalWins / totalGames) * 100));
}

export function hashString(str: string): number {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = (hash << 5) - hash + str.charCodeAt(i);
    hash |= 0;
  }
  return Math.abs(hash);
}