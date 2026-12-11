import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { getAdminSession, isSameOriginRequest } from "@/lib/adminAuth";
import { getDbPool } from "@/lib/db";
import { checkRateLimit } from "@/lib/rateLimit";

const WEIGHT_GRAMS: Record<string, number> = {
  "100g": 100,
  "250g": 250,
  "500g": 500,
  "1kg": 1000,
};

async function authorizeAdmin(request: NextRequest) {
  if (!isSameOriginRequest(request)) {
    return NextResponse.json({ ok: false, message: "Invalid origin." }, { status: 403 });
  }
  const rate = checkRateLimit(request, "admin-variants", 60, 60 * 1000);
  if (!rate.allowed) {
    return NextResponse.json({ ok: false, message: "Rate limit exceeded." }, { status: 429 });
  }
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ ok: false, message: "Unauthorized." }, { status: 401 });
  }
  return null;
}

/**
 * POST /api/admin/variants
 * Adds a new weight variant to an existing product.
 */
export async function POST(request: NextRequest) {
  const denied = await authorizeAdmin(request);
  if (denied) return denied;

  const pool = getDbPool();
  if (!pool) {
    return NextResponse.json({ ok: false, message: "Database is not connected." }, { status: 503 });
  }

  try {
    const body = (await request.json()) as {
      productId?: unknown;
      weightLabel?: unknown;
      sku?: unknown;
      priceInr?: unknown;
      mrpInr?: unknown;
      stockQuantity?: unknown;
    };

    const productId = typeof body.productId === "string" ? body.productId.trim() : "";
    const weightLabel = typeof body.weightLabel === "string" ? body.weightLabel.trim() : "";
    const weightGrams = WEIGHT_GRAMS[weightLabel];
    const priceInr = Number(body.priceInr);
    const mrpInr = body.mrpInr ? Number(body.mrpInr) : null;
    const stockQuantity = Number(body.stockQuantity ?? 0);
    const suffix = Date.now().toString(36).slice(-4).toUpperCase();
    const sku =
      typeof body.sku === "string" && body.sku.trim()
        ? body.sku.trim().toUpperCase().slice(0, 40)
        : `YVR-${weightLabel.toUpperCase()}-${suffix}`;

    if (!productId || !weightGrams) {
      return NextResponse.json(
        { ok: false, message: "Valid productId and weight (100g, 250g, 500g, 1kg) required." },
        { status: 400 }
      );
    }
    if (!Number.isInteger(priceInr) || priceInr < 1 || priceInr > 100000) {
      return NextResponse.json(
        { ok: false, message: "Price must be a whole number between ₹1 and ₹1,00,000." },
        { status: 400 }
      );
    }
    if (!Number.isInteger(stockQuantity) || stockQuantity < 0 || stockQuantity > 100000) {
      return NextResponse.json(
        { ok: false, message: "Stock must be between 0 and 100,000." },
        { status: 400 }
      );
    }

    const variantId = `var_${productId.replace(/^prod_/, "").slice(0, 18)}_${weightLabel}_${suffix.toLowerCase()}`;

    const result = await pool.query(
      `INSERT INTO public.product_variants
        (id, product_id, sku, weight_label, weight_grams, price_inr, mrp_inr, stock_quantity, is_available)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, TRUE)
       RETURNING id, product_id, sku, weight_label, weight_grams, price_inr, mrp_inr, stock_quantity, is_available`,
      [
        variantId,
        productId,
        sku,
        weightLabel,
        weightGrams,
        priceInr,
        mrpInr && Number.isInteger(mrpInr) && mrpInr > 0 ? mrpInr : null,
        stockQuantity,
      ]
    );

    revalidatePath("/");
    return NextResponse.json({ ok: true, variant: result.rows[0] }, { status: 201 });
  } catch (error) {
    console.error("[api/admin/variants] Create failed:", error);
    return NextResponse.json(
      { ok: false, message: "Could not add variant (SKU may already exist)." },
      { status: 500 }
    );
  }
}

