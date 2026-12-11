import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { getAdminSession, isSameOriginRequest } from "@/lib/adminAuth";
import { getDbPool } from "@/lib/db";
import { checkRateLimit } from "@/lib/rateLimit";

const VALID_CATEGORIES = new Set([
  "Whole Dried Chili",
  "Cold-Ground Powder",
  "Artisanal Flakes",
]);
const VALID_HEAT_LEVELS = new Set(["mild", "medium", "volcanic"]);
const VALID_WEIGHTS: Record<string, number> = {
  "100g": 100,
  "250g": 250,
  "500g": 500,
  "1kg": 1000,
};

function cleanStr(val: unknown, maxLen: number): string {
  if (typeof val !== "string") return "";
  return val.replace(/[<>\u0000-\u001F\u007F]/g, "").trim().slice(0, maxLen);
}

function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 64);
}

async function authorizeAdmin(request: NextRequest) {
  if (!isSameOriginRequest(request)) {
    return NextResponse.json({ ok: false, message: "Invalid origin." }, { status: 403 });
  }
  const rate = checkRateLimit(request, "admin-products", 60, 60 * 1000);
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
 * POST /api/admin/products
 * Creates a new product + its initial weight variants atomically in Supabase PostgreSQL.
 */
export async function POST(request: NextRequest) {
  const denied = await authorizeAdmin(request);
  if (denied) return denied;

  const pool = getDbPool();
  if (!pool) {
    return NextResponse.json({ ok: false, message: "Database not connected." }, { status: 503 });
  }

  try {
    const body = (await request.json()) as {
      name?: unknown;
      subtitle?: unknown;
      category?: unknown;
      heatLevel?: unknown;
      scovilleMin?: unknown;
      scovilleMax?: unknown;
      scovilleDisplay?: unknown;
      originRegion?: unknown;
      harvestYear?: unknown;
      description?: unknown;
      tastingNotes?: unknown;
      imageUrl?: unknown;
      hsnCode?: unknown;
      gstRatePercent?: unknown;
      variants?: Array<{
        weightLabel?: unknown;
        sku?: unknown;
        priceInr?: unknown;
        mrpInr?: unknown;
        stockQuantity?: unknown;
      }>;
    };

    const name = cleanStr(body.name, 90);
    const subtitle = cleanStr(body.subtitle, 120) || "Single-Origin Andhra Pradesh Harvest";
    const category = cleanStr(body.category, 40);
    const heatLevel = cleanStr(body.heatLevel, 20);
    const scovilleMin = Number(body.scovilleMin) || 20000;
    const scovilleMax = Number(body.scovilleMax) || 40000;
    const scovilleDisplay =
      cleanStr(body.scovilleDisplay, 32) || `${scovilleMin.toLocaleString("en-IN")} SHU`;
    const originRegion = cleanStr(body.originRegion, 80) || "Guntur District, AP";
    const harvestYear = Number(body.harvestYear) || 2026;
    const description = cleanStr(body.description, 500);
    const tastingNotes = Array.isArray(body.tastingNotes)
      ? body.tastingNotes.map((t) => cleanStr(t, 40)).filter(Boolean).slice(0, 6)
      : typeof body.tastingNotes === "string"
        ? body.tastingNotes
            .split(",")
            .map((t) => cleanStr(t, 40))
            .filter(Boolean)
            .slice(0, 6)
        : [];
    const imageUrl = cleanStr(body.imageUrl, 300) || "/images/guntur-sannam.jpg";
    const hsnCode = cleanStr(body.hsnCode, 16) || "09042110";
    const gstRatePercent = Math.min(28, Math.max(0, Number(body.gstRatePercent) || 5));

    if (name.length < 2) {
      return NextResponse.json({ ok: false, message: "Product name is required." }, { status: 400 });
    }
    if (!VALID_CATEGORIES.has(category)) {
      return NextResponse.json({ ok: false, message: "Invalid product category." }, { status: 400 });
    }
    if (!VALID_HEAT_LEVELS.has(heatLevel)) {
      return NextResponse.json({ ok: false, message: "Invalid heat level." }, { status: 400 });
    }
    if (description.length < 10) {
      return NextResponse.json(
        { ok: false, message: "Please add a short product description (min 10 chars)." },
        { status: 400 }
      );
    }
    if (!imageUrl.startsWith("/") && !imageUrl.startsWith("https://")) {
      return NextResponse.json(
        { ok: false, message: "Image URL must start with / or https://." },
        { status: 400 }
      );
    }

    const rawVariants = Array.isArray(body.variants) ? body.variants : [];
    if (rawVariants.length === 0) {
      return NextResponse.json(
        { ok: false, message: "Add at least one weight variant (e.g. 100g)." },
        { status: 400 }
      );
    }

    const baseSlug = slugify(name) || `harvest-${Date.now()}`;
    const uniqueSuffix = Date.now().toString(36).slice(-4);
    const productId = `prod_${baseSlug.replace(/-/g, "_")}_${uniqueSuffix}`;
    const slug = `${baseSlug}-${uniqueSuffix}`;

    const parsedVariants = [];
    for (const rv of rawVariants) {
      const weightLabel = cleanStr(rv.weightLabel, 10);
      const weightGrams = VALID_WEIGHTS[weightLabel];
      const priceInr = Number(rv.priceInr);
      const mrpInr = rv.mrpInr ? Number(rv.mrpInr) : null;
      const stockQuantity = Number(rv.stockQuantity ?? 0);
      const sku =
        cleanStr(rv.sku, 40).toUpperCase() ||
        `YVR-${baseSlug.slice(0, 5).toUpperCase()}-${weightGrams}-${uniqueSuffix.toUpperCase()}`;

      if (!weightGrams) {
        return NextResponse.json(
          { ok: false, message: `Invalid weight "${weightLabel}". Use 100g, 250g, 500g, or 1kg.` },
          { status: 400 }
        );
      }
      if (!Number.isInteger(priceInr) || priceInr < 1 || priceInr > 100000) {
        return NextResponse.json(
          { ok: false, message: `Invalid price for ${weightLabel}.` },
          { status: 400 }
        );
      }
      if (!Number.isInteger(stockQuantity) || stockQuantity < 0 || stockQuantity > 100000) {
        return NextResponse.json(
          { ok: false, message: `Invalid stock quantity for ${weightLabel}.` },
          { status: 400 }
        );
      }

      parsedVariants.push({
        id: `var_${baseSlug.replace(/-/g, "_").slice(0, 18)}_${weightLabel}_${uniqueSuffix}`,
        sku,
        weightLabel,
        weightGrams,
        priceInr,
        mrpInr: mrpInr && Number.isInteger(mrpInr) && mrpInr > 0 ? mrpInr : null,
        stockQuantity,
      });
    }

    const client = await pool.connect();
    try {
      await client.query("BEGIN");

      const sortRes = await client.query<{ max_sort: number }>(
        "SELECT COALESCE(MAX(sort_order), 0)::int AS max_sort FROM public.products"
      );
      const nextSort = (sortRes.rows[0]?.max_sort ?? 0) + 1;

      await client.query(
        `INSERT INTO public.products (
          id, slug, name, subtitle, category, heat_level,
          scoville_min, scoville_max, scoville_display,
          origin_region, harvest_year, description, tasting_notes,
          image_url, image_alt, hsn_code, gst_rate_percent, featured, sort_order
        ) VALUES (
          $1, $2, $3, $4, $5, $6,
          $7, $8, $9,
          $10, $11, $12, $13,
          $14, $15, $16, $17, TRUE, $18
        )`,
        [
          productId,
          slug,
          name,
          subtitle,
          category,
          heatLevel,
          scovilleMin,
          scovilleMax,
          scovilleDisplay,
          originRegion,
          harvestYear,
          description,
          tastingNotes,
          imageUrl,
          `${name} — ${subtitle}`,
          hsnCode,
          gstRatePercent,
          nextSort,
        ]
      );

      for (const v of parsedVariants) {
        await client.query(
          `INSERT INTO public.product_variants (
            id, product_id, sku, weight_label, weight_grams,
            price_inr, mrp_inr, stock_quantity, is_available
          ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, TRUE)`,
          [
            v.id,
            productId,
            v.sku,
            v.weightLabel,
            v.weightGrams,
            v.priceInr,
            v.mrpInr,
            v.stockQuantity,
          ]
        );
      }

      await client.query("COMMIT");
    } catch (err) {
      await client.query("ROLLBACK");
      throw err;
    } finally {
      client.release();
    }

    revalidatePath("/");
    return NextResponse.json({ ok: true, productId }, { status: 201 });
  } catch (error) {
    console.error("[api/admin/products] Create failed:", error);
    return NextResponse.json(
      { ok: false, message: "Could not create product (check for duplicate SKU)." },
      { status: 500 }
    );
  }
}

/**
 * PATCH /api/admin/products
 * Updates all editable fields of an existing product.
 */
export async function PATCH(request: NextRequest) {
  const denied = await authorizeAdmin(request);
  if (denied) return denied;

  const pool = getDbPool();
  if (!pool) {
    return NextResponse.json({ ok: false, message: "Database not connected." }, { status: 503 });
  }

  try {
    const body = (await request.json()) as {
      id?: unknown;
      name?: unknown;
      subtitle?: unknown;
      category?: unknown;
      heatLevel?: unknown;
      scovilleDisplay?: unknown;
      originRegion?: unknown;
      description?: unknown;
      tastingNotes?: unknown;
      imageUrl?: unknown;
      hsnCode?: unknown;
      gstRatePercent?: unknown;
    };

    const id = cleanStr(body.id, 80);
    const name = cleanStr(body.name, 90);
    const subtitle = cleanStr(body.subtitle, 120);
    const category = cleanStr(body.category, 40);
    const heatLevel = cleanStr(body.heatLevel, 20);
    const scovilleDisplay = cleanStr(body.scovilleDisplay, 32);
    const originRegion = cleanStr(body.originRegion, 80);
    const description = cleanStr(body.description, 500);
    const imageUrl = cleanStr(body.imageUrl, 300);
    const hsnCode = cleanStr(body.hsnCode, 16);
    const gstRatePercent = Math.min(28, Math.max(0, Number(body.gstRatePercent) || 5));
    const tastingNotes = Array.isArray(body.tastingNotes)
      ? body.tastingNotes.map((t) => cleanStr(t, 40)).filter(Boolean).slice(0, 6)
      : typeof body.tastingNotes === "string"
        ? body.tastingNotes
            .split(",")
            .map((t) => cleanStr(t, 40))
            .filter(Boolean)
            .slice(0, 6)
        : [];

    if (!id || name.length < 2) {
      return NextResponse.json({ ok: false, message: "Valid product ID and name required." }, { status: 400 });
    }
    if (!VALID_CATEGORIES.has(category) || !VALID_HEAT_LEVELS.has(heatLevel)) {
      return NextResponse.json({ ok: false, message: "Invalid category or heat level." }, { status: 400 });
    }
    if (!imageUrl.startsWith("/") && !imageUrl.startsWith("https://")) {
      return NextResponse.json({ ok: false, message: "Image URL must start with / or https://." }, { status: 400 });
    }

    const result = await pool.query(
      `UPDATE public.products
       SET name = $1,
           subtitle = $2,
           category = $3,
           heat_level = $4,
           scoville_display = $5,
           origin_region = $6,
           description = $7,
           tasting_notes = $8,
           image_url = $9,
           image_alt = $10,
           hsn_code = $11,
           gst_rate_percent = $12,
           updated_at = NOW()
       WHERE id = $13
       RETURNING id`,
      [
        name,
        subtitle,
        category,
        heatLevel,
        scovilleDisplay,
        originRegion,
        description,
        tastingNotes,
        imageUrl,
        `${name} — ${subtitle}`,
        hsnCode,
        gstRatePercent,
        id,
      ]
    );

    if (result.rowCount === 0) {
      return NextResponse.json({ ok: false, message: "Product not found." }, { status: 404 });
    }

    revalidatePath("/");
    return NextResponse.json({ ok: true }, { status: 200 });
  } catch (error) {
    console.error("[api/admin/products] Update failed:", error);
    return NextResponse.json({ ok: false, message: "Could not update product." }, { status: 500 });
  }
}

/**
 * DELETE /api/admin/products?id=prod_...
 * Deletes a product and cascades to its weight variants.
 */
export async function DELETE(request: NextRequest) {
  const denied = await authorizeAdmin(request);
  if (denied) return denied;

  const pool = getDbPool();
  if (!pool) {
    return NextResponse.json({ ok: false, message: "Database not connected." }, { status: 503 });
  }

  const id = cleanStr(request.nextUrl.searchParams.get("id"), 80);
  if (!id) {
    return NextResponse.json({ ok: false, message: "Missing product id." }, { status: 400 });
  }

  try {
    const result = await pool.query("DELETE FROM public.products WHERE id = $1", [id]);
    if (result.rowCount === 0) {
      return NextResponse.json({ ok: false, message: "Product not found." }, { status: 404 });
    }

    revalidatePath("/");
    return NextResponse.json({ ok: true }, { status: 200 });
  } catch (error) {
    console.error("[api/admin/products] Delete failed:", error);
    return NextResponse.json({ ok: false, message: "Could not delete product." }, { status: 500 });
  }
}
