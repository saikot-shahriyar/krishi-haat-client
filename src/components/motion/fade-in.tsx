"use client";

import { motion, useReducedMotion } from "framer-motion";
import type { ReactNode } from "react";

type FadeInProps = {
  children: ReactNode;
  className?: string;
  /** Delay in seconds before the animation starts. */
  delay?: number;
  /** Vertical offset in pixels for the initial position. */
  y?: number;
  /** Initial scale for a subtle zoom-in reveal. */
  scale?: number;
  /** Animation duration in seconds. */
  duration?: number;
};

const EASE_OUT_EXPO = [0.22, 1, 0.36, 1] as const;

/** Smooth fade-in with vertical lift and optional scale reveal. Respects reduced-motion preferences. */
export function FadeIn({
  children,
  className,
  delay = 0,
  y = 20,
  scale = 1,
  duration = 0.55,
}: FadeInProps) {
  const reduceMotion = useReducedMotion();

  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y, scale }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{
        duration: reduceMotion ? 0 : duration,
        delay: reduceMotion ? 0 : delay,
        ease: EASE_OUT_EXPO,
      }}
    >
      {children}
    </motion.div>
  );
}
