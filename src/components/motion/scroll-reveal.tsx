"use client";

import { motion, useReducedMotion } from "framer-motion";
import type { ReactNode } from "react";
import { useMounted } from "./use-mounted";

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

/** Reveals content with a subtle fade-and-lift when it enters the viewport. */
export function ScrollReveal({
  children,
  className,
  delay = 0,
  y = 16,
  duration = 0.5,
  amount = 0.2,
}: ScrollRevealProps) {
  const reduceMotion = useReducedMotion();
  const mounted = useMounted();
  const shouldAnimate = mounted && !reduceMotion;

  return (
    <motion.div
      className={className}
      initial={shouldAnimate ? { opacity: 0, y } : false}
      whileInView={shouldAnimate ? { opacity: 1, y: 0 } : undefined}
      viewport={{ once: true, amount }}
      transition={{
        duration: shouldAnimate ? duration : 0,
        delay: shouldAnimate ? delay : 0,
        ease: "easeOut",
      }}
    >
      {children}
    </motion.div>
  );
}
