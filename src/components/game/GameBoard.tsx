"use client";

import { useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import confetti from "canvas-confetti";
import { toast } from "sonner";
import { MemoryCard } from "./MemoryCard";
import { GameHUD } from "./GameHUD";
import { useGame } from "@/hooks/useGame";
import type { Difficulty, GameData, GameStats } from "@/lib/types";
import { DIFFICULTY_CONFIG } from "@/lib/types";

interface GameBoardProps {
  gameData: GameData;
  difficulty: Difficulty;
  soundEnabled: boolean;
  movingCards: boolean;
  onWin: (stats: GameStats) => void;
  onExit: () => void;
}

export function GameBoard({
  gameData,
  difficulty,
  soundEnabled,
  movingCards,
  onWin,
  onExit,
}: GameBoardProps) {
  const handleWin = useCallback(
    (stats: GameStats) => {
      confetti({
        particleCount: 150,
        spread: 80,
        origin: { y: 0.6 },
        colors: ["#8b5cf6", "#22d3ee", "#f472b6", "#fbbf24"],
      });
      onWin(stats);
    },
    [onWin]
  );

  const {
    board,
    stats,
    grid,
    currentHint,
    isLoadingHint,
    isLocked,
    handleCardClick,
    dismissHint,
    requestHint,
  } = useGame({
    gameData,
    difficulty,
    soundEnabled,
    movingCards,
    onWin: handleWin,
  });

  const totalPairs = DIFFICULTY_CONFIG[difficulty].pairs;
  const shouldFloat =
    movingCards || DIFFICULTY_CONFIG[difficulty].movingCards;
  const cardSize = grid.cols >= 6 ? "sm" : "md";

  return (
    <div className="relative mx-auto w-full max-w-4xl space-y-4 px-4 py-4">
      {/* Themed background */}
      <motion.div
        className="pointer-events-none fixed inset-0 -z-10 opacity-30"
        animate={{
          background: [
            `radial-gradient(ellipse at 20% 50%, rgba(139,92,246,0.3) 0%, transparent 50%)`,
            `radial-gradient(ellipse at 80% 50%, rgba(34,211,238,0.3) 0%, transparent 50%)`,
            `radial-gradient(ellipse at 50% 80%, rgba(244,114,182,0.3) 0%, transparent 50%)`,
            `radial-gradient(ellipse at 20% 50%, rgba(139,92,246,0.3) 0%, transparent 50%)`,
          ],
        }}
        transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
      />

      <GameHUD
        themeName={gameData.themeName}
        stats={stats}
        totalPairs={totalPairs}
        onRequestHint={async () => {
          const result = await requestHint(false);
          if (result?.source === "ai") {
            toast.info("AI hint generated");
          }
        }}
        isLoadingHint={isLoadingHint}
        onExit={onExit}
      />

      <AnimatePresence>
        {currentHint && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="glass-strong mx-auto max-w-md rounded-xl p-4 text-center"
          >
            <p className="text-sm text-aurora-cyan">💡 {currentHint}</p>
            <button
              onClick={dismissHint}
              className="mt-2 text-xs text-white/40 hover:text-white/70"
            >
              Dismiss
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      <motion.div
        className="mx-auto grid justify-center gap-2 sm:gap-3"
        style={{
          gridTemplateColumns: `repeat(${grid.cols}, minmax(0, 1fr))`,
          maxWidth: grid.cols >= 6 ? "100%" : "fit-content",
        }}
        layout
      >
        {board.map((card) => (
          <MemoryCard
            key={`${card.id}-${card.index}`}
            card={card}
            onClick={() => handleCardClick(card.index)}
            disabled={isLocked}
            accentColor={gameData.backDesign.accentColor}
            pattern={gameData.backDesign.pattern}
            floating={shouldFloat && !card.isMatched}
            size={cardSize}
          />
        ))}
      </motion.div>
    </div>
  );
}