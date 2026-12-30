"use client";

import React, { useEffect, useState } from "react";
import { animate, motion, useMotionValue } from "framer-motion";

export const EASE_APPLE = [0.22, 1, 0.36, 1] as const;

export const SPRING_APPLE = {
  type: "spring" as const,
  stiffness: 380,
  damping: 36,
  mass: 0.85,
};

export function KeynoteItem({
  children,
  delay = 0,
  y = 18,
  blur = true,
  className = "",
}: {
  children: React.ReactNode;
  delay?: number;
  y?: number;
  blur?: boolean;
  className?: string;
}) {
  return (
    <motion.div
      initial={{
        opacity: 0,
        y,
        filter: blur ? "blur(6px)" : "blur(0px)",
      }}
      animate={{
        opacity: 1,
        y: 0,
        filter: "blur(0px)",
      }}
      transition={{
        duration: 0.48,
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
  delay = 0.15,
}: {
  target: number;
  suffix?: string;
  delay?: number;
}) {
  const mv = useMotionValue(0);
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    const controls = animate(mv, target, {
      duration: 1.05,
      delay,
      ease: EASE_APPLE,
      onUpdate: (latest) => setDisplay(Math.round(latest)),
    });
    return () => controls.stop();
  }, [mv, target, delay]);

  return (
    <span className="tabular-nums">
      {display}
      {suffix}
    </span>
  );
}
