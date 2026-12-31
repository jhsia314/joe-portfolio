"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  animate,
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
} from "framer-motion";

export const EASE_APPLE = [0.22, 1, 0.36, 1] as const;

export const SPRING_APPLE = {
  type: "spring" as const,
  stiffness: 440,
  damping: 38,
  mass: 0.8,
};

export function KeynoteItem({
  children,
  delay = 0,
  y = 12,
  className = "",
}: {
  children: React.ReactNode;
  delay?: number;
  y?: number;
  className?: string;
}) {
  const prefersReduced = useReducedMotion();

  if (prefersReduced) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      initial={{ opacity: 0, y }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: 0.28,
        delay,
        ease: EASE_APPLE,
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function CountUpNumber({
  target,
  suffix = "",
  delay = 0.08,
}: {
  target: number;
  suffix?: string;
  delay?: number;
}) {
  const prefersReduced = useReducedMotion();
  const mv = useMotionValue(prefersReduced ? target : 0);
  const [display, setDisplay] = useState(prefersReduced ? target : 0);

  useEffect(() => {
    if (prefersReduced) {
      setDisplay(target);
      return;
    }
    const controls = animate(mv, target, {
      duration: 0.72,
      delay,
      ease: EASE_APPLE,
      onUpdate: (latest) => setDisplay(Math.round(latest)),
    });
    return () => controls.stop();
  }, [mv, target, delay, prefersReduced]);

  return (
    <span className="tabular-nums">
      {display}
      {suffix}
    </span>
  );
}

/**
 * Restrained magnetic button: stays completely still at rest and follows
 * pointer intent within a subtle 4px spring radius on desktop hover.
 */
export function MagneticButton({
  children,
  onClick,
  className = "",
  maxPull = 4,
}: {
  children: React.ReactNode;
  onClick: () => void;
  className?: string;
  maxPull?: number;
}) {
  const prefersReduced = useReducedMotion();
  const ref = useRef<HTMLButtonElement | null>(null);
  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const x = useSpring(rawX, { stiffness: 320, damping: 24, mass: 0.5 });
  const y = useSpring(rawY, { stiffness: 320, damping: 24, mass: 0.5 });

  const handleMouseMove = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (prefersReduced || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const relX = (e.clientX - (rect.left + rect.width / 2)) / (rect.width / 2);
    const relY = (e.clientY - (rect.top + rect.height / 2)) / (rect.height / 2);
    rawX.set(Math.max(-1, Math.min(1, relX)) * maxPull);
    rawY.set(Math.max(-1, Math.min(1, relY)) * maxPull);
  };

  const handleMouseLeave = () => {
    rawX.set(0);
    rawY.set(0);
  };

  return (
    <motion.button
      ref={ref}
      type="button"
      onClick={onClick}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      whileTap={prefersReduced ? undefined : { scale: 0.975 }}
      style={prefersReduced ? undefined : { x, y }}
      className={className}
    >
      {children}
    </motion.button>
  );
}
