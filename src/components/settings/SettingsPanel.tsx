"use client";

import { motion, AnimatePresence } from "framer-motion";
import { X, Volume2, VolumeX, Image, Grid3x3 } from "lucide-react";
import type { Difficulty, GameSettings } from "@/lib/types";

interface SettingsPanelProps {
  isOpen: boolean;
  onClose: () => void;
  settings: GameSettings;
  onUpdate: (partial: Partial<GameSettings>) => void;
}

export function SettingsPanel({
  isOpen,
  onClose,
  settings,
  onUpdate,
}: SettingsPanelProps) {
  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
          />

          <motion.div
            className="glass-strong fixed bottom-0 left-0 right-0 z-50 rounded-t-2xl p-6 sm:bottom-auto sm:left-1/2 sm:top-1/2 sm:w-full sm:max-w-md sm:-translate-x-1/2 sm:-translate-y-1/2 sm:rounded-2xl"
            initial={{ opacity: 0, y: 100 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 100 }}
          >
            <div className="mb-6 flex items-center justify-between">
              <h3 className="font-display text-lg font-semibold">Settings</h3>
              <button
                onClick={onClose}
                className="rounded-lg p-1 text-white/50 hover:text-white"
                aria-label="Close settings"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="space-y-5">
              <SettingToggle
                icon={settings.soundEnabled ? Volume2 : VolumeX}
                label="Sound Effects"
                description="Flip, match, and win sounds"
                enabled={settings.soundEnabled}
                onChange={(v) => onUpdate({ soundEnabled: v })}
              />

              <SettingToggle
                icon={Image}
                label="AI Image Generation"
                description="Generate card images via OpenRouter (slower)"
                enabled={settings.enableImageGen}
                onChange={(v) => onUpdate({ enableImageGen: v })}
              />

              <SettingToggle
                icon={Grid3x3}
                label="Moving Cards"
                description="Floating animation on unmatched cards"
                enabled={settings.movingCards}
                onChange={(v) => onUpdate({ movingCards: v })}
              />

              <div>
                <label className="mb-2 block text-sm font-medium text-white/70">
                  Difficulty
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {(["easy", "medium", "hard"] as Difficulty[]).map((d) => (
                    <button
                      key={d}
                      onClick={() => onUpdate({ difficulty: d })}
                      className={`rounded-xl px-3 py-2 text-sm capitalize transition-all ${
                        settings.difficulty === d
                          ? "bg-aurora-violet/30 text-white border border-aurora-violet/50"
                          : "bg-white/5 text-white/50 border border-transparent hover:bg-white/10"
                      }`}
                    >
                      {d}
                      <span className="mt-0.5 block text-[10px] text-white/30">
                        {d === "easy" ? "4×4" : d === "medium" ? "4×6" : "6×6"}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

function SettingToggle({
  icon: Icon,
  label,
  description,
  enabled,
  onChange,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  description: string;
  enabled: boolean;
  onChange: (value: boolean) => void;
}) {
  return (
    <div className="flex items-center justify-between gap-4">
      <div className="flex items-start gap-3">
        <Icon className="mt-0.5 h-5 w-5 text-aurora-violet" />
        <div>
          <div className="text-sm font-medium">{label}</div>
          <div className="text-xs text-white/40">{description}</div>
        </div>
      </div>
      <button
        role="switch"
        aria-checked={enabled}
        onClick={() => onChange(!enabled)}
        className={`relative h-7 w-12 rounded-full transition-colors ${
          enabled ? "bg-aurora-violet" : "bg-white/20"
        }`}
      >
        <motion.div
          className="absolute top-0.5 h-6 w-6 rounded-full bg-white shadow"
          animate={{ left: enabled ? 22 : 2 }}
          transition={{ type: "spring", stiffness: 500, damping: 30 }}
        />
      </button>
    </div>
  );
}