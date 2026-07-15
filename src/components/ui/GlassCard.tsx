"use client";

import { motion } from "framer-motion";
import { cn } from "@/lib/cn";

interface GlassCardProps {
  children: React.ReactNode;
  className?: string;
  strong?: boolean;
  hover?: boolean;
}

export function GlassCard({
  children,
  className,
  strong = false,
  hover = false,
}: GlassCardProps) {
  return (
    <motion.div
      className={cn(
        "rounded-2xl",
        strong ? "glass-strong" : "glass",
        hover && "transition-shadow duration-300 hover:shadow-[0_0_40px_rgba(139,92,246,0.15)]",
        className
      )}
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
    >
      {children}
    </motion.div>
  );
}