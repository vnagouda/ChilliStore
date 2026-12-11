"use client";

import React, { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { CheckCircle2, AlertCircle, Loader2, X } from "lucide-react";
import type { ServiceabilityResponse } from "@/types/commerce";

gsap.registerPlugin(ScrollTrigger);

interface HeroSectionProps {
  ready: boolean;
}

export function HeroSection({ ready }: HeroSectionProps) {
  const prefersReducedMotion = useReducedMotion();
  const sectionRef = useRef<HTMLElement>(null);
  const videoWrapRef = useRef<HTMLDivElement>(null);
  const headlineRef = useRef<HTMLDivElement>(null);
  const vesselWrapRef = useRef<HTMLDivElement>(null);

  // Inline PIN checker state inside the frosted glass dock
  const [pincode, setPincode] = useState("");
  const [pinLoading, setPinLoading] = useState(false);
  const [pinResult, setPinResult] = useState<ServiceabilityResponse | null>(null);

  useEffect(() => {
    if (prefersReducedMotion || !sectionRef.current) return;

    const ctx = gsap.context(() => {
      if (videoWrapRef.current) {
        gsap.to(videoWrapRef.current, {
          scale: 1.12,
          opacity: 0.05,
          ease: "none",
          scrollTrigger: {
            trigger: sectionRef.current,
            start: "top top",
            end: "bottom top",
            scrub: true,
          },
        });
      }

      if (headlineRef.current) {
        gsap.to(headlineRef.current, {
          y: -50,
          opacity: 0.25,
          ease: "none",
          scrollTrigger: {
            trigger: sectionRef.current,
            start: "top top",
            end: "bottom top",
            scrub: true,
          },
        });
      }

      if (vesselWrapRef.current) {
        gsap.to(vesselWrapRef.current, {
          y: -95,
          scale: 1.04,
          ease: "none",
          scrollTrigger: {
            trigger: sectionRef.current,
            start: "top top",
            end: "bottom top",
            scrub: true,
          },
        });
      }
    }, sectionRef);

    return () => ctx.revert();
  }, [prefersReducedMotion]);

  const handlePinCheck = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = pincode.replace(/\D/g, "").slice(0, 6);
    setPincode(cleaned);

    if (cleaned.length !== 6) {
      setPinResult({
        serviceable: false,
        pincode: cleaned,
        codAvailable: false,
        upiEligible: false,
        freeShippingEligible: false,
        message: "Enter a valid 6-digit Indian PIN code (e.g. 522001).",
      });
      return;
    }

    setPinLoading(true);
    try {
      const res = await fetch(
        `/api/logistics/serviceability?pincode=${encodeURIComponent(cleaned)}`
      );
      const data: ServiceabilityResponse = await res.json();
      setPinResult(data);
    } catch {
      setPinResult({
        serviceable: false,
        pincode: cleaned,
        codAvailable: false,
        upiEligible: false,
        freeShippingEligible: false,
        message: "Unable to verify serviceability right now.",
      });
    } finally {
      setPinLoading(false);
    }
  };

  return (
    <section
      ref={sectionRef}
      id="top"
      className="relative w-full min-h-[100svh] bg-[#070606] flex flex-col justify-between overflow-hidden border-b border-outline-variant/60 select-none"
    >
      {/* Subtle Ambient Hero Video Layer (scroll-linked GSAP parallax) */}
      <div
        ref={videoWrapRef}
        className="absolute inset-0 z-0 opacity-[0.22] will-change-transform origin-center pointer-events-none"
      >
        <video
          autoPlay
          muted
          loop
          playsInline
          preload="metadata"
          poster="/images/hero-poster.jpg"
          aria-hidden="true"
          className="w-full h-full object-cover object-center"
        >
          <source src="/videos/chili-hero.mp4" type="video/mp4" />
        </video>
      </div>

      {/* Pure Obsidian Vignette to guarantee 60% clean negative space */}
      <div
        aria-hidden="true"
        className="absolute inset-0 z-[1] bg-[radial-gradient(ellipse_at_center,rgba(7,6,6,0.35)_0%,rgba(7,6,6,0.92)_68%,#070606_100%)] pointer-events-none"
      />

      {/* Step 3: ONE crisp directional studio key light from upper-left (zero blurry neon blobs) */}
      <div
        aria-hidden="true"
        className="absolute inset-0 z-[2] pointer-events-none"
        style={{
          background:
            "linear-gradient(128deg, rgba(247,243,235,0.09) 0%, rgba(212,163,115,0.04) 24%, transparent 52%)",
        }}
      />

      {/* Step 4: Real Specs Pinned to the 4 Corners (Desktop & Tablet) */}
      <div className="relative z-30 mx-auto max-w-[1440px] w-full px-5 sm:px-10 pt-20 sm:pt-24 flex items-start justify-between pointer-events-none">
        <div className="flex flex-col gap-0.5 font-mono text-[10px] sm:text-[11px] uppercase tracking-[0.18em]">
          <span className="text-warm-ivory/85">Guntur, AP</span>
          <span className="text-on-surface-variant/70">16.3067° N 80.4365° E</span>
        </div>

        <div className="flex flex-col items-end gap-0.5 font-mono text-[10px] sm:text-[11px] uppercase tracking-[0.18em] text-right">
          <span className="text-secondary">2026 Harvest</span>
          <span className="text-on-surface-variant/70">18K — 85K SHU</span>
        </div>
      </div>

      {/* Center Stage: Step 1 (Edge-to-Edge Monumental Type) + Step 2 (Dead-Center Floating Product) */}
      <div className="relative z-10 flex-1 flex items-center justify-center w-full px-3 sm:px-6 my-4 sm:my-0">
        {/* Step 1: ONE Bold Typeface Scaled Edge-to-Edge */}
        <div
          ref={headlineRef}
          className="relative z-10 w-full max-w-[1440px] flex flex-col items-center justify-center text-center will-change-transform"
        >
          <h1
            aria-label="Forged by the Andhra Sun."
            className="w-full font-display uppercase font-semibold text-warm-ivory/95 tracking-[-0.035em] leading-[0.84] text-[clamp(3.15rem,11.6vw,11.4rem)]"
          >
            <span className="block overflow-hidden">
              <motion.span
                className="block"
                initial={{ y: "105%", opacity: 0 }}
                animate={ready ? { y: "0%", opacity: 1 } : { y: "105%", opacity: 0 }}
                transition={{ duration: 0.8, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
              >
                Forged By
              </motion.span>
            </span>
            <span className="block overflow-hidden">
              <motion.span
                className="block"
                initial={{ y: "105%", opacity: 0 }}
                animate={ready ? { y: "0%", opacity: 1 } : { y: "105%", opacity: 0 }}
                transition={{ duration: 0.85, delay: 0.18, ease: [0.22, 1, 0.36, 1] }}
              >
                Andhra Sun
              </motion.span>
            </span>
          </h1>
        </div>

        {/* Step 2 & 6: Dead-Center Floating Product Overlapping Headline + ONE Slow Float + Grounded Shadow */}
        <div
          ref={vesselWrapRef}
          className="pointer-events-none absolute inset-0 z-20 flex flex-col items-center justify-center mix-blend-lighten"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.92 }}
            animate={
              ready
                ? prefersReducedMotion
                  ? { opacity: 1, scale: 1 }
                  : {
                      opacity: 1,
                      scale: 1,
                      y: [-7, 7, -7],
                    }
                : { opacity: 0, scale: 0.92 }
            }
            transition={
              prefersReducedMotion
                ? { duration: 0.6 }
                : {
                    opacity: { duration: 0.9, delay: 0.28, ease: [0.22, 1, 0.36, 1] },
                    scale: { duration: 0.9, delay: 0.28, ease: [0.22, 1, 0.36, 1] },
                    y: {
                      duration: 7.5,
                      repeat: Infinity,
                      ease: "easeInOut",
                      delay: 0.4,
                    },
                  }
            }
            className="relative w-[240px] h-[240px] sm:w-[340px] sm:h-[340px] lg:w-[430px] lg:h-[430px]"
          >
            <Image
              src="/images/hero-centerpiece.jpg"
              alt="Y V R Chilli matte-black obsidian vessel with levitating sun-dried Guntur chilies"
              fill
              priority
              sizes="(max-width: 640px) 240px, (max-width: 1024px) 340px, 430px"
              className="object-contain"
              style={{
                maskImage:
                  "radial-gradient(circle at center, black 62%, transparent 96%)",
                WebkitMaskImage:
                  "radial-gradient(circle at center, black 62%, transparent 96%)",
              }}
            />
          </motion.div>

          {/* Grounded Elliptical Contact Shadow */}
          <motion.div
            aria-hidden="true"
            animate={
              prefersReducedMotion
                ? undefined
                : {
                    scaleX: [0.92, 1.06, 0.92],
                    opacity: [0.55, 0.78, 0.55],
                  }
            }
            transition={{
              duration: 7.5,
              repeat: Infinity,
              ease: "easeInOut",
              delay: 0.4,
            }}
            className="w-40 sm:w-56 lg:w-64 h-5 -mt-6 rounded-full bg-black/90 blur-md"
          />
        </div>
      </div>

      {/* Bottom Stage: Bottom-Corner Real Specs + Step 5 (ONE Frosted Glass Dock) */}
      <div className="relative z-30 mx-auto max-w-[1440px] w-full px-5 sm:px-10 pb-6 sm:pb-9 flex flex-col gap-4">
        {/* PIN Result Floating Popover above the Glass Dock */}
        <AnimatePresence>
          {pinResult && (
            <motion.div
              key={`${pinResult.pincode}-${pinResult.serviceable}`}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 8 }}
              transition={{ duration: 0.2 }}
              className="mx-auto max-w-lg w-full rounded-2xl bg-[#141111]/90 backdrop-blur-xl border border-warm-ivory/15 px-4 py-3 flex items-start justify-between gap-3 shadow-2xl"
            >
              <div className="flex items-start gap-2.5">
                {pinResult.serviceable ? (
                  <CheckCircle2
                    className="w-4 h-4 text-secondary shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
                ) : (
                  <AlertCircle
                    className="w-4 h-4 text-error shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
                )}
                <p className="font-body text-body-sm text-warm-ivory/90 leading-snug">
                  {pinResult.message}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setPinResult(null)}
                aria-label="Dismiss PIN check result"
                className="text-on-surface-variant hover:text-warm-ivory shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="flex flex-col lg:flex-row items-center justify-between gap-4">
          {/* Bottom-Left Corner Spec */}
          <div className="hidden lg:flex flex-col gap-0.5 font-mono text-[11px] uppercase tracking-[0.18em]">
            <span className="text-warm-ivory/85">Cold-Milled</span>
            <span className="text-on-surface-variant/70">Below 38°C</span>
          </div>

          {/* Step 5: ONE Frosted Glass Dock — Zero Clutter */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={ready ? { opacity: 1, y: 0 } : { opacity: 0, y: 18 }}
            transition={{ duration: 0.7, delay: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="w-full sm:w-auto rounded-2xl sm:rounded-full bg-[#151212]/75 backdrop-blur-xl border border-warm-ivory/15 p-1.5 flex flex-col sm:flex-row items-stretch sm:items-center gap-1.5 shadow-[0_20px_50px_rgba(0,0,0,0.8)]"
          >
            {/* Primary CTA with ONE Metallic Light Sweep (zero arrow icon) */}
            <a
              href="#collection"
              className="relative overflow-hidden inline-flex items-center justify-center px-5 py-2.5 rounded-xl sm:rounded-full bg-primary text-warm-ivory hover:bg-[#A61717] font-label text-label-md tracking-wide transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-secondary"
            >
              <span
                aria-hidden="true"
                className="animate-metallic-sweep pointer-events-none absolute inset-y-0 w-1/2 bg-gradient-to-r from-transparent via-white/25 to-transparent"
              />
              <span className="relative z-10">Explore Harvest</span>
            </a>

            <div className="hidden sm:flex items-center">
              <a
                href="#scoville-guide"
                className="px-4 py-2 rounded-full font-label text-label-md text-on-surface-variant hover:text-warm-ivory transition-colors"
              >
                Scoville
              </a>
              <a
                href="#provenance"
                className="px-4 py-2 rounded-full font-label text-label-md text-on-surface-variant hover:text-warm-ivory transition-colors"
              >
                Provenance
              </a>
            </div>

            <span
              aria-hidden="true"
              className="hidden sm:block h-5 w-px bg-warm-ivory/15 mx-1"
            />

            {/* Inline 6-Digit PIN Delivery Check inside the Frosted Glass Dock */}
            <form
              onSubmit={handlePinCheck}
              className="flex items-center gap-1.5 bg-obsidian-charcoal/70 rounded-xl sm:rounded-full pl-3.5 pr-1 py-1 border border-warm-ivory/10"
            >
              <label htmlFor="yvr-dock-pincode" className="sr-only">
                Enter 6-digit PIN code
              </label>
              <input
                id="yvr-dock-pincode"
                type="text"
                inputMode="numeric"
                maxLength={6}
                value={pincode}
                onChange={(e) =>
                  setPincode(e.target.value.replace(/\D/g, "").slice(0, 6))
                }
                placeholder="PIN 522001"
                className="w-full sm:w-[98px] bg-transparent font-mono text-[12px] text-warm-ivory placeholder:text-on-surface-variant/60 focus:outline-none"
              />
              <button
                type="submit"
                disabled={pinLoading}
                className="shrink-0 px-3 py-1.5 rounded-lg sm:rounded-full bg-secondary text-on-secondary font-label text-[12px] hover:brightness-110 disabled:opacity-60 transition-all"
              >
                {pinLoading ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
                ) : (
                  "Check"
                )}
              </button>
            </form>
          </motion.div>

          {/* Bottom-Right Corner Spec */}
          <div className="hidden lg:flex flex-col items-end gap-0.5 font-mono text-[11px] uppercase tracking-[0.18em] text-right">
            <span className="text-warm-ivory/85">HSN 0904</span>
            <span className="text-on-surface-variant/70">Zero Synthetic Dye</span>
          </div>
        </div>
      </div>
    </section>
  );
}
