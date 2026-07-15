"use client";

import { motion } from "framer-motion";
import { Sparkles } from "lucide-react";

const LOADING_MESSAGES = [
  "Dreaming up your theme...",
  "Painting card artwork...",
  "Weaving memory pairs...",
  "Brewing clever hints...",
  "Polishing the board...",
];

interface LoadingSkeletonProps {
  messageIndex?: number;
}

export function LoadingSkeleton({ messageIndex = 0 }: LoadingSkeletonProps) {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center gap-8 px-4">
      <motion.div
        className="flex items-center gap-3 text-aurora-cyan"
        animate={{ opacity: [0.5, 1, 0.5] }}
        transition={{ duration: 2, repeat: Infinity }}
      >
        <Sparkles className="h-6 w-6" />
        <span className="font-display text-lg font-medium">
          {LOADING_MESSAGES[messageIndex % LOADING_MESSAGES.length]}
        </span>
      </motion.div>

      <div className="grid grid-cols-4 gap-3 sm:gap-4">
        {Array.from({ length: 16 }).map((_, i) => (
          <motion.div
            key={i}
            className="h-16 w-12 rounded-lg shimmer-skeleton sm:h-20 sm:w-16"
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{
              opacity: 1,
              scale: 1,
              rotateY: [0, 180, 360],
            }}
            transition={{
              opacity: { delay: i * 0.05 },
              scale: { delay: i * 0.05 },
              rotateY: {
                duration: 3,
                repeat: Infinity,
                delay: i * 0.15,
                ease: "easeInOut",
              },
            }}
          />
        ))}
      </div>

      <div className="h-1.5 w-48 overflow-hidden rounded-full bg-white/10">
        <motion.div
          className="h-full rounded-full bg-gradient-to-r from-aurora-violet via-aurora-cyan to-aurora-magenta"
          animate={{ x: ["-100%", "100%"] }}
          transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
          style={{ width: "50%" }}
        />
      </div>
    </div>
  );
}