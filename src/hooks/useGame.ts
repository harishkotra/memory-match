"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import confetti from "canvas-confetti";
import {
  calculateScore,
  createBoard,
  getGridConfig,
} from "@/lib/game-utils";
import type {
  BoardCard,
  Difficulty,
  GameData,
  GameStats,
  HintResponse,
} from "@/lib/types";
import { DIFFICULTY_CONFIG } from "@/lib/types";
import { sounds } from "@/lib/sounds";

const HINT_MISS_THRESHOLD = 4;
const FLIP_BACK_DELAY = 900;
const MAX_AI_HINTS_PER_GAME = 2;
const AI_HINT_COOLDOWN_MS = 30_000;

interface UseGameOptions {
  gameData: GameData;
  difficulty: Difficulty;
  soundEnabled: boolean;
  movingCards: boolean;
  onWin: (stats: GameStats) => void;
}

export function useGame({
  gameData,
  difficulty,
  soundEnabled,
  onWin,
}: UseGameOptions) {
  const [board, setBoard] = useState<BoardCard[]>(() =>
    createBoard(gameData.cards)
  );
  const [flippedIndices, setFlippedIndices] = useState<number[]>([]);
  const [isLocked, setIsLocked] = useState(false);
  const [stats, setStats] = useState<Omit<GameStats, "score">>({
    moves: 0,
    matches: 0,
    misses: 0,
    elapsedSeconds: 0,
    hintsUsed: 0,
  });
  const [currentHint, setCurrentHint] = useState<string | null>(null);
  const [isLoadingHint, setIsLoadingHint] = useState(false);

  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const hasWonRef = useRef(false);
  const lastAutoHintMissRef = useRef(0);
  const usedPoolHintIndicesRef = useRef<Set<number>>(new Set());
  const aiHintsUsedRef = useRef(0);
  const lastAiHintAtRef = useRef(0);

  const totalPairs = DIFFICULTY_CONFIG[difficulty].pairs;
  const grid = getGridConfig(gameData.cardCount, difficulty);

  useEffect(() => {
    timerRef.current = setInterval(() => {
      setStats((prev) => ({
        ...prev,
        elapsedSeconds: prev.elapsedSeconds + 1,
      }));
    }, 1000);

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, []);

  const score = useMemo(
    () => calculateScore(stats, totalPairs),
    [stats, totalPairs]
  );

  const fullStats: GameStats = useMemo(
    () => ({ ...stats, score }),
    [stats, score]
  );

  const playSound = useCallback(
    (fn: () => void) => {
      if (soundEnabled) fn();
    },
    [soundEnabled]
  );

  const pickPoolHint = useCallback((): string | null => {
    const pool = gameData.hintPool;
    if (!pool.length) return null;

    const available = pool
      .map((_, index) => index)
      .filter((index) => !usedPoolHintIndicesRef.current.has(index));

    if (!available.length) return null;

    const picked =
      available[Math.floor(Math.random() * available.length)];
    usedPoolHintIndicesRef.current.add(picked);
    return pool[picked];
  }, [gameData.hintPool]);

  const revealHint = useCallback(
    (hint: string) => {
      setCurrentHint(hint);
      playSound(sounds.hint);
      setStats((prev) => ({ ...prev, hintsUsed: prev.hintsUsed + 1 }));
    },
    [playSound]
  );

  const fetchAiHint = useCallback(async (): Promise<HintResponse> => {
    const flipped = board.filter((c) => c.isFlipped && !c.isMatched);
    const matchedPairIds = [
      ...new Set(board.filter((c) => c.isMatched).map((c) => c.pairId)),
    ];

    const response = await fetch("/api/get-hint", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        themeName: gameData.themeName,
        flippedCards: flipped.map((c) => ({
          pairId: c.pairId,
          label: c.label,
          emoji: c.emoji,
        })),
        matchedPairIds,
        unmatchedCount: board.filter((c) => !c.isMatched).length,
        moves: stats.moves,
        misses: stats.misses,
        hintPool: gameData.hintPool,
      }),
    });

    if (!response.ok) {
      throw new Error("Failed to fetch AI hint");
    }

    return response.json() as Promise<HintResponse>;
  }, [board, gameData, stats.moves, stats.misses]);

  const requestHint = useCallback(
    async (preferAi = false) => {
      if (isLoadingHint) return;

      if (!preferAi) {
        const poolHint = pickPoolHint();
        if (poolHint) {
          revealHint(poolHint);
          return { source: "pool" as const };
        }
      }

      if (aiHintsUsedRef.current >= MAX_AI_HINTS_PER_GAME) {
        const fallback = pickPoolHint();
        revealHint(
          fallback ?? "You've used all AI hints. Trust your memory!"
        );
        return { source: "pool" as const };
      }

      const elapsed = Date.now() - lastAiHintAtRef.current;
      if (elapsed < AI_HINT_COOLDOWN_MS) {
        const fallback = pickPoolHint();
        if (fallback) {
          revealHint(fallback);
          return { source: "pool" as const };
        }
        revealHint("AI hint cooling down — try again in a moment.");
        return { source: "pool" as const };
      }

      setIsLoadingHint(true);
      try {
        const response = await fetchAiHint();
        revealHint(response.hint);
        if (response.source === "ai") {
          aiHintsUsedRef.current += 1;
          lastAiHintAtRef.current = Date.now();
        }
        return response;
      } catch {
        const fallback = pickPoolHint();
        revealHint(fallback ?? "Look for cards with similar themes.");
        return { source: "pool" as const };
      } finally {
        setIsLoadingHint(false);
      }
    },
    [fetchAiHint, isLoadingHint, pickPoolHint, revealHint]
  );

  // Auto hints: local pool only — zero LLM calls
  useEffect(() => {
    const { misses } = stats;
    if (
      misses > 0 &&
      misses % HINT_MISS_THRESHOLD === 0 &&
      misses !== lastAutoHintMissRef.current
    ) {
      lastAutoHintMissRef.current = misses;
      const poolHint = pickPoolHint();
      if (poolHint) {
        revealHint(poolHint);
      }
    }
  }, [stats.misses, pickPoolHint, revealHint]);

  const handleCardClick = useCallback(
    (index: number) => {
      if (isLocked) return;

      const card = board[index];
      if (card.isFlipped || card.isMatched) return;
      if (flippedIndices.length >= 2) return;

      playSound(sounds.flip);

      const newBoard = board.map((c, i) =>
        i === index ? { ...c, isFlipped: true } : c
      );
      setBoard(newBoard);

      const newFlipped = [...flippedIndices, index];
      setFlippedIndices(newFlipped);

      if (newFlipped.length === 2) {
        setIsLocked(true);
        const [firstIdx, secondIdx] = newFlipped;
        const first = newBoard[firstIdx];
        const second = newBoard[secondIdx];

        setStats((prev) => ({ ...prev, moves: prev.moves + 1 }));

        if (first.pairId === second.pairId) {
          playSound(sounds.match);
          confetti({
            particleCount: 40,
            spread: 50,
            origin: { y: 0.7 },
            colors: ["#8b5cf6", "#22d3ee", "#f472b6"],
          });

          setTimeout(() => {
            setBoard((prev) =>
              prev.map((c, i) =>
                i === firstIdx || i === secondIdx
                  ? { ...c, isMatched: true, isFlipped: true }
                  : c
              )
            );
            setFlippedIndices([]);
            setIsLocked(false);

            setStats((prev) => {
              const newMatches = prev.matches + 1;
              const newStats = { ...prev, matches: newMatches };

              if (newMatches >= totalPairs && !hasWonRef.current) {
                hasWonRef.current = true;
                if (timerRef.current) clearInterval(timerRef.current);
                playSound(sounds.win);
                onWin({
                  ...newStats,
                  score: calculateScore(newStats, totalPairs),
                });
              }

              return newStats;
            });
          }, 400);
        } else {
          playSound(sounds.mismatch);
          setStats((prev) => ({ ...prev, misses: prev.misses + 1 }));

          setTimeout(() => {
            setBoard((prev) =>
              prev.map((c, i) =>
                newFlipped.includes(i) && !c.isMatched
                  ? { ...c, isFlipped: false }
                  : c
              )
            );
            setFlippedIndices([]);
            setIsLocked(false);
          }, FLIP_BACK_DELAY);
        }
      }
    },
    [board, flippedIndices, isLocked, playSound, totalPairs, onWin]
  );

  return {
    board,
    stats: fullStats,
    grid,
    currentHint,
    isLoadingHint,
    isLocked,
    handleCardClick,
    dismissHint: () => setCurrentHint(null),
    requestHint,
  };
}