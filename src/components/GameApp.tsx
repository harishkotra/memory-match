"use client";

import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import type { GenerateGameResult } from "@/actions/generate-game";
import { Hero } from "@/components/landing/Hero";
import { ThemeInput } from "@/components/landing/ThemeInput";
import { AnimatedBackgroundCards } from "@/components/landing/AnimatedBackgroundCards";
import { LoadingSkeleton } from "@/components/game/LoadingSkeleton";
import { GameBoard } from "@/components/game/GameBoard";
import { WinScreen } from "@/components/win/WinScreen";
import { SettingsPanel } from "@/components/settings/SettingsPanel";
import { Leaderboard } from "@/components/leaderboard/Leaderboard";
import { Footer } from "@/components/ui/Footer";
import { useSettings } from "@/hooks/useSettings";
import {
  addToHistory,
  addToLeaderboard,
  cacheGame,
  getCachedGame,
  getLeaderboard,
  getProgress,
  updateStreakOnWin,
  updateThemeBest,
  recordGamePlayed,
} from "@/lib/storage";
import { markDailyChallengeCompleted } from "@/lib/daily-challenge";
import type { GameData, GameSession, GameStats, PlayerProgress } from "@/lib/types";
import type { LeaderboardEntry } from "@/lib/types";

type AppPhase = "landing" | "loading" | "playing" | "won";

export function GameApp() {
  const { settings, updateSettings, loaded } = useSettings();
  const [phase, setPhase] = useState<AppPhase>("landing");
  const [gameData, setGameData] = useState<GameData | null>(null);
  const [themeInput, setThemeInput] = useState("");
  const [loadingMessageIndex, setLoadingMessageIndex] = useState(0);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [progress, setProgress] = useState<PlayerProgress>(getProgress);
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);
  const [finalStats, setFinalStats] = useState<GameStats | null>(null);
  const [isDaily, setIsDaily] = useState(false);
  const [playKey, setPlayKey] = useState(0);
  const [isGenerating, setIsGenerating] = useState(false);

  useEffect(() => {
    if (loaded) {
      setProgress(getProgress());
      setLeaderboard(getLeaderboard());
    }
  }, [loaded]);

  useEffect(() => {
    if (phase !== "loading") return;
    const interval = setInterval(() => {
      setLoadingMessageIndex((i) => i + 1);
    }, 2500);
    return () => clearInterval(interval);
  }, [phase]);

  const startGame = useCallback(
    async (theme: string, daily = false) => {
      setThemeInput(theme);
      setIsDaily(daily);
      setPhase("loading");
      setLoadingMessageIndex(0);
      setIsGenerating(true);

      const cacheKey = `${theme}-${settings.difficulty}-${settings.enableImageGen}`;
      const cached = getCachedGame<GameData>(cacheKey);

      try {
        let game: GameData;

        if (cached && !daily) {
          game = cached;
          toast.success("Loaded cached game!");
        } else {
          const controller = new AbortController();
          const timeout = setTimeout(() => controller.abort(), 110_000);

          let response: Response;
          try {
            response = await fetch("/api/generate-game", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                theme,
                difficulty: settings.difficulty,
                enableImageGen: settings.enableImageGen,
              }),
              signal: controller.signal,
            });
          } catch (fetchError) {
            if (
              fetchError instanceof Error &&
              fetchError.name === "AbortError"
            ) {
              throw new Error(
                "Generation timed out. Try again or switch to Easy difficulty."
              );
            }
            throw new Error(
              "Could not reach the server. Check your connection and try again."
            );
          } finally {
            clearTimeout(timeout);
          }

          const result = (await response.json()) as GenerateGameResult & {
            game?: GameData;
            error?: string;
          };

          if (!response.ok || !result.game) {
            throw new Error(
              result.error ?? `Generation failed (${response.status})`
            );
          }

          game = result.game;
          cacheGame(cacheKey, game);
        }

        setGameData(game);
        setPhase("playing");
        recordGamePlayed();
        toast.success(`"${game.themeName}" is ready!`);
      } catch (error) {
        const message =
          error instanceof Error ? error.message : "Failed to generate game";
        toast.error(message, { duration: 6000 });
        setPhase("landing");
      } finally {
        setIsGenerating(false);
      }
    },
    [settings.difficulty, settings.enableImageGen]
  );

  const handleWin = useCallback(
    (stats: GameStats) => {
      if (!gameData) return;

      setFinalStats(stats);
      setPhase("won");

      const session: GameSession = {
        id: crypto.randomUUID(),
        themeName: gameData.themeName,
        themeInput,
        score: stats.score,
        moves: stats.moves,
        time: stats.elapsedSeconds,
        difficulty: settings.difficulty,
        completedAt: new Date().toISOString(),
      };

      addToHistory(session);
      addToLeaderboard(session);
      updateThemeBest(
        gameData.themeName,
        stats.score,
        stats.elapsedSeconds,
        stats.moves
      );

      const newProgress = updateStreakOnWin();
      setProgress(newProgress);
      setLeaderboard(getLeaderboard());

      if (isDaily) {
        markDailyChallengeCompleted();
      }
    },
    [gameData, themeInput, settings.difficulty, isDaily]
  );

  const handleExit = () => {
    setPhase("landing");
    setGameData(null);
    setFinalStats(null);
  };

  const handlePlayAgain = () => {
    if (gameData) {
      setFinalStats(null);
      setPlayKey((k) => k + 1);
      setPhase("playing");
    }
  };

  const handleNewTheme = () => {
    setGameData(null);
    setFinalStats(null);
    setPhase("landing");
  };

  if (!loaded) {
    return (
      <div className="flex min-h-dvh items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-aurora-violet border-t-transparent" />
      </div>
    );
  }

  return (
    <main className="relative flex min-h-dvh flex-col">
      {phase === "landing" && <AnimatedBackgroundCards />}

      <div className="relative z-10 mx-auto max-w-5xl px-4 py-8 sm:py-12">
        {phase === "landing" && (
          <div className="space-y-8">
            <Hero />
            <ThemeInput
              onGenerate={(theme, daily) => startGame(theme, daily)}
              isLoading={isGenerating}
              onOpenSettings={() => setSettingsOpen(true)}
            />
            <Leaderboard entries={leaderboard} progress={progress} />
          </div>
        )}

        {phase === "loading" && (
          <LoadingSkeleton messageIndex={loadingMessageIndex} />
        )}

        {phase === "playing" && gameData && (
          <GameBoard
            key={playKey}
            gameData={gameData}
            difficulty={settings.difficulty}
            soundEnabled={settings.soundEnabled}
            movingCards={settings.movingCards}
            onWin={handleWin}
            onExit={handleExit}
          />
        )}

        {phase === "won" && gameData && finalStats && (
          <WinScreen
            gameData={gameData}
            stats={finalStats}
            progress={progress}
            onPlayAgain={handlePlayAgain}
            onNewTheme={handleNewTheme}
          />
        )}
      </div>

      <SettingsPanel
        isOpen={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        settings={settings}
        onUpdate={updateSettings}
      />

      <Footer />
    </main>
  );
}