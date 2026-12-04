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
import { Check, Flame, ShoppingCart } from "lucide-react";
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

  // Magnetic 3D tilt + spotlight motion values
  const mouseX = useMotionValue(0.5);
  const mouseY = useMotionValue(0.5);
  const rotateXRaw = useMotionValue(0);
  const rotateYRaw = useMotionValue(0);

  const rotateX = useSpring(rotateXRaw, { stiffness: 260, damping: 24 });
  const rotateY = useSpring(rotateYRaw, { stiffness: 260, damping: 24 });
  const spotX = useSpring(mouseX, { stiffness: 300, damping: 30 });
  const spotY = useSpring(mouseY, { stiffness: 300, damping: 30 });

  const spotlightBg = useMotionTemplate`radial-gradient(360px circle at ${spotX}% ${spotY}%, rgba(200, 30, 30, 0.14), transparent 70%)`;

  const handleMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    if (prefersReducedMotion || !cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const xPct = (e.clientX - rect.left) / rect.width;
    const yPct = (e.clientY - rect.top) / rect.height;

    mouseX.set(xPct * 100);
    mouseY.set(yPct * 100);
    rotateYRaw.set((xPct - 0.5) * 9);
    rotateXRaw.set((0.5 - yPct) * 9);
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
      initial={{ opacity: 0, y: 20, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 12, scale: 0.96 }}
      transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={
        prefersReducedMotion
          ? undefined
          : {
              rotateX,
              rotateY,
              transformPerspective: 1000,
              transformStyle: "preserve-3d",
            }
      }
      className="group relative bg-surface-container border border-outline-variant hover:border-secondary/80 rounded-xl overflow-hidden flex flex-col justify-between transition-colors duration-200 will-change-transform shadow-lg shadow-black/40"
    >
      {/* Cursor-linked subtle crimson ambient spotlight */}
      {!prefersReducedMotion && (
        <motion.div
          aria-hidden="true"
          style={{ background: spotlightBg }}
          className="pointer-events-none absolute inset-0 z-20 opacity-0 group-hover:opacity-100 transition-opacity duration-300"
        />
      )}

      {/* Product Studio Image */}
      <div className="relative aspect-[4/3] bg-surface-container-low overflow-hidden">
        <Image
          src={product.imageUrl}
          alt={product.imageAlt}
          fill
          sizes="(max-width: 768px) 100vw, 33vw"
          className="object-cover transition-transform duration-500 ease-out group-hover:scale-105"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-surface-container via-transparent to-transparent opacity-70"
        />
        <span className="absolute top-3 left-3 z-10 inline-flex items-center px-2.5 py-1 rounded-full bg-surface/80 backdrop-blur-sm border border-outline-variant font-mono text-[11px] text-secondary">
          {product.originRegion}
        </span>
      </div>

      {/* Card Body */}
      <div className="relative z-10 p-5 sm:p-6 flex flex-col gap-5 flex-1 justify-between">
        <header className="flex flex-col gap-2.5">
          <div className="flex items-center justify-between gap-2">
            <span className="font-label text-label-sm uppercase tracking-[0.12em] text-secondary">
              {product.category}
            </span>
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-primary-container/90 text-on-primary-container border border-primary/40">
              <Flame
                className="w-3.5 h-3.5 text-tertiary"
                aria-hidden="true"
              />
              <span className="font-mono text-mono-sm tabular-nums">
                {product.scovilleDisplay}
              </span>
            </span>
          </div>

          <h3 className="font-headline text-headline-sm text-on-surface">
            {product.name}
          </h3>

          <p className="font-body text-body-sm text-on-surface-variant leading-relaxed">
            {product.description}
          </p>

          {/* Tasting Notes */}
          <div className="flex flex-wrap gap-1.5 pt-0.5">
            {product.tastingNotes.map((note) => (
              <span
                key={note}
                className="px-2 py-0.5 rounded bg-surface-container-low border border-outline-variant font-mono text-[11px] text-on-surface-variant"
              >
                {note}
              </span>
            ))}
          </div>
        </header>

        {/* Weight Selector + Price + Add to Cart */}
        <footer className="flex flex-col gap-4 pt-4 border-t border-outline-variant">
          <div
            className="flex flex-wrap items-center gap-1.5"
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
                  className={`relative px-3 py-1.5 rounded-full font-label text-label-md transition-colors duration-200 ${
                    active
                      ? "text-secondary"
                      : "text-on-surface-variant hover:text-on-surface bg-surface-container-low border border-outline-variant hover:border-secondary/60"
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId={`weight-pill-${product.id}`}
                      transition={{ type: "spring", stiffness: 420, damping: 30 }}
                      className="absolute inset-0 -z-10 rounded-full bg-surface-container-high border border-secondary shadow-gold-glow"
                    />
                  )}
                  <span className="relative z-10">{variant.weightLabel}</span>
                </button>
              );
            })}
          </div>

          <div className="flex items-center justify-between gap-3">
            <div className="flex flex-col">
              <RollingPrice
                value={selectedVariant.priceInr}
                className="font-title text-title-lg text-on-surface"
              />
              <span className="font-mono text-[11px] text-on-surface-variant">
                Incl. {product.gstRatePercent}% GST • {selectedVariant.sku}
              </span>
            </div>

            <motion.button
              type="button"
              whileTap={{ scale: 0.96 }}
              onClick={handleAddToCart}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-primary text-on-primary hover:bg-primary-container transition-colors duration-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-tertiary shadow-crimson-glow"
            >
              {justAdded ? (
                <>
                  <Check className="w-4 h-4" aria-hidden="true" />
                  <span className="font-label text-label-lg">Added</span>
                </>
              ) : (
                <>
                  <ShoppingCart className="w-4 h-4" aria-hidden="true" />
                  <span className="font-label text-label-lg">Add</span>
                </>
              )}
            </motion.button>
          </div>
        </footer>
      </div>
    </motion.article>
  );
}
