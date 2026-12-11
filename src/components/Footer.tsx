"use client";

import React, { useState } from "react";

export function Footer() {
  const [email, setEmail] = useState("");
  const [consentGiven, setConsentGiven] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [isError, setIsError] = useState(false);

  const handleNewsletter = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || submitting) return;

    setSubmitting(true);
    setStatusMessage(null);
    setIsError(false);

    try {
      const res = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, consentGiven }),
      });
      const data = (await res.json()) as { ok?: boolean; message?: string };
      if (!res.ok || !data.ok) {
        setIsError(true);
        setStatusMessage(data.message ?? "Could not join the list right now.");
      } else {
        setStatusMessage(
          data.message ?? "Thank you. You are on the 2026 Harvest Dispatch list."
        );
        setEmail("");
        setConsentGiven(false);
      }
    } catch {
      setIsError(true);
      setStatusMessage("Network error. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <footer
      id="trust-footer"
      className="w-full bg-surface border-t border-outline-variant/60 pt-20 pb-14"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-10 flex flex-col gap-16">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-12">
          {/* Brand */}
          <div className="md:col-span-4 flex flex-col gap-4">
            <span className="font-display text-2xl tracking-[0.26em] uppercase text-warm-ivory">
              Y V R CHILLI
            </span>
            <p className="font-body text-body-sm text-on-surface-variant max-w-xs leading-relaxed">
              Single-origin Andhra Pradesh chilies, sun-cured and sub-38°C
              cold-ground for modern Indian kitchens.
            </p>
            <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-secondary pt-1">
              Pan-India Express Dispatch
            </span>
          </div>

          {/* Navigation */}
          <div className="md:col-span-2 flex flex-col gap-3">
            <h3 className="font-mono text-[11px] uppercase tracking-[0.16em] text-secondary">
              Index
            </h3>
            <ul className="flex flex-col gap-2.5">
              <li>
                <a
                  href="#collection"
                  className="font-body text-body-sm text-on-surface-variant hover:text-warm-ivory transition-colors"
                >
                  2026 Harvest
                </a>
              </li>
              <li>
                <a
                  href="#scoville-guide"
                  className="font-body text-body-sm text-on-surface-variant hover:text-warm-ivory transition-colors"
                >
                  Scoville Index
                </a>
              </li>
              <li>
                <a
                  href="#provenance"
                  className="font-body text-body-sm text-on-surface-variant hover:text-warm-ivory transition-colors"
                >
                  Andhra Provenance
                </a>
              </li>
            </ul>
          </div>

          {/* Compliance */}
          <div className="md:col-span-3 flex flex-col gap-3">
            <h3 className="font-mono text-[11px] uppercase tracking-[0.16em] text-secondary">
              Compliance
            </h3>
            <div className="flex flex-col gap-1.5 font-mono text-[12px] text-on-surface-variant">
              <span>UPI / Cards / COD Ready</span>
              <span>GSTIN 37AABCU9603R1ZM</span>
              <span>FSSAI 10124001000482</span>
              <span>HSN 09042110 / 09042211</span>
            </div>
          </div>

          {/* Harvest Dispatch */}
          <div className="md:col-span-3 flex flex-col gap-3">
            <h3 className="font-mono text-[11px] uppercase tracking-[0.16em] text-secondary">
              Harvest Dispatch
            </h3>
            <p className="font-body text-body-sm text-on-surface-variant">
              Early access to seasonal Guntur and Prakasam micro-lots.
            </p>
            <form onSubmit={handleNewsletter} className="flex flex-col gap-2.5">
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
                className="w-full rounded-md bg-surface-container border border-outline text-warm-ivory placeholder:text-on-surface-variant/60 px-3.5 py-2.5 font-body text-body-sm focus:border-secondary focus:outline-none transition-colors"
              />
              <label className="flex items-start gap-2 cursor-pointer text-[12px] text-on-surface-variant leading-snug">
                <input
                  type="checkbox"
                  required
                  checked={consentGiven}
                  onChange={(e) => setConsentGiven(e.target.checked)}
                  className="mt-0.5 rounded border-outline bg-surface-container text-primary focus:ring-secondary"
                />
                <span>
                  I consent to receive harvest release emails from Y V R Chilli.
                </span>
              </label>
              <button
                type="submit"
                disabled={submitting}
                className="w-full px-4 py-2.5 rounded-md bg-primary text-warm-ivory hover:bg-[#A61717] disabled:opacity-60 font-label text-label-md transition-colors"
              >
                {submitting ? "Joining..." : "Join Harvest List"}
              </button>
              {statusMessage && (
                <p
                  className={`font-body text-body-sm pt-1 ${
                    isError ? "text-error" : "text-secondary"
                  }`}
                >
                  {statusMessage}
                </p>
              )}
            </form>
          </div>
        </div>

        <div className="pt-8 border-t border-outline-variant/60 flex flex-col sm:flex-row items-center justify-between gap-4 font-mono text-[11px] uppercase tracking-[0.12em] text-on-surface-variant">
          <p>© 2026 Y V R Chilli Estates Pvt. Ltd.</p>
          <p>Guntur, Andhra Pradesh, India</p>
        </div>
      </div>
    </footer>
  );
}
