"use client";

import { useEffect, useRef } from "react";
import { motion } from "framer-motion";
import confetti from "canvas-confetti";
import {
  Trophy,
  RotateCcw,
  Sparkles,
  Share2,
  Flame,
  Clock,
  Move,
} from "lucide-react";
import { GlassCard } from "@/components/ui/GlassCard";
import { formatTime } from "@/lib/game-utils";
import type { GameData, GameStats, PlayerProgress } from "@/lib/types";

interface WinScreenProps {
  gameData: GameData;
  stats: GameStats;
  progress: PlayerProgress;
  onPlayAgain: () => void;
  onNewTheme: () => void;
}

export function WinScreen({
  gameData,
  stats,
  progress,
  onPlayAgain,
  onNewTheme,
}: WinScreenProps) {
  const confettiFired = useRef(false);

  useEffect(() => {
    if (confettiFired.current) return;
    confettiFired.current = true;

    const duration = 3000;
    const end = Date.now() + duration;

    const frame = () => {
      confetti({
        particleCount: 3,
        angle: 60,
        spread: 55,
        origin: { x: 0, y: 0.7 },
        colors: ["#8b5cf6", "#22d3ee", "#f472b6"],
      });
      confetti({
        particleCount: 3,
        angle: 120,
        spread: 55,
        origin: { x: 1, y: 0.7 },
        colors: ["#8b5cf6", "#22d3ee", "#f472b6"],
      });

      if (Date.now() < end) {
        requestAnimationFrame(frame);
      }
    };

    frame();
  }, []);

  const themeBest = progress.themeBests[gameData.themeName];
  const isNewBest = !themeBest || stats.score > themeBest.score;

  const handleShare = async () => {
    const text = `🧠 AI Memory Match\nTheme: ${gameData.themeName}\nScore: ${stats.score}\nTime: ${formatTime(stats.elapsedSeconds)}\nMoves: ${stats.moves}\nStreak: ${progress.streak}🔥`;

    if (navigator.share) {
      try {
        await navigator.share({ title: "AI Memory Match", text });
        return;
      } catch {
        // fall through
      }
    }

    await navigator.clipboard.writeText(text);
  };

  return (
    <motion.div
      className="mx-auto w-full max-w-lg px-4 py-8"
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ type: "spring", stiffness: 200, damping: 20 }}
    >
      <GlassCard className="p-6 sm:p-8" strong>
        <div className="text-center">
          <motion.div
            animate={{ rotate: [0, 10, -10, 0] }}
            transition={{ duration: 0.5, delay: 0.3 }}
          >
            <Trophy className="mx-auto h-16 w-16 text-aurora-gold" />
          </motion.div>

          <h2 className="mt-4 font-display text-3xl font-bold text-gradient">
            You Won!
          </h2>
          <p className="mt-1 text-white/50">{gameData.themeName}</p>

          {isNewBest && (
            <motion.span
              className="mt-2 inline-block rounded-full bg-aurora-magenta/20 px-3 py-1 text-xs text-aurora-magenta"
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.5, type: "spring" }}
            >
              🎉 New Personal Best!
            </motion.span>
          )}
        </div>

        {/* Share card */}
        <div className="mt-6 rounded-xl border border-white/10 bg-void-50/50 p-4">
          <div className="mb-3 flex items-center gap-2 text-sm text-white/60">
            <Sparkles className="h-4 w-4 text-aurora-violet" />
            My AI Theme Results
          </div>

          <div className="grid grid-cols-2 gap-3">
            <ResultStat label="Score" value={stats.score.toString()} />
            <ResultStat
              label="Time"
              value={formatTime(stats.elapsedSeconds)}
              icon={Clock}
            />
            <ResultStat label="Moves" value={stats.moves.toString()} icon={Move} />
            <ResultStat
              label="Streak"
              value={`${progress.streak}🔥`}
              icon={Flame}
            />
          </div>
        </div>

        <div className="mt-6 flex flex-col gap-3">
          <button onClick={onPlayAgain} className="btn-primary flex items-center justify-center gap-2">
            <RotateCcw className="h-4 w-4" />
            Play Again — Same Theme
          </button>

          <button onClick={onNewTheme} className="btn-secondary flex items-center justify-center gap-2">
            <Sparkles className="h-4 w-4" />
            New Theme
          </button>

          <button
            onClick={handleShare}
            className="flex items-center justify-center gap-2 rounded-xl py-2 text-sm text-white/50 transition-colors hover:text-white/80"
          >
            <Share2 className="h-4 w-4" />
            Share Results
          </button>
        </div>
      </GlassCard>
    </motion.div>
  );
}

function ResultStat({
  label,
  value,
  icon: Icon,
}: {
  label: string;
  value: string;
  icon?: React.ComponentType<{ className?: string }>;
}) {
  return (
    <div className="rounded-lg bg-white/5 px-3 py-2">
      <div className="flex items-center gap-1 text-[10px] uppercase tracking-wider text-white/40">
        {Icon && <Icon className="h-3 w-3" />}
        {label}
      </div>
      <div className="font-mono text-lg font-semibold">{value}</div>
    </div>
  );
}