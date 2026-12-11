import { NextRequest, NextResponse } from "next/server";
import { getDbPool } from "@/lib/db";
import { checkRateLimit } from "@/lib/rateLimit";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function POST(request: NextRequest) {
  const rate = checkRateLimit(request, "newsletter", 5, 10 * 60 * 1000);
  if (!rate.allowed) {
    return NextResponse.json(
      { ok: false, message: "Too many requests. Please try again later." },
      {
        status: 429,
        headers: { "Retry-After": String(rate.retryAfterSec) },
      }
    );
  }

  try {
    const body = (await request.json()) as {
      email?: unknown;
      consentGiven?: unknown;
    };
    const email =
      typeof body.email === "string"
        ? body.email.trim().toLowerCase().slice(0, 120)
        : "";
    const consentGiven = body.consentGiven === true;

    if (!EMAIL_REGEX.test(email)) {
      return NextResponse.json(
        { ok: false, message: "Please enter a valid email address." },
        { status: 400 }
      );
    }

    if (!consentGiven) {
      return NextResponse.json(
        {
          ok: false,
          message: "Please check the consent box to receive harvest dispatch emails.",
        },
        { status: 400 }
      );
    }

    const pool = getDbPool();
    if (!pool) {
      return NextResponse.json(
        {
          ok: true,
          stored: "demo",
          message:
            "Thank you. You are on the 2026 Harvest Dispatch list (add DATABASE_URL password to persist in Supabase).",
        },
        { status: 200 }
      );
    }

    await pool.query(
      `INSERT INTO public.newsletter_subscribers (email, consent_given, consent_at)
       VALUES ($1, TRUE, NOW())
       ON CONFLICT (email) DO UPDATE SET
         consent_given = TRUE,
         consent_at = NOW()`,
      [email]
    );

    return NextResponse.json(
      {
        ok: true,
        stored: "supabase",
        message: "Thank you. You are on the 2026 Harvest Dispatch list.",
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("[api/newsletter] Failed to save subscriber:", error);
    return NextResponse.json(
      { ok: false, message: "Could not save your email right now. Please try again." },
      { status: 500 }
    );
  }
}
