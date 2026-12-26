"use client";

import { motion, useReducedMotion } from "framer-motion";
import type { ReactNode } from "react";

type StaggerContainerProps = {
  children: ReactNode;
  className?: string;
  /** Delay before the first child animates (seconds). */
  delayChildren?: number;
  /** Delay between each child animation (seconds). */
  staggerChildren?: number;
  /** Trigger stagger when entering the viewport (true) or immediately on mount (false). */
  inView?: boolean;
  /** Portion of the container that must be visible before revealing (0 to 1). */
  amount?: number;
};

const EASE_OUT_EXPO = [0.22, 1, 0.36, 1] as const;

/** Staggers the reveal of child `StaggerItem` elements. */
export function StaggerContainer({
  children,
  className,
  delayChildren = 0.06,
  staggerChildren = 0.09,
  inView = true,
  amount = 0.1,
}: StaggerContainerProps) {
  const reduceMotion = useReducedMotion();

  return (
    <motion.div
      className={className}
      initial="hidden"
      animate={inView ? undefined : "show"}
      whileInView={inView ? "show" : undefined}
      viewport={inView ? { once: true, amount } : undefined}
      variants={{
        hidden: {},
        show: {
          transition: {
            staggerChildren: reduceMotion ? 0 : staggerChildren,
            delayChildren: reduceMotion ? 0 : delayChildren,
          },
        },
      }}
    >
      {children}
    </motion.div>
  );
}

type StaggerItemProps = {
  children: ReactNode;
  className?: string;
  /** Vertical offset in pixels for the initial position. */
  y?: number;
  /** Animation duration in seconds. */
  duration?: number;
};

/** Child item for `StaggerContainer` with a smooth fade-and-lift reveal. */
export function StaggerItem({
  children,
  className,
  y = 22,
  duration = 0.5,
}: StaggerItemProps) {
  const reduceMotion = useReducedMotion();

  return (
    <motion.div
      className={className}
      variants={{
        hidden: { opacity: 0, y },
        show: {
          opacity: 1,
          y: 0,
          transition: {
            duration: reduceMotion ? 0 : duration,
            ease: EASE_OUT_EXPO,
          },
        },
      }}
    >
      {children}
    </motion.div>
  );
}
