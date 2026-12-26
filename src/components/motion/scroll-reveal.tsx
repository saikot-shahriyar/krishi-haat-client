"use client";

import { motion, useReducedMotion } from "framer-motion";
import type { ReactNode } from "react";

type ScrollRevealProps = {
  children: ReactNode;
  className?: string;
  /** Delay in seconds before the animation starts. */
  delay?: number;
  /** Vertical offset in pixels for the initial position. */
  y?: number;
  /** Animation duration in seconds. */
  duration?: number;
  /** Portion of the element that must be visible before revealing (0 to 1). */
  amount?: number;
};

const EASE_OUT_EXPO = [0.22, 1, 0.36, 1] as const;

/** Reveals content with a smooth fade-and-lift when it enters the viewport. */
export function ScrollReveal({
  children,
  className,
  delay = 0,
  y = 24,
  duration = 0.55,
  amount = 0.15,
}: ScrollRevealProps) {
  const reduceMotion = useReducedMotion();

  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount }}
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
