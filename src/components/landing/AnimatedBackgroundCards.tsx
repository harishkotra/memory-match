"use client";

import { motion } from "framer-motion";

const DEMO_CARDS = [
  { emoji: "🚀", gradient: "linear-gradient(135deg, #667eea, #764ba2)" },
  { emoji: "🐙", gradient: "linear-gradient(135deg, #f093fb, #f5576c)" },
  { emoji: "⚡", gradient: "linear-gradient(135deg, #4facfe, #00f2fe)" },
  { emoji: "🌸", gradient: "linear-gradient(135deg, #fa709a, #fee140)" },
  { emoji: "🔮", gradient: "linear-gradient(135deg, #a18cd1, #fbc2eb)" },
  { emoji: "🎭", gradient: "linear-gradient(135deg, #ff9a9e, #fecfef)" },
];

export function AnimatedBackgroundCards() {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden">
      {DEMO_CARDS.map((card, i) => (
        <motion.div
          key={i}
          className="absolute h-20 w-14 rounded-lg sm:h-24 sm:w-16"
          style={{
            left: `${10 + (i * 15) % 80}%`,
            top: `${15 + (i * 12) % 70}%`,
            background: card.gradient,
            opacity: 0.15,
          }}
          animate={{
            rotateY: [0, 180, 360],
            y: [0, -20, 0],
            rotateZ: [0, 5, -5, 0],
          }}
          transition={{
            duration: 6 + i,
            repeat: Infinity,
            ease: "easeInOut",
            delay: i * 0.8,
          }}
        >
          <div className="flex h-full items-center justify-center text-2xl opacity-60">
            {card.emoji}
          </div>
        </motion.div>
      ))}

      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-void/50 to-void" />
    </div>
  );
}