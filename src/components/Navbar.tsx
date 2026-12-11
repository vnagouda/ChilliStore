"use client";

import React from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ShoppingBag } from "lucide-react";
import { useCart } from "@/context/CartContext";

export function Navbar() {
  const { totalItems, openCart } = useCart();

  return (
    <header className="fixed top-0 inset-x-0 z-50 pointer-events-none">
      <div className="mx-auto max-w-[1440px] px-5 sm:px-10 py-5 flex items-center justify-between">
        {/* Architectural Wordmark — zero pulsing dots, zero clutter */}
        <a
          href="#top"
          className="pointer-events-auto font-display text-xl sm:text-2xl font-semibold tracking-[0.3em] uppercase text-warm-ivory hover:text-secondary transition-colors duration-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-secondary"
        >
          Y V R
        </a>

        {/* Minimal Right Bag Trigger */}
        <button
          type="button"
          onClick={openCart}
          aria-label={`Open harvest bag, ${totalItems} items`}
          className="pointer-events-auto inline-flex items-center gap-2.5 px-3.5 py-2 rounded-full bg-obsidian-charcoal/55 backdrop-blur-md border border-warm-ivory/10 text-warm-ivory hover:border-secondary/60 hover:text-secondary transition-colors duration-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-secondary"
        >
          <ShoppingBag className="w-4 h-4" aria-hidden="true" />
          <span className="font-mono text-[11px] uppercase tracking-[0.16em]">
            Bag
          </span>
          <AnimatePresence mode="popLayout">
            <motion.span
              key={totalItems}
              initial={{ y: -6, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 6, opacity: 0 }}
              transition={{ duration: 0.18 }}
              className="font-mono text-[11px] text-secondary tabular-nums"
            >
              {String(totalItems).padStart(2, "0")}
            </motion.span>
          </AnimatePresence>
        </button>
      </div>
    </header>
  );
}
