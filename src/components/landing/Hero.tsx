"use client";

import { motion } from "framer-motion";
import { Sparkles, Brain, Zap } from "lucide-react";

export function Hero() {
  return (
    <motion.div
      className="text-center"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6 }}
    >
      <motion.div
        className="mb-4 inline-flex items-center gap-2 rounded-full border border-aurora-violet/30 bg-aurora-violet/10 px-4 py-1.5 text-sm text-aurora-cyan"
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ delay: 0.2 }}
      >
        <Sparkles className="h-4 w-4" />
        <span>100% AI-Generated Every Game</span>
      </motion.div>

      <h1 className="font-display text-4xl font-bold tracking-tight sm:text-6xl lg:text-7xl">
        <span className="text-gradient">Memory</span>
        <br />
        <span className="text-white">Reimagined</span>
      </h1>

      <p className="mx-auto mt-4 max-w-lg text-base text-white/60 sm:text-lg">
        Enter any theme. AI crafts unique cards, hints, and visuals.
        No two games are ever the same.
      </p>

      <div className="mt-6 flex flex-wrap items-center justify-center gap-4 text-sm text-white/40">
        <span className="flex items-center gap-1.5">
          <Brain className="h-4 w-4 text-aurora-violet" />
          Dynamic Themes
        </span>
        <span className="flex items-center gap-1.5">
          <Zap className="h-4 w-4 text-aurora-cyan" />
          Smart Hints
        </span>
        <span className="flex items-center gap-1.5">
          <Sparkles className="h-4 w-4 text-aurora-magenta" />
          AI Art Cards
        </span>
      </div>
    </motion.div>
  );
}