import { NextRequest, NextResponse } from "next/server";
import { getDbPool } from "@/lib/db";
import { checkRateLimit } from "@/lib/rateLimit";

/**
 * GET /api/health/db
 * Safe, rate-limited connectivity check (never leaks raw Postgres errors publicly).
 */
export async function GET(request: NextRequest) {
  const rate = checkRateLimit(request, "health-db", 15, 60 * 1000);
  if (!rate.allowed) {
    return NextResponse.json(
      { connected: false },
      { status: 429, headers: { "Retry-After": String(rate.retryAfterSec) } }
    );
  }

  const pool = getDbPool();
  if (!pool) {
    return NextResponse.json(
      { connected: false, configured: false },
      { status: 200 }
    );
  }

  try {
    const countRes = await pool.query<{ count: string }>(
      "SELECT COUNT(*)::text AS count FROM public.products"
    );

    return NextResponse.json(
      {
        connected: true,
        configured: true,
        seededProducts: Number(countRes.rows[0]?.count ?? 0),
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("[api/health/db] Connectivity error:", error);
    return NextResponse.json(
      { connected: false, configured: true },
      { status: 503 }
    );
  }
}
