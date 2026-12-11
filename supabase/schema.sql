-- =============================================================================
-- Y V R Chilli — Supabase PostgreSQL Schema, RLS Lockout & 2026 Harvest Seed
-- Run this entire script once in Supabase Dashboard -> SQL Editor -> New Query
-- =============================================================================

-- 1. Products Table
CREATE TABLE IF NOT EXISTS public.products (
  id TEXT PRIMARY KEY,
  slug TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  subtitle TEXT NOT NULL,
  category TEXT NOT NULL CHECK (category IN ('Whole Dried Chili', 'Cold-Ground Powder', 'Artisanal Flakes')),
  heat_level TEXT NOT NULL CHECK (heat_level IN ('mild', 'medium', 'volcanic')),
  scoville_min INTEGER NOT NULL,
  scoville_max INTEGER NOT NULL,
  scoville_display TEXT NOT NULL,
  origin_region TEXT NOT NULL,
  harvest_year INTEGER NOT NULL DEFAULT 2026,
  description TEXT NOT NULL,
  tasting_notes TEXT[] NOT NULL DEFAULT '{}',
  image_url TEXT NOT NULL,
  image_alt TEXT NOT NULL,
  hsn_code TEXT NOT NULL,
  gst_rate_percent INTEGER NOT NULL DEFAULT 5,
  featured BOOLEAN NOT NULL DEFAULT TRUE,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. Product Variants Table (Weight tiers, authoritative INR pricing, Shiprocket grams, SKUs)
CREATE TABLE IF NOT EXISTS public.product_variants (
  id TEXT PRIMARY KEY,
  product_id TEXT NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  sku TEXT UNIQUE NOT NULL,
  weight_label TEXT NOT NULL CHECK (weight_label IN ('100g', '250g', '500g', '1kg')),
  weight_grams INTEGER NOT NULL CHECK (weight_grams > 0),
  price_inr INTEGER NOT NULL CHECK (price_inr > 0),
  mrp_inr INTEGER CHECK (mrp_inr IS NULL OR mrp_inr > 0),
  stock_quantity INTEGER NOT NULL DEFAULT 0 CHECK (stock_quantity >= 0),
  is_available BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_product_variants_product_id
  ON public.product_variants(product_id);

-- 3. Newsletter Subscribers Table (with explicit DPDP/TCPA consent audit trail)
CREATE TABLE IF NOT EXISTS public.newsletter_subscribers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email TEXT UNIQUE NOT NULL,
  consent_given BOOLEAN NOT NULL DEFAULT FALSE,
  consent_at TIMESTAMPTZ,
  source TEXT NOT NULL DEFAULT 'footer_harvest_dispatch',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4. Order Inquiries Table (with server-verified totals & explicit WhatsApp/SMS consent)
CREATE TABLE IF NOT EXISTS public.order_inquiries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_name TEXT NOT NULL,
  phone TEXT NOT NULL,
  email TEXT,
  pincode TEXT NOT NULL,
  items JSONB NOT NULL,
  subtotal_inr INTEGER NOT NULL CHECK (subtotal_inr > 0),
  estimated_gst_inr INTEGER NOT NULL CHECK (estimated_gst_inr >= 0),
  total_weight_grams INTEGER NOT NULL DEFAULT 0 CHECK (total_weight_grams > 0),
  consent_given BOOLEAN NOT NULL DEFAULT FALSE,
  consent_at TIMESTAMPTZ,
  status TEXT NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'contacted', 'confirmed', 'shipped', 'cancelled')),
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- =============================================================================
-- SECURITY: Enable Row Level Security (RLS) & Lock Down Public PostgREST Access
-- Our Next.js backend connects server-side via Postgres DATABASE_URL.
-- Enabling RLS with zero anon/authenticated policies ensures NOBODY can read
-- customer phone numbers, emails, or mutate prices via Supabase's public API.
-- =============================================================================

ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.product_variants ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.newsletter_subscribers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.order_inquiries ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON public.products FROM anon, authenticated;
REVOKE ALL ON public.product_variants FROM anon, authenticated;
REVOKE ALL ON public.newsletter_subscribers FROM anon, authenticated;
REVOKE ALL ON public.order_inquiries FROM anon, authenticated;

-- =============================================================================
-- Seed 2026 Single-Origin Andhra Pradesh Harvest Catalog (Idempotent Upsert)
-- =============================================================================