/**
 * PATCH /api/admin/variants
 * Updates SKU, price, MRP, stock, and availability for a weight variant.
 */
export async function PATCH(request: NextRequest) {
  const denied = await authorizeAdmin(request);
  if (denied) return denied;

  const pool = getDbPool();
  if (!pool) {
    return NextResponse.json({ ok: false, message: "Database is not connected." }, { status: 503 });
  }

  try {
    const body = (await request.json()) as {
      variantId?: unknown;
      sku?: unknown;
      priceInr?: unknown;
      mrpInr?: unknown;
      stockQuantity?: unknown;
      isAvailable?: unknown;
    };

    const variantId = typeof body.variantId === "string" ? body.variantId.trim() : "";
    const sku = typeof body.sku === "string" ? body.sku.trim().toUpperCase().slice(0, 40) : "";
    const priceInr = Number(body.priceInr);
    const mrpInr = body.mrpInr ? Number(body.mrpInr) : null;
    const stockQuantity = Number(body.stockQuantity);
    const isAvailable = Boolean(body.isAvailable);

    if (!variantId || !sku) {
      return NextResponse.json({ ok: false, message: "Missing variantId or SKU." }, { status: 400 });
    }
    if (!Number.isInteger(priceInr) || priceInr < 1 || priceInr > 100000) {
      return NextResponse.json(
        { ok: false, message: "Price must be a whole number between ₹1 and ₹1,00,000." },
        { status: 400 }
      );
    }
    if (!Number.isInteger(stockQuantity) || stockQuantity < 0 || stockQuantity > 100000) {
      return NextResponse.json(
        { ok: false, message: "Stock must be a whole number between 0 and 100,000." },
        { status: 400 }
      );
    }

    const result = await pool.query(
      `UPDATE public.product_variants
       SET sku = $1,
           price_inr = $2,
           mrp_inr = $3,
           stock_quantity = $4,
           is_available = $5,
           updated_at = NOW()
       WHERE id = $6
       RETURNING id, sku, price_inr, mrp_inr, stock_quantity, is_available`,
      [
        sku,
        priceInr,
        mrpInr && Number.isInteger(mrpInr) && mrpInr > 0 ? mrpInr : null,
        stockQuantity,
        isAvailable,
        variantId,
      ]
    );

    if (result.rowCount === 0) {
      return NextResponse.json({ ok: false, message: "Variant not found." }, { status: 404 });
    }

    revalidatePath("/");
    return NextResponse.json({ ok: true, variant: result.rows[0] }, { status: 200 });
  } catch (error) {
    console.error("[api/admin/variants] Update failed:", error);
    return NextResponse.json({ ok: false, message: "Could not update variant." }, { status: 500 });
  }
}

/**
 * DELETE /api/admin/variants?id=var_...
 */
export async function DELETE(request: NextRequest) {
  const denied = await authorizeAdmin(request);
  if (denied) return denied;

  const pool = getDbPool();
  if (!pool) {
    return NextResponse.json({ ok: false, message: "Database is not connected." }, { status: 503 });
  }

  const id = request.nextUrl.searchParams.get("id")?.trim() ?? "";
  if (!id) {
    return NextResponse.json({ ok: false, message: "Missing variant id." }, { status: 400 });
  }

  try {
    const result = await pool.query("DELETE FROM public.product_variants WHERE id = $1", [id]);
    if (result.rowCount === 0) {
      return NextResponse.json({ ok: false, message: "Variant not found." }, { status: 404 });
    }

    revalidatePath("/");
    return NextResponse.json({ ok: true }, { status: 200 });
  } catch (error) {
    console.error("[api/admin/variants] Delete failed:", error);
    return NextResponse.json({ ok: false, message: "Could not delete variant." }, { status: 500 });
  }
}
