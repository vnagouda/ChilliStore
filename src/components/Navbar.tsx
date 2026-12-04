"use client";

import React, { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Menu, Search, ShoppingBag, User, X } from "lucide-react";
import { useCart } from "@/context/CartContext";

export function Navbar() {
  const { totalItems, openCart } = useCart();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navLinks = [
    { href: "#collection", label: "Harvests" },
    { href: "#scoville-guide", label: "Scoville Meter" },
    { href: "#provenance", label: "Our Farms" },
    { href: "#trust-footer", label: "Compliance" },
  ];

  return (
    <div className="sticky top-4 z-50 w-full px-4 sm:px-6 lg:px-8">
      <header className="mx-auto max-w-7xl bg-surface-container/80 backdrop-blur-md border border-outline-variant rounded-full px-4 sm:px-5 py-2.5 sm:py-3 flex items-center justify-between gap-3 shadow-lg shadow-black/40">
        {/* Brand Mark */}
        <a
          href="#top"
          className="flex items-center gap-2.5 shrink-0 focus-visible:outline focus-visible:outline-2 focus-visible:outline-secondary rounded-full px-1"
        >
          <span
            role="status"
            aria-label="Y V R Chilli 2026 Harvest Live"
            className="relative inline-flex w-2.5 h-2.5"
          >
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-60" />
            <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-primary" />
          </span>
          <span className="font-headline text-title-md tracking-[0.2em] uppercase text-on-surface font-semibold">
            Y V R CHILLI
          </span>
        </a>

        {/* Desktop Nav */}
        <nav aria-label="Primary" className="hidden md:flex items-center gap-8">
          {navLinks.map((link) => (
            <a
              key={link.label}
              href={link.href}
              className="font-label text-label-lg text-on-surface-variant hover:text-secondary transition-colors duration-200"
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* Right Actions */}
        <div className="flex items-center gap-2 shrink-0">
          <a
            href="#collection"
            aria-label="Browse harvests"
            className="hidden sm:inline-flex items-center justify-center w-10 h-10 rounded-full bg-surface-container-low border border-outline-variant text-on-surface hover:border-secondary hover:text-secondary transition-colors duration-200"
          >
            <Search className="w-[18px] h-[18px]" aria-hidden="true" />
          </a>

          <button
            type="button"
            aria-label="Customer account"
            className="hidden sm:inline-flex items-center justify-center w-10 h-10 rounded-full bg-surface-container-low border border-outline-variant text-on-surface hover:border-secondary hover:text-secondary transition-colors duration-200"
          >
            <User className="w-[18px] h-[18px]" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={openCart}
            aria-label={`Open cart drawer, ${totalItems} items`}
            className="relative inline-flex items-center justify-center w-10 h-10 rounded-full bg-surface-container-low border border-outline-variant text-on-surface hover:border-secondary hover:text-secondary transition-colors duration-200"
          >
            <ShoppingBag className="w-[18px] h-[18px]" aria-hidden="true" />
            <AnimatePresence mode="popLayout">
              {totalItems > 0 && (
                <motion.span
                  key={totalItems}
                  initial={{ scale: 0.6, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0.6, opacity: 0 }}
                  transition={{ type: "spring", stiffness: 500, damping: 25 }}
                  aria-hidden="true"
                  className="absolute -top-1 -right-1 inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 rounded-full bg-primary text-on-primary font-label text-label-sm tabular-nums shadow-crimson-glow"
                >
                  {totalItems}
                </motion.span>
              )}
            </AnimatePresence>
          </button>

          {/* Mobile Menu Toggle */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            aria-label="Toggle navigation menu"
            aria-expanded={mobileMenuOpen}
            className="md:hidden inline-flex items-center justify-center w-10 h-10 rounded-full bg-surface-container-low border border-outline-variant text-on-surface hover:border-secondary transition-colors"
          >
            {mobileMenuOpen ? (
              <X className="w-[18px] h-[18px]" aria-hidden="true" />
            ) : (
              <Menu className="w-[18px] h-[18px]" aria-hidden="true" />
            )}
          </button>
        </div>
      </header>

      {/* Mobile Dropdown */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.nav
            aria-label="Mobile Navigation"
            initial={{ opacity: 0, y: -8, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.98 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
            className="md:hidden mx-auto max-w-7xl mt-2 rounded-2xl bg-surface-container/95 backdrop-blur-md border border-outline-variant p-4 flex flex-col gap-2 shadow-xl shadow-black/60"
          >
            {navLinks.map((link) => (
              <a
                key={link.label}
                href={link.href}
                onClick={() => setMobileMenuOpen(false)}
                className="px-3 py-2.5 rounded-lg font-label text-label-lg text-on-surface-variant hover:text-secondary hover:bg-surface-container-high transition-colors"
              >
                {link.label}
              </a>
            ))}
          </motion.nav>
        )}
      </AnimatePresence>
    </div>
  );
}
