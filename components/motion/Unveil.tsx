"use client";

import { motion } from "motion/react";
import { useReducedMotionSafe } from "@/lib/hooks";

const swift = [0.16, 1, 0.3, 1] as const;

/**
 * A cover in the sheet's own colour, laid over something and drawn off
 * downwards the first time it is scrolled to, so what is underneath comes
 * down from its top edge. Give it the position and the colour. It waits
 * until its top is a quarter of the way up the screen, so the move is seen.
 */
export function Unveil({ className = "" }: { className?: string }) {
  const reduce = useReducedMotionSafe();
  if (reduce) return null;

  return (
    <motion.div
      aria-hidden
      className={`pointer-events-none origin-bottom ${className}`}
      initial={{ scaleY: 1 }}
      whileInView={{ scaleY: 0 }}
      viewport={{ once: true, margin: "0px 0px -25% 0px" }}
      transition={{ duration: 1.1, ease: swift }}
    />
  );
}
