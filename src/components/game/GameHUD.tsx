"use client";

import { motion } from "framer-motion";
import { Clock, Move, Trophy, Lightbulb, ArrowLeft } from "lucide-react";
import { formatTime } from "@/lib/game-utils";
import type { GameStats } from "@/lib/types";

interface GameHUDProps {
  themeName: string;
  stats: GameStats;
  totalPairs: number;
  onRequestHint: () => void;
  isLoadingHint: boolean;
  onExit: () => void;
}

export function GameHUD({
  themeName,
  stats,
  totalPairs,
  onRequestHint,
  isLoadingHint,
  onExit,
}: GameHUDProps) {
  const progress = (stats.matches / totalPairs) * 100;

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-2">
        <button
          onClick={onExit}
          className="flex items-center gap-1.5 rounded-lg px-2 py-1 text-sm text-white/50 transition-colors hover:text-white"
        >
          <ArrowLeft className="h-4 w-4" />
          <span className="hidden sm:inline">Exit</span>
        </button>

        <h2 className="truncate font-display text-sm font-semibold text-white/90 sm:text-base">
          {themeName}
        </h2>

        <button
          onClick={onRequestHint}
          disabled={isLoadingHint}
          className="flex items-center gap-1.5 rounded-lg border border-aurora-violet/30 bg-aurora-violet/10 px-3 py-1.5 text-xs text-aurora-cyan transition-all hover:bg-aurora-violet/20 disabled:opacity-50"
        >
          <Lightbulb className="h-3.5 w-3.5" />
          Hint
        </button>
      </div>

      <div className="grid grid-cols-3 gap-2 sm:gap-3">
        <StatBox icon={Trophy} label="Score" value={stats.score.toString()} />
        <StatBox icon={Move} label="Moves" value={stats.moves.toString()} />
        <StatBox
          icon={Clock}
          label="Time"
          value={formatTime(stats.elapsedSeconds)}
        />
      </div>

      <div className="space-y-1">
        <div className="flex justify-between text-xs text-white/40">
          <span>Memory Mastery</span>
          <span>
            {stats.matches}/{totalPairs} pairs
          </span>
        </div>
        <div className="h-1.5 overflow-hidden rounded-full bg-white/10">
          <motion.div
            className="h-full rounded-full bg-gradient-to-r from-aurora-violet to-aurora-cyan"
            initial={{ width: 0 }}
            animate={{ width: `${progress}%` }}
            transition={{ duration: 0.4 }}
          />
        </div>
      </div>
    </div>
  );
}

function StatBox({
  icon: Icon,
  label,
  value,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  value: string;
}) {
  return (
    <div className="glass rounded-xl px-3 py-2 text-center">
      <div className="flex items-center justify-center gap-1 text-white/40">
        <Icon className="h-3 w-3" />
        <span className="text-[10px] uppercase tracking-wider">{label}</span>
      </div>
      <div className="font-mono text-sm font-semibold text-white sm:text-base">
        {value}
      </div>
    </div>
  );
}