INSERT INTO public.products (
  id, slug, name, subtitle, category, heat_level,
  scoville_min, scoville_max, scoville_display,
  origin_region, harvest_year, description, tasting_notes,
  image_url, image_alt, hsn_code, gst_rate_percent, featured, sort_order
) VALUES
(
  'prod_guntur_sannam_s4',
  'guntur-sannam-s4',
  'Guntur Sannam S4',
  'GI-Tagged Sun-Cured Whole Pods',
  'Whole Dried Chili',
  'medium',
  30000, 40000, '35,000 SHU',
  'Guntur District, AP',
  2026,
  'Thick-skinned, sun-cured heirloom pods from Guntur with balanced smoky heat and rich natural capsaicin oil.',
  ARRAY['Smoky Sun-Dried', 'Rich Oil', 'Warm Crisp Finish'],
  '/images/guntur-sannam.jpg',
  'Guntur Sannam S4 Whole Dried Chilies in matte black stoneware',
  '09042110', 5, TRUE, 1
),
(
  'prod_byadgi_velvet',
  'byadgi-velvet',
  'Byadgi Velvet',
  'High-Capsanthin Ruby Pods',
  'Whole Dried Chili',
  'mild',
  15000, 22000, '18,000 SHU',
  'Kurnool & Border Estates, AP',
  2026,
  'Deeply wrinkled crimson pods prized for intense natural capsanthin color and sweet, velvety earthy aroma.',
  ARRAY['Sweet Earthy', 'Deep Ruby Pigment', 'Gentle Warmth'],
  '/images/byadgi-velvet.jpg',
  'Byadgi Velvet wrinkled dried chilies with brass spoon of crimson flakes',
  '09042110', 5, TRUE, 2
),
(
  'prod_teja_volcanic_powder',
  'teja-volcanic-powder',
  'Teja Volcanic Powder',
  'Sub-38°C Cold-Milled Teja S17',
  'Cold-Ground Powder',
  'volcanic',
  75000, 95000, '85,000 SHU',
  'Prakasam & Guntur, AP',
  2026,
  'Slow stone-milled Teja S17 pods from Prakasam delivering sharp, immediate fire without burnt bitterness.',
  ARRAY['Volcanic Heat', 'Bright Citrus-Pepper', 'Zero Bitterness'],
  '/images/teja-volcanic.jpg',
  'Teja Volcanic Powder stone-ground in a dark granite mortar',
  '09042211', 5, TRUE, 3
)
ON CONFLICT (id) DO UPDATE SET
  name = EXCLUDED.name,
  subtitle = EXCLUDED.subtitle,
  description = EXCLUDED.description,
  tasting_notes = EXCLUDED.tasting_notes,
  scoville_display = EXCLUDED.scoville_display,
  updated_at = NOW();

INSERT INTO public.product_variants (
  id, product_id, sku, weight_label, weight_grams, price_inr, mrp_inr, stock_quantity, is_available
) VALUES
  ('var_s4_100g', 'prod_guntur_sannam_s4', 'YVR-S4-WHL-100', '100g', 100, 249, 299, 120, TRUE),
  ('var_s4_250g', 'prod_guntur_sannam_s4', 'YVR-S4-WHL-250', '250g', 250, 579, 679, 85, TRUE),
  ('var_s4_500g', 'prod_guntur_sannam_s4', 'YVR-S4-WHL-500', '500g', 500, 1099, 1299, 60, TRUE),
  ('var_s4_1kg',  'prod_guntur_sannam_s4', 'YVR-S4-WHL-1000', '1kg', 1000, 1999, 2399, 40, TRUE),
  ('var_byadgi_100g', 'prod_byadgi_velvet', 'YVR-BYD-WHL-100', '100g', 100, 279, 329, 95, TRUE),
  ('var_byadgi_250g', 'prod_byadgi_velvet', 'YVR-BYD-WHL-250', '250g', 250, 649, 749, 72, TRUE),
  ('var_byadgi_500g', 'prod_byadgi_velvet', 'YVR-BYD-WHL-500', '500g', 500, 1249, 1449, 54, TRUE),
  ('var_byadgi_1kg',  'prod_byadgi_velvet', 'YVR-BYD-WHL-1000', '1kg', 1000, 2299, 2699, 30, TRUE),
  ('var_teja_100g', 'prod_teja_volcanic_powder', 'YVR-TEJ-PWD-100', '100g', 100, 299, 349, 140, TRUE),
  ('var_teja_250g', 'prod_teja_volcanic_powder', 'YVR-TEJ-PWD-250', '250g', 250, 699, 799, 90, TRUE),
  ('var_teja_500g', 'prod_teja_volcanic_powder', 'YVR-TEJ-PWD-500', '500g', 500, 1349, 1549, 64, TRUE),
  ('var_teja_1kg',  'prod_teja_volcanic_powder', 'YVR-TEJ-PWD-1000', '1kg', 1000, 2499, 2899, 35, TRUE)
ON CONFLICT (id) DO UPDATE SET
  price_inr = EXCLUDED.price_inr,
  mrp_inr = EXCLUDED.mrp_inr,
  stock_quantity = EXCLUDED.stock_quantity,
  is_available = EXCLUDED.is_available,
  updated_at = NOW();
