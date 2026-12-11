import { NextRequest, NextResponse } from "next/server";
import { getAdminSession, isSameOriginRequest } from "@/lib/adminAuth";
import { getDbPool } from "@/lib/db";
import { checkRateLimit } from "@/lib/rateLimit";

const ALLOWED_STATUSES = new Set([
  "new",
  "contacted",
  "confirmed",
  "shipped",
  "cancelled",
]);

export async function PATCH(request: NextRequest) {
  if (!isSameOriginRequest(request)) {
    return NextResponse.json({ ok: false, message: "Invalid origin." }, { status: 403 });
  }

  const rate = checkRateLimit(request, "admin-inquiries", 60, 60 * 1000);
  if (!rate.allowed) {
    return NextResponse.json({ ok: false, message: "Rate limit exceeded." }, { status: 429 });
  }

  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ ok: false, message: "Unauthorized." }, { status: 401 });
  }

  const pool = getDbPool();
  if (!pool) {
    return NextResponse.json(
      { ok: false, message: "Database is not connected." },
      { status: 503 }
    );
  }

  try {
    const body = (await request.json()) as {
      id?: unknown;
      status?: unknown;
      notes?: unknown;
    };
    const id = typeof body.id === "string" ? body.id.trim() : "";
    const status = typeof body.status === "string" ? body.status.trim() : "";
    const hasNotes = typeof body.notes === "string";
    const notes = hasNotes
      ? (body.notes as string).replace(/[<>\u0000-\u001F\u007F]/g, "").trim().slice(0, 500)
      : null;

    if (!id || (status && !ALLOWED_STATUSES.has(status))) {
      return NextResponse.json(
        { ok: false, message: "Invalid inquiry ID or status." },
        { status: 400 }
      );
    }

    const result = await pool.query(
      `UPDATE public.order_inquiries
       SET status = COALESCE(NULLIF($1, ''), status),
           notes = CASE WHEN $2::boolean THEN $3 ELSE notes END
       WHERE id = $4
       RETURNING id, status, notes`,
      [status, hasNotes, notes, id]
    );

    if (result.rowCount === 0) {
      return NextResponse.json(
        { ok: false, message: "Order inquiry not found." },
        { status: 404 }
      );
    }

    return NextResponse.json({ ok: true, inquiry: result.rows[0] }, { status: 200 });
  } catch (error) {
    console.error("[api/admin/inquiries] Update failed:", error);
    return NextResponse.json(
      { ok: false, message: "Could not update order status." },
      { status: 500 }
    );
  }
}
