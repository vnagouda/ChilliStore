"use client";

import React, { useEffect, useRef } from "react";
import Image from "next/image";
import { useReducedMotion } from "framer-motion";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

const PROVENANCE_SPECS = [
  {
    metric: "16.3067° N",
    title: "Guntur & Prakasam Estates",
    detail:
      "Direct harvest sourcing from third-generation Andhra Pradesh growers with zero mandi middlemen.",
  },
  {
    metric: "< 38°C",
    title: "Cold-Stone Milled",
    detail:
      "Slow stone-ground below 38°C in micro-lots to keep volatile capsaicin oils intact.",
  },
  {
    metric: "0%",
    title: "Pure Capsanthin Pigment",
    detail:
      "Unadulterated crimson color straight from sun-cured pods—zero Sudan dyes, fillers, or mineral oils.",
  },
];

export function ProvenanceSection() {
  const prefersReducedMotion = useReducedMotion();
  const sectionRef = useRef<HTMLElement>(null);
  const imageRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (prefersReducedMotion || !sectionRef.current || !imageRef.current) {
      return;
    }

    const ctx = gsap.context(() => {
      gsap.fromTo(
        imageRef.current,
        { scale: 1.07, y: 20 },
        {
          scale: 1,
          y: -16,
          ease: "none",
          scrollTrigger: {
            trigger: sectionRef.current,
            start: "top bottom",
            end: "bottom top",
            scrub: true,
          },
        }
      );
    }, sectionRef);

    return () => ctx.revert();
  }, [prefersReducedMotion]);

  return (
    <section
      ref={sectionRef}
      id="provenance"
      className="w-full py-24 sm:py-32 bg-surface-container-low border-t border-outline-variant/60 overflow-hidden"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-10 grid grid-cols-1 lg:grid-cols-12 gap-14 lg:gap-16 items-center">
        {/* Macro Harvest Photography */}
        <div className="lg:col-span-5">
          <div className="relative rounded-lg overflow-hidden border border-outline-variant/70 aspect-[4/5] bg-surface-container">
            <div ref={imageRef} className="absolute inset-0 will-change-transform">
              <Image
                src="/images/hero-poster.jpg"
                alt="Sun-cured crimson Andhra Pradesh chilies resting on volcanic basalt stone with fine spice dust"
                fill
                sizes="(max-width: 1024px) 100vw, 42vw"
                className="object-cover object-center"
              />
            </div>
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-t from-surface/90 via-transparent to-transparent"
            />
            <div className="absolute bottom-5 left-5 right-5 flex items-center justify-between gap-2 z-10 font-mono text-[11px] uppercase tracking-[0.14em]">
              <span className="text-secondary">Guntur, Andhra Pradesh</span>
              <span className="text-warm-ivory/80">16.3067° N 80.4365° E</span>
            </div>
          </div>
        </div>

        {/* Editorial Story & Architectural Spec Ledger (zero 3-icon-card grid) */}
        <div className="lg:col-span-7 flex flex-col gap-10">
          <div className="flex flex-col gap-5">
            <h2 className="font-display text-4xl sm:text-5xl md:text-6xl font-semibold tracking-[-0.02em] text-warm-ivory leading-[0.95]">
              From Andhra Soil to Your Kitchen
            </h2>
            <p className="font-body text-body-md sm:text-body-lg text-on-surface-variant max-w-prose leading-relaxed">
              Commercial spice blends pass through five middlemen and high-heat
              industrial pulverizers that scorch delicate aromatics. We partner
              directly with third-generation growers in Andhra Pradesh—sun-drying
              every pod on clean terracotta beds and cold-grinding in small
              batches below 38°C.
            </p>
          </div>

          <dl className="divide-y divide-outline-variant/60 border-y border-outline-variant/60">
            {PROVENANCE_SPECS.map((spec) => (
              <div
                key={spec.title}
                className="py-5 grid grid-cols-1 sm:grid-cols-12 gap-2 sm:gap-6 items-baseline"
              >
                <dt className="sm:col-span-3 font-mono text-lg text-secondary tabular-nums">
                  {spec.metric}
                </dt>
                <dd className="sm:col-span-9 flex flex-col gap-1">
                  <span className="font-title text-title-md text-warm-ivory">
                    {spec.title}
                  </span>
                  <span className="font-body text-body-sm text-on-surface-variant leading-relaxed">
                    {spec.detail}
                  </span>
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}
