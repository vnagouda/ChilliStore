"use client";

import React, { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import type { HeatFilter, Product } from "@/types/commerce";
import { ScovilleHeatMeter } from "@/components/ScovilleHeatMeter";
import { ProductCard } from "@/components/ProductCard";

interface ProductShowcaseProps {
  products: Product[];
}

export function ProductShowcase({ products }: ProductShowcaseProps) {
  const [activeFilter, setActiveFilter] = useState<HeatFilter>("all");

  const counts = useMemo(
    () => ({
      all: products.length,
      mild: products.filter((p) => p.heatLevel === "mild").length,
      medium: products.filter((p) => p.heatLevel === "medium").length,
      volcanic: products.filter((p) => p.heatLevel === "volcanic").length,
    }),
    [products]
  );

  const filteredProducts = useMemo(() => {
    if (activeFilter === "all") return products;
    return products.filter((product) => product.heatLevel === activeFilter);
  }, [activeFilter, products]);

  return (
    <>
      <ScovilleHeatMeter
        activeFilter={activeFilter}
        onChange={setActiveFilter}
        counts={counts}
      />

      <section id="collection" className="w-full py-20 sm:py-28 bg-surface">
        <div className="mx-auto max-w-7xl px-5 sm:px-10 flex flex-col gap-14">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-outline-variant/60 pb-8">
            <h2 className="font-display text-4xl sm:text-5xl md:text-6xl font-semibold tracking-[-0.02em] text-warm-ivory leading-[0.95]">
              2026 Harvest
            </h2>
            <p className="font-body text-body-md text-on-surface-variant max-w-md">
              Packed in UV-shielded artisanal pouches within 48 hours of
              sub-38°C cold-grinding to preserve volatile capsaicin oils.
            </p>
          </div>

          <motion.div
            layout
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 items-stretch"
          >
            <AnimatePresence mode="popLayout">
              {filteredProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </AnimatePresence>
          </motion.div>
        </div>
      </section>
    </>
  );
}
