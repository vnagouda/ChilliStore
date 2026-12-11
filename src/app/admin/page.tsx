import type { Metadata } from "next";
import { getAdminSession, isAdminConfigured } from "@/lib/adminAuth";
import { getDbPool } from "@/lib/db";
import { AdminLoginForm } from "@/components/admin/AdminLoginForm";
import {
  AdminDashboard,
  type AdminInquiryRow,
  type AdminProductRow,
  type AdminSubscriberRow,
  type AdminVariantRow,
} from "@/components/admin/AdminDashboard";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Admin Operations — Y V R Chilli",
  robots: {
    index: false,
    follow: false,
  },
};

export default async function AdminPage() {
  const session = await getAdminSession();

  if (!session) {
    return <AdminLoginForm isConfigured={isAdminConfigured()} />;
  }

  const pool = getDbPool();
  if (!pool) {
    return (
      <main className="min-h-screen bg-surface text-on-surface flex items-center justify-center p-6">
        <div className="max-w-md w-full rounded-xl bg-surface-container border border-outline-variant p-6 flex flex-col gap-3 text-center">
          <h1 className="font-headline text-headline-sm">Database Not Connected</h1>
          <p className="font-body text-body-sm text-on-surface-variant">
            Add your Supabase PostgreSQL password to <code>.env.local</code> and
            restart the server.
          </p>
        </div>
      </main>
    );
  }

  const [inquiriesRes, productsRes, variantsRes, subscribersRes] =
    await Promise.all([
      pool.query<AdminInquiryRow>(
        `SELECT id, customer_name, phone, email, pincode, items,
                subtotal_inr, estimated_gst_inr, total_weight_grams,
                consent_given, status, notes, created_at::text
         FROM public.order_inquiries
         ORDER BY created_at DESC
         LIMIT 100`
      ),
      pool.query<Omit<AdminProductRow, "variants">>(
        `SELECT id, slug, name, subtitle, category, heat_level,
                scoville_display, origin_region, harvest_year,
                description, tasting_notes, image_url,
                hsn_code, gst_rate_percent
         FROM public.products
         ORDER BY sort_order ASC, created_at ASC`
      ),
      pool.query<AdminVariantRow>(
        `SELECT id, product_id, sku, weight_label, weight_grams,
                price_inr, mrp_inr, stock_quantity, is_available
         FROM public.product_variants
         ORDER BY weight_grams ASC`
      ),
      pool.query<AdminSubscriberRow>(
        `SELECT id, email, consent_given, created_at::text
         FROM public.newsletter_subscribers
         ORDER BY created_at DESC
         LIMIT 500`
      ),
    ]);

  const variantsByProduct = new Map<string, AdminVariantRow[]>();
  for (const v of variantsRes.rows) {
    const list = variantsByProduct.get(v.product_id) ?? [];
    list.push(v);
    variantsByProduct.set(v.product_id, list);
  }

  const products: AdminProductRow[] = productsRes.rows.map((p) => ({
    ...p,
    tasting_notes: p.tasting_notes ?? [],
    variants: variantsByProduct.get(p.id) ?? [],
  }));

  return (
    <AdminDashboard
      adminUsername={session.username}
      initialInquiries={inquiriesRes.rows}
      initialProducts={products}
      initialSubscribers={subscribersRes.rows}
    />
  );
}
