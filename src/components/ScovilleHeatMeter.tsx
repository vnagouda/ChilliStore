"use client";

import React from "react";
import { motion } from "framer-motion";
import { Flame } from "lucide-react";
import { HEAT_TIERS } from "@/data/products";
import type { HeatFilter } from "@/types/commerce";

interface ScovilleHeatMeterProps {
  activeFilter: HeatFilter;
  onChange: (filter: HeatFilter) => void;
  counts: Record<HeatFilter, number>;
}

const FILTER_TABS: { id: HeatFilter; label: string; shu: string }[] = [
  { id: "all", label: "All Harvests", shu: "10K–100K+ SHU" },
  { id: "mild", label: "Mild", shu: "10K–25K SHU" },
  { id: "medium", label: "Medium", shu: "30K–50K SHU" },
  { id: "volcanic", label: "Volcanic", shu: "75K–100K+ SHU" },
];

export function ScovilleHeatMeter({
  activeFilter,
  onChange,
  counts,
}: ScovilleHeatMeterProps) {
  return (
    <section
      id="scoville-guide"
      className="w-full py-16 sm:py-20 bg-surface-container-low border-b border-outline-variant"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8 flex flex-col gap-8">
        {/* Header & Morphing Segmented Heat Meter */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="flex flex-col gap-2">
            <span className="font-label text-label-sm uppercase tracking-[0.16em] text-secondary">
              Interactive Scoville Heat Meter
            </span>
            <h2 className="font-headline text-headline-lg-mobile sm:text-headline-md md:text-headline-lg text-on-surface">
              Select Your Capsaicin Intensity
            </h2>
          </div>

          {/* Glowing Crimson layoutId Morphing Pill Bar */}
          <div
            role="tablist"
            aria-label="Filter harvests by Scoville heat intensity"
            className="relative inline-flex flex-wrap sm:flex-nowrap items-center gap-1 p-1.5 rounded-full bg-surface-container border border-outline-variant self-start lg:self-auto"
          >
            {FILTER_TABS.map((tab) => {
              const isActive = activeFilter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => onChange(tab.id)}
                  className={`relative z-10 inline-flex items-center gap-1.5 px-3.5 sm:px-4 py-2 rounded-full font-label text-label-md transition-colors duration-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-secondary ${
                    isActive
                      ? "text-warm-ivory"
                      : "text-on-surface-variant hover:text-warm-ivory"
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="scoville-crimson-indicator"
                      transition={{
                        type: "spring",
                        stiffness: 380,
                        damping: 30,
                      }}
                      className="absolute inset-0 -z-10 rounded-full bg-gradient-to-r from-primary via-[#DC2626] to-tertiary/90 shadow-crimson-glow border border-primary/60"
                    />
                  )}
                  {tab.id !== "all" && (
                    <Flame
                      className={`w-3.5 h-3.5 ${
                        isActive ? "text-warm-ivory" : "text-primary/80"
                      }`}
                      aria-hidden="true"
                    />
                  )}
                  <span>{tab.label}</span>
                  <span
                    className={`font-mono text-[11px] tabular-nums ${
                      isActive ? "text-warm-ivory/90" : "text-on-surface-variant/70"
                    }`}
                  >
                    ({counts[tab.id]})
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Interactive Heat Tier Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 items-stretch">
          {HEAT_TIERS.map((tier) => {
            const isSelected = activeFilter === tier.id;
            return (
              <button
                key={tier.id}
                type="button"
                onClick={() =>
                  onChange(activeFilter === tier.id ? "all" : tier.id)
                }
                className={`relative text-left rounded-xl p-6 flex flex-col justify-between gap-4 border transition-colors duration-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-secondary ${
                  isSelected
                    ? "bg-surface-container-high border-primary/80 shadow-crimson-glow"
                    : "bg-surface-container border-outline-variant hover:border-secondary/60"
                }`}
              >
                {isSelected && (
                  <motion.div
                    layoutId="scoville-card-ring"
                    transition={{ type: "spring", stiffness: 360, damping: 32 }}
                    className="pointer-events-none absolute inset-0 rounded-xl ring-1 ring-primary/70 bg-gradient-to-br from-primary/10 via-transparent to-tertiary/5"
                  />
                )}

                <div className="relative z-10 flex flex-col gap-2">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-title text-title-md text-on-surface">
                      {tier.label}
                    </h3>
                    <span
                      className={`font-mono text-mono-sm tabular-nums ${tier.accentClass}`}
                    >
                      {tier.shuRange}
                    </span>
                  </div>
                  <p className="font-body text-body-sm text-on-surface-variant leading-relaxed">
                    {tier.description}
                  </p>
                </div>

                {/* Scoville Intensity Bars */}
                <div
                  className="relative z-10 flex items-center gap-1.5 pt-1"
                  aria-label={`Heat intensity ${tier.bars} of 3`}
                >
                  {[1, 2, 3].map((bar) => {
                    const filled = bar <= tier.bars;
                    const barColor =
                      tier.id === "mild"
                        ? "bg-secondary"
                        : tier.id === "medium"
                        ? "bg-tertiary"
                        : bar === 2
                        ? "bg-tertiary"
                        : "bg-primary";
                    return (
                      <span
                        key={bar}
                        className={`h-1.5 flex-1 rounded-full transition-opacity ${
                          filled ? barColor : "bg-outline-variant"
                        }`}
                      />
                    );
                  })}
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
