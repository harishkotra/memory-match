"use client";

import { motion } from "framer-motion";
import Image from "next/image";
import type { BoardCard } from "@/lib/types";

interface MemoryCardProps {
  card: BoardCard;
  onClick: () => void;
  disabled: boolean;
  accentColor: string;
  pattern: string;
  floating?: boolean;
  size?: "sm" | "md" | "lg";
}

export function MemoryCard({
  card,
  onClick,
  disabled,
  accentColor,
  pattern,
  floating = false,
  size = "md",
}: MemoryCardProps) {
  const isRevealed = card.isFlipped || card.isMatched;
  const sizeClasses = {
    sm: "h-14 w-10 sm:h-16 sm:w-12",
    md: "h-16 w-12 sm:h-20 sm:w-16",
    lg: "h-20 w-14 sm:h-24 sm:w-[4.5rem]",
  };

  return (
    <motion.button
      type="button"
      onClick={onClick}
      disabled={disabled || card.isMatched}
      className={`card-perspective ${sizeClasses[size]} cursor-pointer disabled:cursor-default`}
      whileHover={!disabled && !card.isMatched ? { y: -4, scale: 1.02 } : {}}
      animate={
        floating && !card.isMatched
          ? {
              y: [0, -6, 0],
              rotate: [0, 1, -1, 0],
            }
          : {}
      }
      transition={
        floating
          ? { duration: 4 + (card.index % 3), repeat: Infinity, ease: "easeInOut" }
          : { type: "spring", stiffness: 300, damping: 20 }
      }
      aria-label={isRevealed ? card.label : "Hidden card"}
    >
      <motion.div
        className="card-inner relative h-full w-full"
        animate={{ rotateY: isRevealed ? 180 : 0 }}
        transition={{ duration: 0.6, type: "spring", stiffness: 200, damping: 20 }}
      >
        {/* Front (face down) */}
        <div
          className="card-face absolute inset-0 rounded-xl shadow-lg"
          style={{
            background: `linear-gradient(145deg, ${accentColor}33, #12121f)`,
            border: `1px solid ${accentColor}44`,
          }}
        >
          <div
            className="absolute inset-1 rounded-lg opacity-30"
            style={{
              backgroundImage: `repeating-linear-gradient(45deg, ${accentColor}22 0px, ${accentColor}22 2px, transparent 2px, transparent 8px)`,
            }}
          />
          <div className="flex h-full flex-col items-center justify-center gap-0.5 p-1">
            <div
              className="flex h-7 w-7 items-center justify-center rounded-full text-sm font-bold text-white/50"
              style={{
                background: `radial-gradient(circle, ${accentColor}88, ${accentColor}22)`,
                border: `1px solid ${accentColor}55`,
              }}
            >
              ?
            </div>
            <span className="text-[7px] uppercase tracking-[0.2em] text-white/20">
              hidden
            </span>
          </div>
        </div>

        {/* Back (face up) */}
        <div
          className="card-face card-back absolute inset-0 overflow-hidden rounded-xl shadow-xl"
          style={{ background: card.gradient }}
        >
          {card.imageUrl ? (
            <Image
              src={card.imageUrl}
              alt={card.label}
              fill
              className="object-cover"
              unoptimized
            />
          ) : (
            <div className="flex h-full flex-col items-center justify-center p-1">
              <span className="text-2xl sm:text-3xl">{card.emoji}</span>
              <span className="mt-1 max-w-full truncate px-1 text-[9px] font-medium text-white/90 sm:text-[10px]">
                {card.label}
              </span>
            </div>
          )}

          {card.isMatched && (
            <motion.div
              className="absolute inset-0 bg-aurora-cyan/20"
              initial={{ opacity: 0 }}
              animate={{ opacity: [0, 0.6, 0.2] }}
              transition={{ duration: 0.5 }}
            />
          )}
        </div>
      </motion.div>
    </motion.button>
  );
}