"use client";

import React, { useState } from "react";
import { Banknote, QrCode, Truck } from "lucide-react";

export function Footer() {
  const [email, setEmail] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const handleNewsletter = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSubmitted(true);
    setEmail("");
  };

  return (
    <footer
      id="trust-footer"
      className="w-full bg-surface-container border-t border-outline-variant pt-16 pb-12"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8 flex flex-col gap-12">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10">
          {/* Brand & Shipping Badge */}
          <div className="md:col-span-4 flex flex-col gap-4">
            <span className="font-headline text-headline-sm tracking-[0.2em] uppercase text-on-surface">
              Y V R CHILLI
            </span>
            <p className="font-body text-body-sm text-on-surface-variant max-w-xs leading-relaxed">
              Artisanal single-origin Andhra Pradesh chilies, sun-cured and
              sub-38°C cold-ground for modern Indian kitchens.
            </p>
            <div className="inline-flex items-center gap-2 self-start px-3.5 py-1.5 rounded-full bg-surface-container-low border border-outline-variant">
              <Truck className="w-4 h-4 text-secondary" aria-hidden="true" />
              <span className="font-label text-label-md text-secondary">
                Pan-India Express Delivery
              </span>
            </div>
          </div>

          {/* Quick Links */}
          <div className="md:col-span-2 flex flex-col gap-3">
            <h3 className="font-label text-label-sm uppercase tracking-[0.14em] text-secondary">
              Collection
            </h3>
            <ul className="flex flex-col gap-2.5">
              <li>
                <a
                  href="#collection"
                  className="font-body text-body-sm text-on-surface-variant hover:text-on-surface transition-colors"
                >
                  Whole Dried Chilies
                </a>
              </li>
              <li>
                <a
                  href="#collection"
                  className="font-body text-body-sm text-on-surface-variant hover:text-on-surface transition-colors"
                >
                  Cold-Ground Powders
                </a>
              </li>
              <li>
                <a
                  href="#scoville-guide"
                  className="font-body text-body-sm text-on-surface-variant hover:text-on-surface transition-colors"
                >
                  Scoville Heat Meter
                </a>
              </li>
              <li>
                <a
                  href="#provenance"
                  className="font-body text-body-sm text-on-surface-variant hover:text-on-surface transition-colors"
                >
                  Andhra Farms
                </a>
              </li>
            </ul>
          </div>

          {/* Payments & Indian Compliance */}
          <div className="md:col-span-3 flex flex-col gap-3">
            <h3 className="font-label text-label-sm uppercase tracking-[0.14em] text-secondary">
              Trust &amp; Payments
            </h3>
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-surface-container-low border border-outline-variant text-on-surface">
                <QrCode className="w-4 h-4 text-secondary" aria-hidden="true" />
                <span className="font-label text-label-md">UPI / Razorpay</span>
              </span>
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-surface-container-low border border-outline-variant text-on-surface">
                <Banknote className="w-4 h-4 text-secondary" aria-hidden="true" />
                <span className="font-label text-label-md">COD Available</span>
              </span>
            </div>
            <div className="flex flex-col gap-1 pt-2">
              <span className="font-mono text-mono-sm text-on-surface-variant">
                GSTIN: 37AABCU9603R1ZM
              </span>
              <span className="font-mono text-mono-sm text-on-surface-variant">
                FSSAI Lic: 10124001000482
              </span>
            </div>
          </div>

          {/* Harvest Dispatch Newsletter */}
          <div className="md:col-span-3 flex flex-col gap-3">
            <h3 className="font-label text-label-sm uppercase tracking-[0.14em] text-secondary">
              Harvest Dispatch
            </h3>
            <p className="font-body text-body-sm text-on-surface-variant">
              Receive early access to seasonal Guntur &amp; Prakasam micro-lots.
            </p>
            <form onSubmit={handleNewsletter} className="flex flex-col gap-2">
              <label htmlFor="newsletter-email" className="sr-only">
                Email address
              </label>
              <input
                id="newsletter-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@domain.in"
                className="w-full rounded-lg bg-surface-container-low border border-outline text-on-surface placeholder:text-on-surface-variant/70 px-3.5 py-2.5 font-body text-body-sm focus:border-secondary focus:outline-none transition-colors"
              />
              <button
                type="submit"
                className="w-full px-4 py-2.5 rounded-lg bg-primary text-on-primary hover:bg-primary-container font-label text-label-lg transition-colors"
              >
                Join Harvest List
              </button>
              {submitted && (
                <p className="font-body text-body-sm text-secondary pt-1">
                  Thank you. You are on the 2026 Harvest Dispatch list.
                </p>
              )}
            </form>
          </div>
        </div>

        <div className="pt-8 border-t border-outline-variant flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="font-body text-body-sm text-on-surface-variant">
            © 2026 Y V R Chilli Estates Pvt. Ltd. All rights reserved.
          </p>
          <p className="font-body text-body-sm text-on-surface-variant">
            Guntur, Andhra Pradesh • India
          </p>
        </div>
      </div>
    </footer>
  );
}
