"use client";

import React, { useEffect, useRef, useState } from "react";
import { motion, useInView } from "framer-motion";

interface RevealProps {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  yOffset?: number;
}

/**
 * Outer-wrapper useInView reveal with a passed-viewport latch.
 * Prevents headings from ever getting stuck at opacity: 0 during fast smooth glides.
 */
export function Reveal({
  children,
  className = "",
  delay = 0,
  yOffset = 18,
}: RevealProps) {
  const ref = useRef<HTMLDivElement | null>(null);
  const inView = useInView(ref, { once: true, amount: 0.08 });
  const [hasRevealed, setHasRevealed] = useState(false);

  useEffect(() => {
    if (inView) {
      setHasRevealed(true);
      return;
    }

    const checkPassed = () => {
      if (!ref.current) return;
      const rect = ref.current.getBoundingClientRect();
      if (rect.top <= window.innerHeight * 1.05 || rect.bottom <= window.innerHeight) {
        setHasRevealed(true);
      }
    };

    checkPassed();
    window.addEventListener("scroll", checkPassed, { passive: true });
    window.addEventListener("resize", checkPassed, { passive: true });
    return () => {
      window.removeEventListener("scroll", checkPassed);
      window.removeEventListener("resize", checkPassed);
    };
  }, [inView]);

  return (
    <div ref={ref} className={className}>
      <motion.div
        initial={{ opacity: 0, y: yOffset }}
        animate={hasRevealed ? { opacity: 1, y: 0 } : { opacity: 0, y: yOffset }}
        transition={{
          duration: 0.36,
          delay: Math.min(delay, 0.12),
          ease: [0.22, 1, 0.36, 1],
        }}
      >
        {children}
      </motion.div>
    </div>
  );
}
