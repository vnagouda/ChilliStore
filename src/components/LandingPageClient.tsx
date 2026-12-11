"use client";

import React, { useCallback, useState } from "react";
import dynamic from "next/dynamic";
import type { Product } from "@/types/commerce";
import { CurtainPreloader } from "@/components/CurtainPreloader";
import { Navbar } from "@/components/Navbar";
import { HeroSection } from "@/components/HeroSection";
import { ProductShowcase } from "@/components/ProductShowcase";

// Lazy-load below-the-fold sections & overlay drawer for optimal initial paint
const ProvenanceSection = dynamic(
  () =>
    import("@/components/ProvenanceSection").then(
      (mod) => mod.ProvenanceSection
    ),
  {
    ssr: true,
    loading: () => (
      <div className="w-full min-h-[480px] bg-surface-container-low border-t border-outline-variant" />
    ),
  }
);

const Footer = dynamic(
  () => import("@/components/Footer").then((mod) => mod.Footer),
  {
    ssr: true,
    loading: () => (
      <div className="w-full min-h-[320px] bg-surface-container border-t border-outline-variant" />
    ),
  }
);

const CartDrawer = dynamic(
  () => import("@/components/CartDrawer").then((mod) => mod.CartDrawer),
  { ssr: false }
);

interface LandingPageClientProps {
  products: Product[];
}

export function LandingPageClient({ products }: LandingPageClientProps) {
  const [heroReady, setHeroReady] = useState(false);

  const handlePreloaderComplete = useCallback(() => {
    setHeroReady(true);
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-surface">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[120] focus:px-4 focus:py-2 focus:rounded-lg focus:bg-secondary focus:text-on-secondary focus:font-label focus:text-label-md"
      >
        Skip to main content
      </a>
      <CurtainPreloader onComplete={handlePreloaderComplete} />
      <Navbar />
      <main id="main-content" className="flex-1 flex flex-col">
        <HeroSection ready={heroReady} />
        <ProductShowcase products={products} />
        <ProvenanceSection />
      </main>
      <Footer />
      <CartDrawer />
    </div>
  );
}
