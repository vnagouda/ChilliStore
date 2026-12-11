"use client";

import React, { useRef, useState } from "react";
import Image from "next/image";
import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useSpring,
} from "framer-motion";
import { Check } from "lucide-react";
import type { Product, ProductVariant } from "@/types/commerce";
import { RollingPrice } from "@/components/RollingPrice";
import { useCart } from "@/context/CartContext";

interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
  const prefersReducedMotion = useReducedMotion();
  const { addItem, openCart } = useCart();
  const [selectedVariant, setSelectedVariant] = useState<ProductVariant>(
    product.variants[0]
  );
  const [justAdded, setJustAdded] = useState(false);
  const cardRef = useRef<HTMLElement>(null);

  // Subtle magnetic tilt + directional key-light sheen
  const mouseX = useMotionValue(50);
  const mouseY = useMotionValue(50);
  const rotateXRaw = useMotionValue(0);
  const rotateYRaw = useMotionValue(0);

  const rotateX = useSpring(rotateXRaw, { stiffness: 240, damping: 26 });
  const rotateY = useSpring(rotateYRaw, { stiffness: 240, damping: 26 });
  const spotX = useSpring(mouseX, { stiffness: 280, damping: 30 });
  const spotY = useSpring(mouseY, { stiffness: 280, damping: 30 });

  const sheenBg = useMotionTemplate`radial-gradient(320px circle at ${spotX}% ${spotY}%, rgba(212, 163, 115, 0.08), transparent 70%)`;

  const handleMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    if (prefersReducedMotion || !cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const xPct = (e.clientX - rect.left) / rect.width;
    const yPct = (e.clientY - rect.top) / rect.height;

    mouseX.set(xPct * 100);
    mouseY.set(yPct * 100);
    rotateYRaw.set((xPct - 0.5) * 7);
    rotateXRaw.set((0.5 - yPct) * 7);
  };

  const handleMouseLeave = () => {
    rotateXRaw.set(0);
    rotateYRaw.set(0);
    mouseX.set(50);
    mouseY.set(50);
  };

  const handleAddToCart = () => {
    addItem(product, selectedVariant);
    setJustAdded(true);
    window.setTimeout(() => setJustAdded(false), 1100);
    openCart();
  };

  return (
    <motion.article
      ref={cardRef}
      layout
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 10 }}
      transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={
        prefersReducedMotion
          ? undefined
          : {
              rotateX,
              rotateY,
              transformPerspective: 1100,
              transformStyle: "preserve-3d",
            }
      }
      className="group relative bg-surface-container/60 border border-outline-variant/70 hover:border-secondary/60 rounded-lg overflow-hidden flex flex-col justify-between transition-colors duration-300 will-change-transform"
    >
      {!prefersReducedMotion && (
        <motion.div
          aria-hidden="true"
          style={{ background: sheenBg }}
          className="pointer-events-none absolute inset-0 z-20 opacity-0 group-hover:opacity-100 transition-opacity duration-300"
        />
      )}

      {/* Studio Photography */}
      <div className="relative aspect-[4/3] bg-[#080707] overflow-hidden">
        <Image
          src={product.imageUrl}
          alt={product.imageAlt}
          fill
          sizes="(max-width: 768px) 100vw, 33vw"
          className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-surface-container/80 via-transparent to-transparent"
        />
        <div className="absolute bottom-3 left-4 right-4 flex items-center justify-between font-mono text-[11px] uppercase tracking-[0.12em]">
          <span className="text-warm-ivory/80">{product.originRegion}</span>
          <span className="text-secondary tabular-nums">
            {product.scovilleDisplay}
          </span>
        </div>
      </div>

      {/* Product Specification & Controls */}
      <div className="relative z-10 p-6 flex flex-col gap-6 flex-1 justify-between">
        <header className="flex flex-col gap-2">
          <div className="flex items-baseline justify-between gap-2">
            <h3 className="font-display text-2xl sm:text-[26px] font-semibold text-warm-ivory leading-tight">
              {product.name}
            </h3>
          </div>
          <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-secondary/90">
            {product.category}
          </p>
          <p className="font-body text-body-sm text-on-surface-variant leading-relaxed pt-1">
            {product.description}
          </p>
        </header>

        <footer className="flex flex-col gap-5 pt-5 border-t border-outline-variant/60">
          {/* Weight Selector Pills */}
          <div
            className="grid grid-cols-4 gap-1.5"
            role="group"
            aria-label={`Select weight for ${product.name}`}
          >
            {product.variants.map((variant) => {
              const active = variant.id === selectedVariant.id;
              return (
                <button
                  key={variant.id}
                  type="button"
                  onClick={() => setSelectedVariant(variant)}
                  aria-pressed={active}
                  className={`relative py-1.5 rounded-md font-mono text-[12px] transition-colors duration-200 ${
                    active
                      ? "text-warm-ivory"
                      : "text-on-surface-variant hover:text-warm-ivory border border-outline-variant/60"
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId={`weight-pill-${product.id}`}
                      transition={{ type: "spring", stiffness: 420, damping: 32 }}
                      className="absolute inset-0 -z-10 rounded-md bg-surface-container-high border border-secondary"
                    />
                  )}
                  <span className="relative z-10">{variant.weightLabel}</span>
                </button>
              );
            })}
          </div>

          <div className="flex items-end justify-between gap-4">
            <div className="flex flex-col gap-0.5">
              <RollingPrice
                value={selectedVariant.priceInr}
                className="font-title text-2xl font-semibold text-warm-ivory"
              />
              <span className="font-mono text-[10px] uppercase tracking-[0.1em] text-on-surface-variant">
                Incl. {product.gstRatePercent}% GST / {selectedVariant.sku}
              </span>
            </div>

            <motion.button
              type="button"
              whileTap={{ scale: 0.97 }}
              onClick={handleAddToCart}
              className="group/btn relative overflow-hidden inline-flex items-center justify-center gap-1.5 px-5 py-2.5 rounded-md bg-primary text-warm-ivory hover:bg-[#A61717] transition-colors duration-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-secondary"
            >
              {/* Subtle metallic sweep on hover */}
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 -translate-x-full group-hover/btn:translate-x-full transition-transform duration-700 bg-gradient-to-r from-transparent via-white/20 to-transparent"
              />
              {justAdded ? (
                <>
                  <Check className="w-4 h-4" aria-hidden="true" />
                  <span className="font-label text-label-md">Added</span>
                </>
              ) : (
                <span className="font-label text-label-md tracking-wide">
                  Add to Bag
                </span>
              )}
            </motion.button>
          </div>
        </footer>
      </div>
    </motion.article>
  );
}
