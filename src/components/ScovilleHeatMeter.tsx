"use client";

import React from "react";
import { motion } from "framer-motion";
import { HEAT_TIERS } from "@/data/products";
import type { HeatFilter } from "@/types/commerce";

interface ScovilleHeatMeterProps {
  activeFilter: HeatFilter;
  onChange: (filter: HeatFilter) => void;
  counts: Record<HeatFilter, number>;
}

const FILTER_TABS: { id: HeatFilter; label: string; shu: string }[] = [
  { id: "all", label: "All", shu: "10K — 100K+ SHU" },
  { id: "mild", label: "Mild", shu: "10K — 25K SHU" },
  { id: "medium", label: "Medium", shu: "30K — 50K SHU" },
  { id: "volcanic", label: "Volcanic", shu: "75K — 100K+ SHU" },
];

export function ScovilleHeatMeter({
  activeFilter,
  onChange,
  counts,
}: ScovilleHeatMeterProps) {
  const activeTier = HEAT_TIERS.find((t) => t.id === activeFilter);

  return (
    <section
      id="scoville-guide"
      className="w-full py-20 sm:py-28 bg-surface border-b border-outline-variant/60"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-10 flex flex-col gap-12">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8">
          <div className="flex flex-col gap-3 max-w-xl">
            <h2 className="font-display text-4xl sm:text-5xl md:text-6xl font-semibold tracking-[-0.02em] text-warm-ivory leading-[0.95]">
              Scoville Index
            </h2>
            <p className="font-body text-body-md text-on-surface-variant">
              {activeTier
                ? activeTier.description
                : "Filter the 2026 Andhra Pradesh harvest by lab-verified capsaicin intensity."}
            </p>
          </div>

          {/* Morphing Crimson Indicator Segmented Bar */}
          <div
            role="tablist"
            aria-label="Filter harvests by Scoville heat intensity"
            className="relative inline-flex flex-wrap sm:flex-nowrap items-center gap-1 p-1 rounded-full bg-surface-container border border-outline-variant self-start lg:self-auto"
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
                  className={`relative z-10 inline-flex items-center gap-2 px-4 sm:px-5 py-2.5 rounded-full font-label text-label-md transition-colors duration-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-secondary ${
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
                        damping: 32,
                      }}
                      className="absolute inset-0 -z-10 rounded-full bg-primary border border-primary/80"
                    />
                  )}
                  <span>{tab.label}</span>
                  <span
                    className={`font-mono text-[11px] tabular-nums ${
                      isActive ? "text-warm-ivory/80" : "text-on-surface-variant/60"
                    }`}
                  >
                    {counts[tab.id]}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Architectural Spec Scale — hairline rows, zero boxed icon cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 border-t border-outline-variant/60">
          {HEAT_TIERS.map((tier) => {
            const isSelected = activeFilter === tier.id;
            return (
              <button
                key={tier.id}
                type="button"
                onClick={() =>
                  onChange(activeFilter === tier.id ? "all" : tier.id)
                }
                className={`group relative text-left py-6 md:px-6 first:md:pl-0 last:md:pr-0 border-b md:border-b-0 md:border-r last:border-r-0 border-outline-variant/60 flex flex-col justify-between gap-5 transition-colors duration-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-secondary ${
                  isSelected ? "bg-surface-container/60" : "hover:bg-surface-container/30"
                }`}
              >
                {isSelected && (
                  <motion.span
                    layoutId="scoville-active-hairline"
                    transition={{ type: "spring", stiffness: 380, damping: 32 }}
                    className="absolute top-0 left-0 right-0 h-[2px] bg-primary"
                  />
                )}

                <div className="flex items-baseline justify-between gap-4">
                  <span className="font-display text-2xl text-warm-ivory">
                    {tier.label}
                  </span>
                  <span className="font-mono text-[12px] text-secondary tabular-nums">
                    {tier.shuRange}
                  </span>
                </div>

                <p className="font-body text-body-sm text-on-surface-variant leading-relaxed">
                  {tier.description}
                </p>

                <div
                  className="flex items-center gap-1.5"
                  aria-label={`Heat intensity ${tier.bars} of 3`}
                >
                  {[1, 2, 3].map((bar) => (
                    <span
                      key={bar}
                      className={`h-[2px] flex-1 transition-colors ${
                        bar <= tier.bars ? "bg-primary" : "bg-outline-variant"
                      }`}
                    />
                  ))}
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
