import { LandingPageClient } from "@/components/LandingPageClient";
import { getCatalogProducts } from "@/lib/catalog";

// Revalidate catalog every 60s so edits in Supabase reflect quickly
export const revalidate = 60;

export default async function HomePage() {
  const { products } = await getCatalogProducts();
  return <LandingPageClient products={products} />;
}
