import { NextRequest, NextResponse } from "next/server";
import { getDbPool } from "@/lib/db";
import { getCatalogProducts } from "@/lib/catalog";
import { checkRateLimit } from "@/lib/rateLimit";

interface InquiryItemInput {
  variantId?: unknown;
  quantity?: unknown;
}

interface InquiryPayload {
  customerName?: unknown;
  phone?: unknown;
  email?: unknown;
  pincode?: unknown;
  notes?: unknown;
  consentGiven?: unknown;
  items?: unknown;
}

function sanitizeText(input: unknown, maxLen: number): string {
  if (typeof input !== "string") return "";
  return input
    .replace(/[<>\u0000-\u001F\u007F]/g, "")
    .trim()
    .slice(0, maxLen);
}

export async function POST(request: NextRequest) {
  const rate = checkRateLimit(request, "inquiries", 5, 10 * 60 * 1000);
  if (!rate.allowed) {
    return NextResponse.json(
      {
        ok: false,
        message: "Too many order requests. Please wait a few minutes and try again.",
      },
      {
        status: 429,
        headers: { "Retry-After": String(rate.retryAfterSec) },
      }
    );
  }

  try {
    const body = (await request.json()) as InquiryPayload;
    const customerName = sanitizeText(body.customerName, 80);
    const rawPhone = typeof body.phone === "string" ? body.phone : "";
    const phone = rawPhone.replace(/[^\d+]/g, "").slice(0, 15);
    const email = sanitizeText(body.email, 120).toLowerCase() || null;
    const pincode =
      typeof body.pincode === "string"
        ? body.pincode.replace(/\D/g, "").slice(0, 6)
        : "";
    const notes = sanitizeText(body.notes, 300) || null;
    const consentGiven = body.consentGiven === true;
    const rawItems = Array.isArray(body.items)
      ? (body.items as InquiryItemInput[])
      : [];

    if (customerName.length < 2) {
      return NextResponse.json(
        { ok: false, message: "Please enter your full name." },
        { status: 400 }
      );
    }
    if (!/^\+?\d{10,13}$/.test(phone)) {
      return NextResponse.json(
        { ok: false, message: "Please enter a valid 10-digit WhatsApp/mobile number." },
        { status: 400 }
      );
    }
    if (!/^[1-9][0-9]{5}$/.test(pincode)) {
      return NextResponse.json(
        { ok: false, message: "Please enter a valid 6-digit Indian PIN code." },
        { status: 400 }
      );
    }
    if (!consentGiven) {
      return NextResponse.json(
        {
          ok: false,
          message:
            "Please check the consent box so we can send order confirmation via WhatsApp/SMS.",
        },
        { status: 400 }
      );
    }
    if (rawItems.length === 0 || rawItems.length > 20) {
      return NextResponse.json(
        { ok: false, message: "Your harvest bag must contain between 1 and 20 line items." },
        { status: 400 }
      );
    }

    // SECURITY: Re-verify every variant & price against the authoritative server catalog.
    // Never trust client-submitted unitPriceInr, weightGrams, or negative/fractional quantities.
    const { products } = await getCatalogProducts();
    const variantLookup = new Map<
      string,
      {
        productId: string;
        productName: string;
        category: string;
        hsnCode: string;
        gstRatePercent: number;
        variantId: string;
        sku: string;
        weightLabel: string;
        weightGrams: number;
        unitPriceInr: number;
      }
    >();

    for (const product of products) {
      for (const variant of product.variants) {
        if (!variant.isAvailable) continue;
        variantLookup.set(variant.id, {
          productId: product.id,
          productName: product.name,
          category: product.category,
          hsnCode: product.hsnCode,
          gstRatePercent: product.gstRatePercent,
          variantId: variant.id,
          sku: variant.sku,
          weightLabel: variant.weightLabel,
          weightGrams: variant.weightGrams,
          unitPriceInr: variant.priceInr,
        });
      }
    }

    const verifiedItems = [];
    for (const raw of rawItems) {
      const variantId = typeof raw.variantId === "string" ? raw.variantId : "";
      const quantity = Number(raw.quantity);
      if (!Number.isInteger(quantity) || quantity < 1 || quantity > 50) {
        return NextResponse.json(
          { ok: false, message: "Invalid item quantity (must be between 1 and 50)." },
          { status: 400 }
        );
      }

      const authoritative = variantLookup.get(variantId);
      if (!authoritative) {
        return NextResponse.json(
          { ok: false, message: "One or more items in your bag are no longer available." },
          { status: 400 }
        );
      }

      verifiedItems.push({
        ...authoritative,
        quantity,
      });
    }

    const subtotalInr = verifiedItems.reduce(
      (sum, item) => sum + item.unitPriceInr * item.quantity,
      0
    );
    const estimatedGstInr = Math.round(
      verifiedItems.reduce((sum, item) => {
        const line = item.unitPriceInr * item.quantity;
        return sum + (line * item.gstRatePercent) / (100 + item.gstRatePercent);
      }, 0)
    );
    const totalWeightGrams = verifiedItems.reduce(
      (sum, item) => sum + item.weightGrams * item.quantity,
      0
    );

    const pool = getDbPool();
    if (!pool) {
      return NextResponse.json(
        {
          ok: true,
          stored: "demo",
          inquiryId: `DEMO-${Date.now().toString().slice(-6)}`,
          subtotalInr,
          message:
            "Order request verified (add DATABASE_URL password in .env.local to persist in Supabase).",
        },
        { status: 200 }
      );
    }

    const result = await pool.query<{ id: string }>(
      `INSERT INTO public.order_inquiries
        (customer_name, phone, email, pincode, items, subtotal_inr, estimated_gst_inr, total_weight_grams, consent_given, consent_at, notes)
       VALUES ($1, $2, $3, $4, $5::jsonb, $6, $7, $8, TRUE, NOW(), $9)
       RETURNING id`,
      [
        customerName,
        phone,
        email,
        pincode,
        JSON.stringify(verifiedItems),
        subtotalInr,
        estimatedGstInr,
        totalWeightGrams,
        notes,
      ]
    );

    return NextResponse.json(
      {
        ok: true,
        stored: "supabase",
        inquiryId: result.rows[0]?.id,
        subtotalInr,
        message:
          "Order request saved! Our Guntur dispatch team will confirm on WhatsApp shortly.",
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("[api/inquiries] Failed to save order inquiry:", error);
    return NextResponse.json(
      { ok: false, message: "Could not submit your order request right now." },
      { status: 500 }
    );
  }
}
