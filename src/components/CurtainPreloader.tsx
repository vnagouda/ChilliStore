"use client";

import React, { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";

interface CurtainPreloaderProps {
  onComplete?: () => void;
}

export function CurtainPreloader({ onComplete }: CurtainPreloaderProps) {
  const prefersReducedMotion = useReducedMotion();
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    if (prefersReducedMotion) {
      setVisible(false);
      onComplete?.();
      return;
    }

    const timer = window.setTimeout(() => {
      setVisible(false);
      onComplete?.();
    }, 1350);

    return () => window.clearTimeout(timer);
  }, [prefersReducedMotion, onComplete]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="yvr-curtain-preloader"
          aria-hidden="true"
          initial={{ clipPath: "inset(0% 0% 0% 0%)", opacity: 1 }}
          exit={{
            clipPath: "inset(0% 0% 100% 0%)",
            opacity: 0.98,
            transition: {
              duration: 0.85,
              ease: [0.76, 0, 0.24, 1],
            },
          }}
          className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-obsidian-charcoal select-none pointer-events-none"
        >
          {/* Subtle volcanic radial glow */}
          <motion.div
            initial={{ opacity: 0, scale: 0.7 }}
            animate={{ opacity: [0, 0.35, 0.18], scale: [0.7, 1.05, 1.15] }}
            transition={{ duration: 1.25, ease: "easeOut" }}
            className="absolute w-72 h-72 rounded-full bg-primary/30 blur-[100px]"
          />

          <div className="relative flex flex-col items-center gap-4">
            {/* Y V R Monogram */}
            <div className="overflow-hidden px-4 py-1">
              <motion.div
                initial={{ y: "110%", opacity: 0 }}
                animate={{ y: "0%", opacity: 1 }}
                exit={{ y: "-40%", opacity: 0 }}
                transition={{
                  duration: 0.7,
                  ease: [0.22, 1, 0.36, 1],
                }}
                className="flex items-center gap-4 sm:gap-6 font-display text-4xl sm:text-6xl font-semibold tracking-[0.38em] text-warm-ivory pl-[0.38em]"
              >
                <span>Y</span>
                <span className="w-1.5 h-1.5 rounded-full bg-primary shadow-crimson-glow" />
                <span>V</span>
                <span className="w-1.5 h-1.5 rounded-full bg-primary shadow-crimson-glow" />
                <span>R</span>
              </motion.div>
            </div>

            {/* Burnished Gold Hairline */}
            <motion.div
              initial={{ scaleX: 0, opacity: 0 }}
              animate={{ scaleX: 1, opacity: 1 }}
              exit={{ scaleX: 0, opacity: 0 }}
              transition={{ duration: 0.75, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
              className="h-px w-36 bg-gradient-to-r from-transparent via-secondary to-transparent origin-center"
            />

            <motion.span
              initial={{ opacity: 0, letterSpacing: "0.22em" }}
              animate={{ opacity: 0.85, letterSpacing: "0.32em" }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.6, delay: 0.35, ease: "easeOut" }}
              className="font-mono text-[11px] uppercase text-secondary pl-[0.32em]"
            >
              Andhra Pradesh • Est. Guntur
            </motion.span>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
