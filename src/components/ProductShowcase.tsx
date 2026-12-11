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

      <section id="collection" className="w-full py-16 sm:py-24 bg-surface">
        <div className="mx-auto max-w-7xl px-5 sm:px-8 flex flex-col gap-12">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="flex flex-col gap-2">
              <span className="font-label text-label-sm uppercase tracking-[0.16em] text-secondary">
                The 2026 Single-Origin Harvest
              </span>
              <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg text-on-surface">
                Signature Collection
              </h2>
            </div>
            <p className="font-body text-body-md text-on-surface-variant max-w-md">
              Packed in UV-shielded artisanal pouches within 48 hours of
              sub-38°C cold-grinding to preserve volatile capsaicin oils.
            </p>
          </div>

          <motion.div
            layout
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7 items-stretch"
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
