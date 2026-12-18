"use client";

import { motion, useReducedMotion } from "framer-motion";
import type { ReactNode } from "react";
import { useMounted } from "./use-mounted";

type StaggerContainerProps = {
  children: ReactNode;
  className?: string;
  /** Delay before the first child animates (seconds). */
  delayChildren?: number;
  /** Delay between each child animation (seconds). */
  staggerChildren?: number;
};

/** Staggers the reveal of child `StaggerItem` elements. */
export function StaggerContainer({
  children,
  className,
  delayChildren = 0.05,
  staggerChildren = 0.08,
}: StaggerContainerProps) {
  const reduceMotion = useReducedMotion();
  const mounted = useMounted();
  const shouldAnimate = mounted && !reduceMotion;

  return (
    <motion.div
      className={className}
      initial={shouldAnimate ? "hidden" : false}
      animate="show"
      variants={{
        hidden: {},
        show: {
          transition: {
            staggerChildren: shouldAnimate ? staggerChildren : 0,
            delayChildren: shouldAnimate ? delayChildren : 0,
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
};

/** Child item for `StaggerContainer` with a subtle fade-and-lift reveal. */
export function StaggerItem({ children, className, y = 12 }: StaggerItemProps) {
  const reduceMotion = useReducedMotion();
  const mounted = useMounted();
  const shouldAnimate = mounted && !reduceMotion;

  return (
    <motion.div
      className={className}
      variants={{
        hidden: { opacity: 0, y: shouldAnimate ? y : 0 },
        show: {
          opacity: 1,
          y: 0,
          transition: {
            duration: shouldAnimate ? 0.4 : 0,
            ease: "easeOut",
          },
        },
      }}
    >
      {children}
    </motion.div>
  );
}
