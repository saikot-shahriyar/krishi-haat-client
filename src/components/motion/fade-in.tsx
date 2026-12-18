"use client";

import { motion, useReducedMotion } from "framer-motion";
import type { ReactNode } from "react";
import { useMounted } from "./use-mounted";

type FadeInProps = {
  children: ReactNode;
  className?: string;
  /** Delay in seconds before the animation starts. */
  delay?: number;
  /** Vertical offset in pixels for the initial position. */
  y?: number;
  /** Animation duration in seconds. */
  duration?: number;
};

/** Subtle fade-in with a gentle upward lift. Respects reduced-motion preferences. */
export function FadeIn({
  children,
  className,
  delay = 0,
  y = 12,
  duration = 0.45,
}: FadeInProps) {
  const reduceMotion = useReducedMotion();
  const mounted = useMounted();
  const shouldAnimate = mounted && !reduceMotion;

  return (
    <motion.div
      className={className}
      initial={shouldAnimate ? { opacity: 0, y } : false}
      animate={shouldAnimate ? { opacity: 1, y: 0 } : { opacity: 1, y: 0 }}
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
