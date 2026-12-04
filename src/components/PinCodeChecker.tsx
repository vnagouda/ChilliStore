"use client";

import React, { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { CheckCircle2, Loader2, MapPin, Truck, AlertCircle } from "lucide-react";
import type { ServiceabilityResponse } from "@/types/commerce";

interface PinCodeCheckerProps {
  compact?: boolean;
}

export function PinCodeChecker({ compact = false }: PinCodeCheckerProps) {
  const [pincode, setPincode] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<ServiceabilityResponse | null>(null);

  const handleCheck = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = pincode.replace(/\D/g, "").slice(0, 6);
    setPincode(cleaned);

    if (cleaned.length !== 6) {
      setResult({
        serviceable: false,
        pincode: cleaned,
        codAvailable: false,
        upiEligible: false,
        freeShippingEligible: false,
        message: "Please enter a valid 6-digit Indian PIN code (e.g. 522001).",
      });
      return;
    }

    setLoading(true);
    try {
      const response = await fetch(
        `/api/logistics/serviceability?pincode=${encodeURIComponent(cleaned)}`
      );
      const data: ServiceabilityResponse = await response.json();
      setResult(data);
    } catch {
      setResult({
        serviceable: false,
        pincode: cleaned,
        codAvailable: false,
        upiEligible: false,
        freeShippingEligible: false,
        message: "Unable to verify serviceability right now. Please try again.",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className={`w-full ${
        compact ? "max-w-md" : "max-w-lg"
      } rounded-xl bg-surface-container/90 backdrop-blur-md border border-outline-variant p-3.5 sm:p-4 flex flex-col gap-2.5 shadow-lg shadow-black/30`}
    >
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <MapPin className="w-4 h-4 text-secondary shrink-0" aria-hidden="true" />
          <span className="font-label text-label-md text-on-surface">
            Pan-India Express Delivery Check
          </span>
        </div>
        <span className="font-mono text-[11px] text-on-surface-variant hidden sm:inline">
          Guntur Hub
        </span>
      </div>

      <form onSubmit={handleCheck} className="flex items-center gap-2">
        <label htmlFor="yvr-pincode-input" className="sr-only">
          Enter 6-digit PIN code
        </label>
        <input
          id="yvr-pincode-input"
          type="text"
          inputMode="numeric"
          maxLength={6}
          value={pincode}
          onChange={(e) => setPincode(e.target.value.replace(/\D/g, "").slice(0, 6))}
          placeholder="Enter 6-digit PIN code (e.g. 522001)"
          className="flex-1 min-w-0 rounded-lg bg-surface-container-low border border-outline text-on-surface placeholder:text-on-surface-variant/70 px-3 py-2 font-mono text-body-sm focus:border-secondary focus:outline-none transition-colors"
        />
        <button
          type="submit"
          disabled={loading}
          className="shrink-0 inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg bg-secondary text-on-secondary font-label text-label-md hover:brightness-110 disabled:opacity-60 transition-all"
        >
          {loading ? (
            <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
          ) : (
            "Check"
          )}
        </button>
      </form>

      <AnimatePresence mode="wait">
        {result && (
          <motion.div
            key={`${result.pincode}-${result.serviceable}`}
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.2 }}
            className={`flex items-start gap-2 rounded-lg px-3 py-2 text-body-sm ${
              result.serviceable
                ? "bg-secondary-container/40 border border-secondary/30 text-on-secondary-container"
                : "bg-primary-container/40 border border-error/40 text-on-primary-container"
            }`}
          >
            {result.serviceable ? (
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
            <div className="flex flex-col gap-1">
              <p className="font-body text-body-sm leading-snug">{result.message}</p>
              {result.serviceable && (
                <div className="flex flex-wrap items-center gap-3 text-[11px] font-mono text-secondary">
                  <span className="inline-flex items-center gap-1">
                    <Truck className="w-3 h-3" aria-hidden="true" />
                    Free Shipping
                  </span>
                  {result.codAvailable && <span>COD Ready</span>}
                  {result.upiEligible && <span>UPI / Razorpay</span>}
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
