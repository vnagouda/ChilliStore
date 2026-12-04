"use client";

import React, { useEffect, useRef } from "react";
import { motion, useReducedMotion } from "framer-motion";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowDown, Sun } from "lucide-react";
import { PinCodeChecker } from "@/components/PinCodeChecker";

gsap.registerPlugin(ScrollTrigger);

interface HeroSectionProps {
  ready: boolean;
}

const HEADLINE_WORDS = ["Forged", "by", "the", "Andhra", "Sun."];

export function HeroSection({ ready }: HeroSectionProps) {
  const prefersReducedMotion = useReducedMotion();
  const sectionRef = useRef<HTMLElement>(null);
  const videoWrapRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (prefersReducedMotion || !sectionRef.current || !videoWrapRef.current) {
      return;
    }

    const ctx = gsap.context(() => {
      gsap.to(videoWrapRef.current, {
        scale: 1.14,
        yPercent: 10,
        opacity: 0.35,
        ease: "none",
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top top",
          end: "bottom top",
          scrub: true,
        },
      });

      if (contentRef.current) {
        gsap.to(contentRef.current, {
          y: -36,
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
    }, sectionRef);

    return () => ctx.revert();
  }, [prefersReducedMotion]);

  return (
    <section
      ref={sectionRef}
      id="top"
      className="relative w-full min-h-[92svh] lg:min-h-[96svh] -mt-[76px] pt-28 pb-16 sm:pb-24 flex items-center overflow-hidden border-b border-outline-variant"
    >
      {/* Background Video with Scroll-Linked GSAP Scale/Fade Parallax */}
      <div
        ref={videoWrapRef}
        className="absolute inset-0 will-change-transform origin-center"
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

      {/* Chiaroscuro Editorial Gradient Scrims */}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-r from-surface via-surface/85 to-surface/30"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-t from-surface via-transparent to-surface/70"
      />
      {/* Subtle Crimson Vignette Glow */}
      <div
        aria-hidden="true"
        className="absolute -bottom-24 left-1/3 w-[480px] h-[220px] rounded-full bg-primary/15 blur-[120px] pointer-events-none"
      />

      {/* Foreground Content */}
      <div
        ref={contentRef}
        className="relative z-10 mx-auto max-w-7xl w-full px-5 sm:px-8 will-change-transform"
      >
        <div className="max-w-2xl flex flex-col gap-6">
          {/* Origin Pill */}
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={ready ? { opacity: 1, y: 0 } : { opacity: 0, y: 14 }}
            transition={{ duration: 0.55, delay: 0.05, ease: [0.22, 1, 0.36, 1] }}
            className="inline-flex items-center gap-2.5 self-start px-3.5 py-1.5 rounded-full bg-surface-container/90 backdrop-blur-sm border border-outline-variant"
          >
            <Sun className="w-4 h-4 text-secondary" aria-hidden="true" />
            <span className="font-label text-label-sm uppercase tracking-[0.14em] text-secondary">
              Single-Origin Andhra Pradesh Harvest
            </span>
          </motion.div>

          {/* Staggered Kinetic Serif Headline */}
          <h1
            aria-label="Forged by the Andhra Sun."
            className="font-display text-display-lg-mobile sm:text-[52px] sm:leading-[56px] md:text-display-lg text-on-surface flex flex-wrap gap-x-3 sm:gap-x-4 gap-y-1"
          >
            {HEADLINE_WORDS.map((word, idx) => (
              <span key={word} className="inline-block overflow-hidden pb-1">
                <motion.span
                  className={`inline-block ${
                    word === "Andhra" || word === "Sun." ? "italic text-warm-ivory" : ""
                  }`}
                  initial={{ y: "110%", opacity: 0 }}
                  animate={ready ? { y: "0%", opacity: 1 } : { y: "110%", opacity: 0 }}
                  transition={{
                    duration: 0.72,
                    delay: 0.12 + idx * 0.075,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                >
                  {word}
                </motion.span>
              </span>
            ))}
          </h1>

          {/* Editorial Subcopy */}
          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={ready ? { opacity: 1, y: 0 } : { opacity: 0, y: 16 }}
            transition={{ duration: 0.65, delay: 0.48, ease: [0.22, 1, 0.36, 1] }}
            className="font-body text-body-md sm:text-body-lg text-on-surface-variant max-w-xl leading-relaxed"
          >
            Single-origin sun-dried whole chilies and sub-38°C cold-ground powders,
            harvested at peak crimson maturity from heritage family farms in Guntur
            and Prakasam.
          </motion.p>

          {/* Primary CTAs */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={ready ? { opacity: 1, y: 0 } : { opacity: 0, y: 16 }}
            transition={{ duration: 0.65, delay: 0.58, ease: [0.22, 1, 0.36, 1] }}
            className="flex flex-wrap items-center gap-4 pt-1"
          >
            <a
              href="#collection"
              className="group inline-flex items-center justify-center gap-2.5 px-7 py-3.5 rounded-lg bg-primary text-on-primary hover:bg-primary-container shadow-crimson-glow transition-all duration-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-tertiary"
            >
              <span className="font-label text-label-lg">Explore the Harvest</span>
              <ArrowDown
                className="w-4 h-4 transition-transform duration-200 group-hover:translate-y-0.5"
                aria-hidden="true"
              />
            </a>

            <a
              href="#scoville-guide"
              className="inline-flex items-center justify-center px-5 py-3.5 rounded-lg border border-outline bg-surface-container/60 backdrop-blur-sm text-secondary hover:border-secondary hover:text-warm-ivory transition-colors duration-200 font-label text-label-lg"
            >
              Scoville Heat Meter
            </a>
          </motion.div>

          {/* Inline Pin-Code Delivery Preview */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={ready ? { opacity: 1, y: 0 } : { opacity: 0, y: 18 }}
            transition={{ duration: 0.7, delay: 0.68, ease: [0.22, 1, 0.36, 1] }}
            className="pt-2"
          >
            <PinCodeChecker />
          </motion.div>
        </div>
      </div>
    </section>
  );
}
