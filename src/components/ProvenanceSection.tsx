"use client";

import React, { useEffect, useRef } from "react";
import Image from "next/image";
import { useReducedMotion } from "framer-motion";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ShieldCheck, Snowflake, Sprout } from "lucide-react";

gsap.registerPlugin(ScrollTrigger);

const PROVENANCE_PILLARS = [
  {
    icon: Sprout,
    title: "Single-Origin AP Farms",
    description:
      "Direct harvest traceability from third-generation estates in Guntur & Prakasam.",
  },
  {
    icon: ShieldCheck,
    title: "Zero Artificial Color",
    description:
      "100% pure natural capsanthin pigment—zero Sudan dyes, fillers, or mineral oils.",
  },
  {
    icon: Snowflake,
    title: "Cold-Ground Fresh",
    description:
      "Slow stone-milled below 38°C to preserve volatile capsaicin oils and aroma.",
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
        { scale: 1.08, y: 24 },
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
      className="w-full py-20 sm:py-24 bg-surface-container-low border-t border-outline-variant overflow-hidden"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
        {/* Macro Harvest Photography with subtle GSAP Scroll Parallax */}
        <div className="lg:col-span-5">
          <div className="relative rounded-xl overflow-hidden border border-outline-variant aspect-[4/5] bg-surface-container shadow-2xl shadow-black/60">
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
              className="absolute inset-0 bg-gradient-to-t from-surface via-surface/20 to-transparent"
            />
            <div className="absolute bottom-5 left-5 right-5 flex flex-wrap items-center justify-between gap-2 z-10">
              <span className="font-label text-label-sm uppercase tracking-[0.14em] text-secondary">
                Guntur &amp; Prakasam, AP
              </span>
              <span className="font-mono text-mono-sm text-on-surface bg-surface/75 backdrop-blur-sm px-2.5 py-1 rounded border border-outline-variant">
                16.3067° N, 80.4365° E
              </span>
            </div>
          </div>
        </div>

        {/* Editorial Story & 3 Stat Callouts */}
        <div className="lg:col-span-7 flex flex-col gap-8">
          <div className="flex flex-col gap-4">
            <span className="font-label text-label-sm uppercase tracking-[0.16em] text-secondary">
              Our Provenance
            </span>
            <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg text-on-surface text-balance">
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

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
            {PROVENANCE_PILLARS.map((pillar) => {
              const Icon = pillar.icon;
              return (
                <article
                  key={pillar.title}
                  className="bg-surface-container border border-outline-variant hover:border-secondary/60 rounded-xl p-5 flex flex-col gap-2.5 transition-colors duration-200"
                >
                  <Icon className="w-6 h-6 text-secondary" aria-hidden="true" />
                  <h3 className="font-label text-label-lg text-on-surface">
                    {pillar.title}
                  </h3>
                  <p className="font-body text-body-sm text-on-surface-variant leading-relaxed">
                    {pillar.description}
                  </p>
                </article>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
