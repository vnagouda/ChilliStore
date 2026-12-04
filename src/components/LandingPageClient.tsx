"use client";

import React, { useCallback, useState } from "react";
import dynamic from "next/dynamic";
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

export function LandingPageClient() {
  const [heroReady, setHeroReady] = useState(false);

  const handlePreloaderComplete = useCallback(() => {
    setHeroReady(true);
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-surface">
      <CurtainPreloader onComplete={handlePreloaderComplete} />
      <Navbar />
      <main className="flex-1 flex flex-col">
        <HeroSection ready={heroReady} />
        <ProductShowcase />
        <ProvenanceSection />
      </main>
      <Footer />
      <CartDrawer />
    </div>
  );
}
