"use client";

import React from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";

interface RollingPriceProps {
  value: number;
  className?: string;
}

/**
 * Smooth rolling INR (₹) price display with per-digit spring slot animation.
 */
export function RollingPrice({ value, className = "" }: RollingPriceProps) {
  const prefersReducedMotion = useReducedMotion();
  const formatted = value.toLocaleString("en-IN");

  if (prefersReducedMotion) {
    return (
      <span className={`inline-flex items-baseline tabular-nums ${className}`}>
        ₹{formatted}
      </span>
    );
  }

  const chars = formatted.split("");

  return (
    <span
      aria-label={`₹${formatted}`}
      className={`inline-flex items-baseline tabular-nums ${className}`}
    >
      <span className="mr-0.5 text-secondary">₹</span>
      <span className="inline-flex overflow-hidden h-[1.25em] leading-[1.25em]">
        {chars.map((char, index) => (
          <span
            key={`${index}-${chars.length}`}
            className="relative inline-flex justify-center overflow-hidden"
            style={{ minWidth: char === "," ? "0.32em" : "0.62em" }}
          >
            <AnimatePresence mode="popLayout" initial={false}>
              <motion.span
                key={`${index}-${char}`}
                initial={{ y: "85%", opacity: 0 }}
                animate={{ y: "0%", opacity: 1 }}
                exit={{ y: "-85%", opacity: 0 }}
                transition={{
                  type: "spring",
                  stiffness: 420,
                  damping: 32,
                  mass: 0.7,
                }}
                className="inline-block"
              >
                {char}
              </motion.span>
            </AnimatePresence>
          </span>
        ))}
      </span>
    </span>
  );
}
