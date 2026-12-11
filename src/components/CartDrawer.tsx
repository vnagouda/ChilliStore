"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import {
  CheckCircle2,
  Loader2,
  Minus,
  Plus,
  ShieldCheck,
  ShoppingBag,
  Trash2,
  X,
} from "lucide-react";
import { useCart } from "@/context/CartContext";
import { RollingPrice } from "@/components/RollingPrice";

export function CartDrawer() {
  const {
    items,
    isOpen,
    totalItems,
    subtotalInr,
    estimatedGstInr,
    closeCart,
    updateQuantity,
    removeItem,
    clearCart,
  } = useCart();

  const [showInquiryForm, setShowInquiryForm] = useState(false);
  const [customerName, setCustomerName] = useState("");
  const [phone, setPhone] = useState("");
  const [pincode, setPincode] = useState("");
  const [consentGiven, setConsentGiven] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [confirmation, setConfirmation] = useState<{
    inquiryId: string;
    message: string;
  } | null>(null);

  useEffect(() => {
    if (!isOpen) {
      setSubmitError(null);
      return;
    }
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeCart();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, closeCart]);

  const handleInquirySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting || items.length === 0) return;

    setSubmitting(true);
    setSubmitError(null);

    try {
      const res = await fetch("/api/inquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName,
          phone,
          pincode,
          consentGiven,
          items: items.map((item) => ({
            variantId: item.variantId,
            quantity: item.quantity,
          })),
        }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        inquiryId?: string;
        message?: string;
      };

      if (!res.ok || !data.ok) {
        setSubmitError(data.message ?? "Could not submit your order request.");
      } else {
        setConfirmation({
          inquiryId: data.inquiryId ?? "SAVED",
          message:
            data.message ??
            "Order request saved! Our Guntur dispatch team will confirm shortly.",
        });
        setShowInquiryForm(false);
        setCustomerName("");
        setPhone("");
        setPincode("");
        setConsentGiven(false);
        clearCart();
      }
    } catch {
      setSubmitError("Network error while submitting. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          className="fixed inset-0 z-[80]"
          role="dialog"
          aria-modal="true"
          aria-label="Your Harvest Bag"
          data-lenis-prevent
        >
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            onClick={closeCart}
            className="absolute inset-0 bg-surface/80 backdrop-blur-sm"
          />

          {/* Slide-Over Panel */}
          <motion.aside
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", stiffness: 320, damping: 32 }}
            className="absolute right-0 top-0 bottom-0 w-full max-w-md bg-surface-container border-l border-outline-variant p-5 sm:p-6 flex flex-col justify-between gap-5 shadow-2xl shadow-black/80"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-outline-variant pb-4">
              <div className="flex items-center gap-2.5">
                <ShoppingBag className="w-5 h-5 text-secondary" aria-hidden="true" />
                <h2 className="font-headline text-headline-sm text-on-surface">
                  Your Harvest Bag
                </h2>
                <span className="font-mono text-mono-sm text-secondary">
                  ({totalItems})
                </span>
              </div>
              <button
                type="button"
                onClick={closeCart}
                aria-label="Close cart drawer"
                className="w-9 h-9 rounded-full border border-outline-variant flex items-center justify-center text-on-surface-variant hover:text-on-surface hover:border-secondary transition-colors"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            {/* Line Items or Confirmation */}
            <div className="flex-1 overflow-y-auto flex flex-col gap-3 pr-1">
              {confirmation ? (
                <div className="flex-1 flex flex-col items-center justify-center text-center gap-3 py-8 px-4 rounded-xl bg-secondary-container/25 border border-secondary/40">
                  <CheckCircle2
                    className="w-10 h-10 text-secondary"
                    aria-hidden="true"
                  />
                  <h3 className="font-headline text-headline-sm text-on-surface">
                    Order Request Received
                  </h3>
                  <p className="font-body text-body-sm text-on-surface-variant">
                    {confirmation.message}
                  </p>
                  <span className="font-mono text-[11px] text-secondary bg-surface-container px-3 py-1 rounded-full border border-outline-variant">
                    Ref: {confirmation.inquiryId}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setConfirmation(null);
                      closeCart();
                    }}
                    className="mt-2 px-5 py-2 rounded-lg border border-secondary text-secondary hover:bg-secondary hover:text-on-secondary font-label text-label-md transition-colors"
                  >
                    Continue Browsing
                  </button>
                </div>
              ) : items.length === 0 ? (
                <div className="flex-1 flex flex-col items-center justify-center text-center gap-3 py-12">
                  <ShoppingBag
                    className="w-10 h-10 text-outline"
                    aria-hidden="true"
                  />
                  <p className="font-headline text-headline-sm text-on-surface">
                    Your harvest bag is empty
                  </p>
                  <p className="font-body text-body-sm text-on-surface-variant max-w-xs">
                    Explore our 2026 Guntur and Prakasam single-origin chilies to
                    begin your order.
                  </p>
                </div>
              ) : (
                <AnimatePresence initial={false}>
                  {items.map((item) => (
                    <motion.div
                      key={item.variantId}
                      layout
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: 20 }}
                      transition={{ duration: 0.22 }}
                      className="flex items-center gap-3.5 p-3 rounded-xl bg-surface-container-low border border-outline-variant"
                    >
                      <div className="relative w-16 h-16 rounded-lg overflow-hidden shrink-0 border border-outline-variant">
                        <Image
                          src={item.imageUrl}
                          alt={item.productName}
                          fill
                          sizes="64px"
                          className="object-cover"
                        />
                      </div>

                      <div className="flex-1 min-w-0 flex flex-col gap-1">
                        <div className="flex items-start justify-between gap-2">
                          <span className="font-title text-title-md text-on-surface truncate">
                            {item.productName}
                          </span>
                          <button
                            type="button"
                            onClick={() => removeItem(item.variantId)}
                            aria-label={`Remove ${item.productName} ${item.weightLabel}`}
                            className="text-on-surface-variant hover:text-error transition-colors shrink-0"
                          >
                            <Trash2 className="w-4 h-4" aria-hidden="true" />
                          </button>
                        </div>

                        <span className="font-mono text-[11px] text-on-surface-variant">
                          {item.weightLabel} • HSN {item.hsnCode}
                        </span>

                        <div className="flex items-center justify-between gap-2 pt-1">
                          <div className="inline-flex items-center rounded-full border border-outline-variant bg-surface-container">
                            <button
                              type="button"
                              onClick={() => updateQuantity(item.variantId, -1)}
                              aria-label="Decrease quantity"
                              className="w-7 h-7 inline-flex items-center justify-center text-on-surface-variant hover:text-on-surface"
                            >
                              <Minus className="w-3.5 h-3.5" aria-hidden="true" />
                            </button>
                            <span className="w-6 text-center font-mono text-mono-sm text-on-surface tabular-nums">
                              {item.quantity}
                            </span>
                            <button
                              type="button"
                              onClick={() => updateQuantity(item.variantId, 1)}
                              aria-label="Increase quantity"
                              className="w-7 h-7 inline-flex items-center justify-center text-on-surface-variant hover:text-on-surface"
                            >
                              <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                            </button>
                          </div>

                          <span className="font-title text-title-md text-secondary tabular-nums">
                            ₹{(item.unitPriceInr * item.quantity).toLocaleString("en-IN")}
                          </span>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </AnimatePresence>
              )}
            </div>

            {/* Footer / Checkout Summary & Supabase Inquiry Form */}
            {!confirmation && (
              <div className="border-t border-outline-variant pt-4 flex flex-col gap-3.5">
                <div className="flex flex-col gap-1.5">
                  <div className="flex items-center justify-between text-body-sm text-on-surface-variant">
                    <span>Pan-India Express Shipping</span>
                    <span className="font-mono text-secondary">FREE</span>
                  </div>
                  <div className="flex items-center justify-between text-body-sm text-on-surface-variant">
                    <span>Included GST (5% Spices)</span>
                    <span className="font-mono tabular-nums">
                      ₹{estimatedGstInr.toLocaleString("en-IN")}
                    </span>
                  </div>
                  <div className="flex items-center justify-between pt-2 border-t border-outline-variant/60">
                    <span className="font-title text-title-md text-on-surface">
                      Subtotal
                    </span>
                    <RollingPrice
                      value={subtotalInr}
                      className="font-title text-title-lg text-on-surface"
                    />
                  </div>
                </div>

                {showInquiryForm && items.length > 0 ? (
                  <form
                    onSubmit={handleInquirySubmit}
                    className="flex flex-col gap-2.5 p-3.5 rounded-xl bg-surface-container-low border border-outline-variant"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-label text-label-md text-secondary">
                        Direct Dispatch Details
                      </span>
                      <button
                        type="button"
                        onClick={() => setShowInquiryForm(false)}
                        className="font-mono text-[11px] text-on-surface-variant hover:text-on-surface"
                      >
                        Cancel
                      </button>
                    </div>
                    <input
                      type="text"
                      required
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      placeholder="Full Name"
                      className="w-full rounded-lg bg-surface-container border border-outline px-3 py-2 font-body text-body-sm text-on-surface placeholder:text-on-surface-variant/70 focus:border-secondary focus:outline-none"
                    />
                    <div className="grid grid-cols-2 gap-2">
                      <input
                        type="tel"
                        required
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="WhatsApp / Mobile"
                        className="w-full rounded-lg bg-surface-container border border-outline px-3 py-2 font-mono text-body-sm text-on-surface placeholder:text-on-surface-variant/70 focus:border-secondary focus:outline-none"
                      />
                      <input
                        type="text"
                        required
                        inputMode="numeric"
                        maxLength={6}
                        value={pincode}
                        onChange={(e) =>
                          setPincode(e.target.value.replace(/\D/g, "").slice(0, 6))
                        }
                        placeholder="6-digit PIN"
                        className="w-full rounded-lg bg-surface-container border border-outline px-3 py-2 font-mono text-body-sm text-on-surface placeholder:text-on-surface-variant/70 focus:border-secondary focus:outline-none"
                      />
                    </div>
                    <label className="flex items-start gap-2 cursor-pointer text-[11px] text-on-surface-variant leading-snug pt-0.5">
                      <input
                        type="checkbox"
                        required
                        checked={consentGiven}
                        onChange={(e) => setConsentGiven(e.target.checked)}
                        className="mt-0.5 rounded border-outline bg-surface-container text-primary focus:ring-secondary"
                      />
                      <span>
                        I consent to receive WhatsApp/SMS order &amp; dispatch
                        updates from Y V R Chilli.
                      </span>
                    </label>
                    {submitError && (
                      <p className="font-body text-body-sm text-error">
                        {submitError}
                      </p>
                    )}
                    <button
                      type="submit"
                      disabled={submitting}
                      className="w-full inline-flex items-center justify-center gap-2 py-3 rounded-lg bg-primary text-on-primary hover:bg-primary-container disabled:opacity-60 font-label text-label-lg transition-colors shadow-crimson-glow"
                    >
                      {submitting ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                          <span>Saving Order...</span>
                        </>
                      ) : (
                        <span>Confirm Order Request</span>
                      )}
                    </button>
                  </form>
                ) : (
                  <button
                    type="button"
                    disabled={items.length === 0}
                    onClick={() => setShowInquiryForm(true)}
                    className="w-full py-3.5 rounded-lg bg-primary text-on-primary hover:bg-primary-container disabled:opacity-40 font-label text-label-lg transition-colors shadow-crimson-glow"
                  >
                    Place Order Request
                  </button>
                )}

                <div className="flex items-center justify-center gap-2 text-[11px] font-mono text-on-surface-variant">
                  <ShieldCheck
                    className="w-3.5 h-3.5 text-secondary"
                    aria-hidden="true"
                  />
                  <span>UPI • Cards • COD • GST Tax Invoice Included</span>
                </div>
              </div>
            )}
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
