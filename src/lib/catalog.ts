import { getDbPool } from "@/lib/db";
import { PRODUCTS } from "@/data/products";
import type {
  HeatLevel,
  Product,
  ProductCategory,
  ProductVariant,
  WeightOption,
} from "@/types/commerce";

interface ProductRow {
  id: string;
  slug: string;
  name: string;
  subtitle: string;
  category: ProductCategory;
  heat_level: HeatLevel;
  scoville_min: number;
  scoville_max: number;
  scoville_display: string;
  origin_region: string;
  harvest_year: number;
  description: string;
  tasting_notes: string[] | null;
  image_url: string;
  image_alt: string;
  hsn_code: string;
  gst_rate_percent: number;
  featured: boolean;
}

interface VariantRow {
  id: string;
  product_id: string;
  sku: string;
  weight_label: WeightOption;
  weight_grams: number;
  price_inr: number;
  mrp_inr: number | null;
  stock_quantity: number;
  is_available: boolean;
}

/**
 * Fetches live products & variants from Supabase PostgreSQL.
 * Falls back cleanly to local mock catalog if DATABASE_URL is missing
 * or if the schema has not been seeded yet.
 */
export async function getCatalogProducts(): Promise<{
  products: Product[];
  source: "supabase" | "fallback";
}> {
  const pool = getDbPool();
  if (!pool) {
    return { products: PRODUCTS, source: "fallback" };
  }

  try {
    const [productsRes, variantsRes] = await Promise.all([
      pool.query<ProductRow>(
        `SELECT id, slug, name, subtitle, category, heat_level,
                scoville_min, scoville_max, scoville_display,
                origin_region, harvest_year, description, tasting_notes,
                image_url, image_alt, hsn_code, gst_rate_percent, featured
         FROM public.products
         ORDER BY sort_order ASC, created_at ASC`
      ),
      pool.query<VariantRow>(
        `SELECT id, product_id, sku, weight_label, weight_grams,
                price_inr, mrp_inr, stock_quantity, is_available
         FROM public.product_variants
         WHERE is_available = TRUE
         ORDER BY weight_grams ASC`
      ),
    ]);

    if (productsRes.rows.length === 0) {
      return { products: PRODUCTS, source: "fallback" };
    }

    const variantsByProduct = new Map<string, ProductVariant[]>();
    for (const row of variantsRes.rows) {
      const list = variantsByProduct.get(row.product_id) ?? [];
      list.push({
        id: row.id,
        sku: row.sku,
        weightLabel: row.weight_label,
        weightGrams: row.weight_grams,
        priceInr: row.price_inr,
        mrpInr: row.mrp_inr ?? undefined,
        stockQuantity: row.stock_quantity,
        isAvailable: row.is_available,
      });
      variantsByProduct.set(row.product_id, list);
    }

    const products: Product[] = productsRes.rows
      .map((row) => ({
        id: row.id,
        slug: row.slug,
        name: row.name,
        subtitle: row.subtitle,
        category: row.category,
        heatLevel: row.heat_level,
        scovilleMin: row.scoville_min,
        scovilleMax: row.scoville_max,
        scovilleDisplay: row.scoville_display,
        originRegion: row.origin_region,
        harvestYear: row.harvest_year,
        description: row.description,
        tastingNotes: row.tasting_notes ?? [],
        imageUrl: row.image_url,
        imageAlt: row.image_alt,
        hsnCode: row.hsn_code,
        gstRatePercent: row.gst_rate_percent,
        featured: row.featured,
        variants: variantsByProduct.get(row.id) ?? [],
      }))
      .filter((product) => product.variants.length > 0);

    if (products.length === 0) {
      return { products: PRODUCTS, source: "fallback" };
    }

    return { products, source: "supabase" };
  } catch (error) {
    console.warn("[catalog] Supabase query failed, falling back to mock data:", error);
    return { products: PRODUCTS, source: "fallback" };
  }
}
