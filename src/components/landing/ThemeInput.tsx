"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Wand2, Loader2, Calendar, Settings } from "lucide-react";
import { GlassCard } from "@/components/ui/GlassCard";
import { getDailyChallengeTheme } from "@/lib/daily-challenge";

const SUGGESTIONS = [
  "cute space animals",
  "cyberpunk cities",
  "fantasy potions",
  "underwater steampunk",
  "kawaii desserts",
  "neon jungle wildlife",
];

interface ThemeInputProps {
  onGenerate: (theme: string, isDaily?: boolean) => void;
  isLoading: boolean;
  onOpenSettings: () => void;
}

export function ThemeInput({
  onGenerate,
  isLoading,
  onOpenSettings,
}: ThemeInputProps) {
  const [theme, setTheme] = useState("");
  const dailyTheme = getDailyChallengeTheme();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (theme.trim() && !isLoading) {
      onGenerate(theme.trim());
    }
  };

  return (
    <GlassCard className="mx-auto w-full max-w-xl p-6 sm:p-8" strong>
      <form onSubmit={handleSubmit} className="space-y-4">
        <label htmlFor="theme" className="block text-sm font-medium text-white/70">
          Enter your theme
        </label>
        <div className="relative">
          <input
            id="theme"
            type="text"
            value={theme}
            onChange={(e) => setTheme(e.target.value)}
            placeholder="e.g. cute space animals, cyberpunk cities..."
            className="w-full rounded-xl border border-white/10 bg-void-50/80 px-4 py-3.5 pr-12 font-body text-white placeholder:text-white/30 outline-none transition-all focus:border-aurora-violet/50 focus:ring-2 focus:ring-aurora-violet/20"
            disabled={isLoading}
            autoComplete="off"
          />
          <Wand2 className="absolute right-4 top-1/2 h-5 w-5 -translate-y-1/2 text-aurora-violet/50" />
        </div>

        <div className="flex flex-wrap gap-2">
          {SUGGESTIONS.map((suggestion) => (
            <button
              key={suggestion}
              type="button"
              onClick={() => setTheme(suggestion)}
              className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs text-white/50 transition-all hover:border-aurora-violet/30 hover:bg-aurora-violet/10 hover:text-white/80"
              disabled={isLoading}
            >
              {suggestion}
            </button>
          ))}
        </div>

        <div className="flex flex-col gap-3 sm:flex-row">
          <motion.button
            type="submit"
            className="btn-primary flex flex-1 items-center justify-center gap-2 disabled:opacity-50"
            disabled={!theme.trim() || isLoading}
            whileTap={{ scale: 0.98 }}
          >
            {isLoading ? (
              <>
                <Loader2 className="h-5 w-5 animate-spin" />
                AI is crafting your game...
              </>
            ) : (
              <>
                <Wand2 className="h-5 w-5" />
                Generate Game
              </>
            )}
          </motion.button>

          <button
            type="button"
            onClick={() => onGenerate(dailyTheme, true)}
            className="btn-secondary flex items-center justify-center gap-2"
            disabled={isLoading}
          >
            <Calendar className="h-4 w-4" />
            Daily Challenge
          </button>

          <button
            type="button"
            onClick={onOpenSettings}
            className="btn-secondary flex items-center justify-center gap-2 sm:px-4"
            aria-label="Settings"
          >
            <Settings className="h-4 w-4" />
            <span className="sm:hidden">Settings</span>
          </button>
        </div>
      </form>
    </GlassCard>
  );
}