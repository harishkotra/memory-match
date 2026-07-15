"use client";

import { Trophy, Medal } from "lucide-react";
import { GlassCard } from "@/components/ui/GlassCard";
import { formatTime } from "@/lib/game-utils";
import type { LeaderboardEntry, PlayerProgress } from "@/lib/types";

interface LeaderboardProps {
  entries: LeaderboardEntry[];
  progress: PlayerProgress;
}

export function Leaderboard({ entries, progress }: LeaderboardProps) {
  return (
    <div className="mx-auto w-full max-w-xl space-y-4 px-4">
      <GlassCard className="p-4">
        <div className="mb-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Trophy className="h-5 w-5 text-aurora-gold" />
            <h3 className="font-display font-semibold">Local Leaderboard</h3>
          </div>
          <span className="text-xs text-white/30">
            {/* Supabase: sync for global leaderboard */}
            Local only
          </span>
        </div>

        {entries.length === 0 ? (
          <p className="py-4 text-center text-sm text-white/40">
            Complete a game to appear on the board
          </p>
        ) : (
          <div className="space-y-2">
            {entries.slice(0, 5).map((entry) => (
              <div
                key={entry.id}
                className="flex items-center gap-3 rounded-lg bg-white/5 px-3 py-2"
              >
                <RankBadge rank={entry.rank ?? 0} />
                <div className="min-w-0 flex-1">
                  <div className="truncate text-sm font-medium">
                    {entry.themeName}
                  </div>
                  <div className="text-xs text-white/40">
                    {formatTime(entry.time)} · {entry.moves} moves
                  </div>
                </div>
                <div className="font-mono text-sm font-semibold text-aurora-cyan">
                  {entry.score}
                </div>
              </div>
            ))}
          </div>
        )}
      </GlassCard>

      <GlassCard className="p-4">
        <div className="grid grid-cols-3 gap-3 text-center">
          <div>
            <div className="text-2xl font-bold text-aurora-magenta">
              {progress.streak}
            </div>
            <div className="text-xs text-white/40">Day Streak</div>
          </div>
          <div>
            <div className="text-2xl font-bold text-aurora-cyan">
              {progress.totalWins}
            </div>
            <div className="text-xs text-white/40">Total Wins</div>
          </div>
          <div>
            <div className="text-2xl font-bold text-aurora-violet">
              {progress.masteryPercent}%
            </div>
            <div className="text-xs text-white/40">Mastery</div>
          </div>
        </div>

        <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-white/10">
          <div
            className="h-full rounded-full bg-gradient-to-r from-aurora-violet to-aurora-cyan transition-all duration-500"
            style={{ width: `${progress.masteryPercent}%` }}
          />
        </div>
      </GlassCard>
    </div>
  );
}

function RankBadge({ rank }: { rank: number }) {
  if (rank === 1) return <Medal className="h-5 w-5 text-yellow-400" />;
  if (rank === 2) return <Medal className="h-5 w-5 text-gray-300" />;
  if (rank === 3) return <Medal className="h-5 w-5 text-amber-600" />;
  return (
    <span className="flex h-5 w-5 items-center justify-center text-xs text-white/40">
      {rank}
    </span>
  );
}