export type HeatLevel = "mild" | "medium" | "volcanic";

export type HeatFilter = "all" | HeatLevel;

export type WeightOption = "100g" | "250g" | "500g" | "1kg";

export type ProductCategory =
  | "Whole Dried Chili"
  | "Cold-Ground Powder"
  | "Artisanal Flakes";

export interface ProductVariant {
  /** Stable database ID (UUID/CUID ready for PostgreSQL) */
  id: string;
  /** Warehouse & Shiprocket SKU */
  sku: string;
  weightLabel: WeightOption;
  /** Net weight in grams for Shiprocket volumetric/dead-weight calculation */
  weightGrams: number;
  /** Selling price in INR (₹), inclusive of GST */
  priceInr: number;
  /** Optional MRP in INR (₹) for strikethrough comparison */
  mrpInr?: number;
  stockQuantity: number;
  isAvailable: boolean;
}

export interface Product {
  /** Stable database ID (UUID/CUID ready for PostgreSQL) */
  id: string;
  slug: string;
  name: string;
  subtitle: string;
  category: ProductCategory;
  heatLevel: HeatLevel;
  scovilleMin: number;
  scovilleMax: number;
  scovilleDisplay: string;
  originRegion: string;
  harvestYear: number;
  description: string;
  tastingNotes: string[];
  imageUrl: string;
  imageAlt: string;
  /** Indian GST Harmonized System of Nomenclature code */
  hsnCode: string;
  /** Applicable GST percentage (5% for packaged Indian spices) */
  gstRatePercent: number;
  variants: ProductVariant[];
  featured?: boolean;
}

export interface CartItem {
  productId: string;
  variantId: string;
  sku: string;
  productName: string;
  category: ProductCategory;
  weightLabel: WeightOption;
  weightGrams: number;
  unitPriceInr: number;
  quantity: number;
  imageUrl: string;
  hsnCode: string;
  gstRatePercent: number;
}

export interface ServiceabilityRequest {
  pincode: string;
  weightGrams?: number;
  cod?: boolean;
}

export interface ServiceabilityResponse {
  serviceable: boolean;
  pincode: string;
  city?: string;
  state?: string;
  estimatedDaysMin?: number;
  estimatedDaysMax?: number;
  codAvailable: boolean;
  upiEligible: boolean;
  freeShippingEligible: boolean;
  courierPartner?: string;
  message: string;
}

export interface HeatTierMeta {
  id: HeatLevel;
  label: string;
  shortLabel: string;
  shuRange: string;
  description: string;
  bars: 1 | 2 | 3;
  accentClass: string;
}
