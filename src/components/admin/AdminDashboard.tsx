"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  Check,
  Download,
  ExternalLink,
  LogOut,
  Mail,
  MessageCircle,
  Package,
  Pencil,
  Plus,
  Search,
  ShoppingBag,
  Trash2,
  X,
} from "lucide-react";

export interface AdminInquiryItem {
  productName: string;
  weightLabel: string;
  sku: string;
  quantity: number;
  unitPriceInr: number;
}

export interface AdminInquiryRow {
  id: string;
  customer_name: string;
  phone: string;
  email: string | null;
  pincode: string;
  items: AdminInquiryItem[];
  subtotal_inr: number;
  estimated_gst_inr: number;
  total_weight_grams: number;
  consent_given: boolean;
  status: "new" | "contacted" | "confirmed" | "shipped" | "cancelled";
  notes: string | null;
  created_at: string;
}

export interface AdminVariantRow {
  id: string;
  product_id: string;
  sku: string;
  weight_label: "100g" | "250g" | "500g" | "1kg";
  weight_grams: number;
  price_inr: number;
  mrp_inr: number | null;
  stock_quantity: number;
  is_available: boolean;
}

export interface AdminProductRow {
  id: string;
  slug: string;
  name: string;
  subtitle: string;
  category: "Whole Dried Chili" | "Cold-Ground Powder" | "Artisanal Flakes";
  heat_level: "mild" | "medium" | "volcanic";
  scoville_display: string;
  origin_region: string;
  harvest_year: number;
  description: string;
  tasting_notes: string[];
  image_url: string;
  hsn_code: string;
  gst_rate_percent: number;
  variants: AdminVariantRow[];
}

export interface AdminSubscriberRow {
  id: string;
  email: string;
  consent_given: boolean;
  created_at: string;
}

interface AdminDashboardProps {
  adminUsername: string;
  initialInquiries: AdminInquiryRow[];
  initialProducts: AdminProductRow[];
  initialSubscribers: AdminSubscriberRow[];
}

type TabKey = "inventory" | "orders" | "subscribers";

const STATUS_OPTIONS: AdminInquiryRow["status"][] = [
  "new",
  "contacted",
  "confirmed",
  "shipped",
  "cancelled",
];

const WEIGHT_OPTIONS: AdminVariantRow["weight_label"][] = [
  "100g",
  "250g",
  "500g",
  "1kg",
];

const PRESET_IMAGES = [
  { label: "Guntur Sannam Studio", value: "/images/guntur-sannam.jpg" },
  { label: "Byadgi Velvet Studio", value: "/images/byadgi-velvet.jpg" },
  { label: "Teja Volcanic Studio", value: "/images/teja-volcanic.jpg" },
  { label: "Basalt Harvest Hero", value: "/images/hero-poster.jpg" },
];

export function AdminDashboard({
  adminUsername,
  initialInquiries,
  initialProducts,
  initialSubscribers,
}: AdminDashboardProps) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<TabKey>("inventory");
  const [inquiries, setInquiries] = useState(initialInquiries);
  const [products, setProducts] = useState(initialProducts);

  // Filters & search
  const [inventorySearch, setInventorySearch] = useState("");
  const [orderSearch, setOrderSearch] = useState("");
  const [orderStatusFilter, setOrderStatusFilter] = useState<string>("all");

  // UI states
  const [savingId, setSavingId] = useState<string | null>(null);
  const [savedId, setSavedId] = useState<string | null>(null);
  const [toast, setToast] = useState<{ text: string; error?: boolean } | null>(null);

  // Product editing state
  const [editingProductId, setEditingProductId] = useState<string | null>(null);
  const [addingVariantForProductId, setAddingVariantForProductId] = useState<
    string | null
  >(null);
  const [newVariantDraft, setNewVariantDraft] = useState<{
    weightLabel: AdminVariantRow["weight_label"];
    sku: string;
    priceInr: string;
    mrpInr: string;
    stockQuantity: string;
  }>({
    weightLabel: "250g",
    sku: "",
    priceInr: "599",
    mrpInr: "699",
    stockQuantity: "50",
  });

  // Add New Product Modal
  const [showAddProductModal, setShowAddProductModal] = useState(false);
  const [creatingProduct, setCreatingProduct] = useState(false);
  const [newProduct, setNewProduct] = useState({
    name: "",
    subtitle: "Single-Origin Andhra Pradesh Harvest",
    category: "Cold-Ground Powder" as AdminProductRow["category"],
    heatLevel: "medium" as AdminProductRow["heat_level"],
    scovilleDisplay: "40,000 SHU",
    originRegion: "Guntur District, AP",
    description: "",
    tastingNotes: "Smoky Sun-Dried, Rich Oil",
    imageUrl: "/images/guntur-sannam.jpg",
    hsnCode: "09042211",
    gstRatePercent: 5,
    price100g: "269",
    stock100g: "100",
    price250g: "619",
    stock250g: "75",
    price500g: "1199",
    stock500g: "50",
    price1kg: "2199",
    stock1kg: "30",
  });

  const showToast = (text: string, error = false) => {
    setToast({ text, error });
    window.setTimeout(() => setToast(null), 3500);
  };

  const metrics = useMemo(() => {
    const allVariants = products.flatMap((p) => p.variants);
    const lowStockCount = allVariants.filter((v) => v.stock_quantity <= 20).length;
    const activeOrders = inquiries.filter((i) => i.status !== "cancelled");
    const pendingOrders = inquiries.filter((i) => i.status === "new").length;
    const pipelineInr = activeOrders.reduce((sum, i) => sum + i.subtotal_inr, 0);
    return {
      totalProducts: products.length,
      totalSkus: allVariants.length,
      lowStockCount,
      pendingOrders,
      pipelineInr,
      subscribers: initialSubscribers.length,
    };
  }, [products, inquiries, initialSubscribers.length]);

  const filteredProducts = useMemo(() => {
    const q = inventorySearch.trim().toLowerCase();
    if (!q) return products;
    return products.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.origin_region.toLowerCase().includes(q) ||
        p.variants.some((v) => v.sku.toLowerCase().includes(q))
    );
  }, [products, inventorySearch]);

  const filteredInquiries = useMemo(() => {
    const q = orderSearch.trim().toLowerCase();
    return inquiries.filter((i) => {
      const matchesStatus =
        orderStatusFilter === "all" || i.status === orderStatusFilter;
      const matchesQuery =
        !q ||
        i.customer_name.toLowerCase().includes(q) ||
        i.phone.includes(q) ||
        i.pincode.includes(q);
      return matchesStatus && matchesQuery;
    });
  }, [inquiries, orderSearch, orderStatusFilter]);

  const handleSignOut = async () => {
    await fetch("/api/admin/logout", { method: "POST" });
    router.refresh();
  };

  // --- Product CRUD ---
  const handleCreateProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (creatingProduct) return;
    setCreatingProduct(true);

    const variantsToCreate = [
      { weightLabel: "100g", priceInr: Number(newProduct.price100g), stockQuantity: Number(newProduct.stock100g) },
      { weightLabel: "250g", priceInr: Number(newProduct.price250g), stockQuantity: Number(newProduct.stock250g) },
      { weightLabel: "500g", priceInr: Number(newProduct.price500g), stockQuantity: Number(newProduct.stock500g) },
      { weightLabel: "1kg", priceInr: Number(newProduct.price1kg), stockQuantity: Number(newProduct.stock1kg) },
    ].filter((v) => Number.isInteger(v.priceInr) && v.priceInr > 0);

    try {
      const res = await fetch("/api/admin/products", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: newProduct.name,
          subtitle: newProduct.subtitle,
          category: newProduct.category,
          heatLevel: newProduct.heatLevel,
          scovilleDisplay: newProduct.scovilleDisplay,
          originRegion: newProduct.originRegion,
          description: newProduct.description,
          tastingNotes: newProduct.tastingNotes,
          imageUrl: newProduct.imageUrl,
          hsnCode: newProduct.hsnCode,
          gstRatePercent: newProduct.gstRatePercent,
          variants: variantsToCreate,
        }),
      });
      const data = (await res.json()) as { ok?: boolean; message?: string };
      if (!res.ok || !data.ok) {
        showToast(data.message ?? "Could not create product.", true);
      } else {
        setShowAddProductModal(false);
        showToast("Product added to Supabase & storefront refreshed!");
        router.refresh();
        window.location.reload();
      }
    } finally {
      setCreatingProduct(false);
    }
  };

  const handleSaveProduct = async (product: AdminProductRow) => {
    setSavingId(product.id);
    try {
      const res = await fetch("/api/admin/products", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: product.id,
          name: product.name,
          subtitle: product.subtitle,
          category: product.category,
          heatLevel: product.heat_level,
          scovilleDisplay: product.scoville_display,
          originRegion: product.origin_region,
          description: product.description,
          tastingNotes: product.tasting_notes,
          imageUrl: product.image_url,
          hsnCode: product.hsn_code,
          gstRatePercent: product.gst_rate_percent,
        }),
      });
      const data = (await res.json()) as { ok?: boolean; message?: string };
      if (res.ok && data.ok) {
        setEditingProductId(null);
        showToast(`Updated "${product.name}" & refreshed live storefront.`);
      } else {
        showToast(data.message ?? "Could not save product.", true);
      }
    } finally {
      setSavingId(null);
    }
  };

  const handleDeleteProduct = async (product: AdminProductRow) => {
    if (
      !window.confirm(
        `Delete "${product.name}" and all its weight variants? This cannot be undone.`
      )
    ) {
      return;
    }
    setSavingId(product.id);
    try {
      const res = await fetch(
        `/api/admin/products?id=${encodeURIComponent(product.id)}`,
        { method: "DELETE" }
      );
      if (res.ok) {
        setProducts((prev) => prev.filter((p) => p.id !== product.id));
        showToast(`Deleted "${product.name}".`);
      } else {
        showToast("Could not delete product.", true);
      }
    } finally {
      setSavingId(null);
    }
  };

  // --- Variant CRUD ---
  const handleVariantFieldChange = <K extends keyof AdminVariantRow>(
    productId: string,
    variantId: string,
    field: K,
    value: AdminVariantRow[K]
  ) => {
    setProducts((prev) =>
      prev.map((p) =>
        p.id === productId
          ? {
              ...p,
              variants: p.variants.map((v) =>
                v.id === variantId ? { ...v, [field]: value } : v
              ),
            }
          : p
      )
    );
  };

  const handleProductFieldChange = <K extends keyof AdminProductRow>(
    productId: string,
    field: K,
    value: AdminProductRow[K]
  ) => {
    setProducts((prev) =>
      prev.map((p) => (p.id === productId ? { ...p, [field]: value } : p))
    );
  };

  const handleSaveVariant = async (variant: AdminVariantRow) => {
    setSavingId(variant.id);
    try {
      const res = await fetch("/api/admin/variants", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          variantId: variant.id,
          sku: variant.sku,
          priceInr: variant.price_inr,
          mrpInr: variant.mrp_inr,
          stockQuantity: variant.stock_quantity,
          isAvailable: variant.is_available,
        }),
      });
      const data = (await res.json()) as { ok?: boolean; message?: string };
      if (res.ok && data.ok) {
        setSavedId(variant.id);
        window.setTimeout(() => setSavedId(null), 1500);
        showToast(`Saved ${variant.sku} (₹${variant.price_inr}) & updated storefront.`);
      } else {
        showToast(data.message ?? "Could not save variant.", true);
      }
    } finally {
      setSavingId(null);
    }
  };

  const handleAddVariant = async (productId: string) => {
    setSavingId(`add-${productId}`);
    try {
      const res = await fetch("/api/admin/variants", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productId,
          weightLabel: newVariantDraft.weightLabel,
          sku: newVariantDraft.sku,
          priceInr: Number(newVariantDraft.priceInr),
          mrpInr: newVariantDraft.mrpInr ? Number(newVariantDraft.mrpInr) : null,
          stockQuantity: Number(newVariantDraft.stockQuantity),
        }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        variant?: AdminVariantRow;
        message?: string;
      };
      if (res.ok && data.ok && data.variant) {
        setProducts((prev) =>
          prev.map((p) =>
            p.id === productId
              ? { ...p, variants: [...p.variants, data.variant!] }
              : p
          )
        );
        setAddingVariantForProductId(null);
        setNewVariantDraft({
          weightLabel: "250g",
          sku: "",
          priceInr: "599",
          mrpInr: "699",
          stockQuantity: "50",
        });
        showToast(`Added ${data.variant.weight_label} variant (${data.variant.sku}).`);
      } else {
        showToast(data.message ?? "Could not add variant.", true);
      }
    } finally {
      setSavingId(null);
    }
  };

  const handleDeleteVariant = async (productId: string, variant: AdminVariantRow) => {
    if (!window.confirm(`Delete variant ${variant.sku} (${variant.weight_label})?`)) {
      return;
    }
    setSavingId(variant.id);
    try {
      const res = await fetch(
        `/api/admin/variants?id=${encodeURIComponent(variant.id)}`,
        { method: "DELETE" }
      );
      if (res.ok) {
        setProducts((prev) =>
          prev.map((p) =>
            p.id === productId
              ? { ...p, variants: p.variants.filter((v) => v.id !== variant.id) }
              : p
          )
        );
        showToast(`Removed variant ${variant.sku}.`);
      } else {
        showToast("Could not delete variant.", true);
      }
    } finally {
      setSavingId(null);
    }
  };

  // --- Orders CRUD ---
  const handleOrderUpdate = async (
    id: string,
    payload: { status?: AdminInquiryRow["status"]; notes?: string }
  ) => {
    setSavingId(id);
    try {
      const res = await fetch("/api/admin/inquiries", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, ...payload }),
      });
      if (res.ok) {
        setInquiries((prev) =>
          prev.map((row) =>
            row.id === id
              ? {
                  ...row,
                  status: payload.status ?? row.status,
                  notes: payload.notes !== undefined ? payload.notes : row.notes,
                }
              : row
          )
        );
        showToast("Order updated.");
      } else {
        showToast("Failed to update order.", true);
      }
    } finally {
      setSavingId(null);
    }
  };

  const handleExportCsv = () => {
    const header = "email,consent_given,subscribed_at\n";
    const rows = initialSubscribers
      .map(
        (s) =>
          `"${s.email.replace(/"/g, '""')}",${s.consent_given},"${s.created_at}"`
      )
      .join("\n");
    const blob = new Blob([header + rows], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "yvr-chilli-subscribers.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="min-h-screen bg-surface text-on-surface flex flex-col">
      {/* Sticky Operations Header */}
      <header className="sticky top-0 z-40 bg-surface-container/95 backdrop-blur-md border-b border-outline-variant px-5 sm:px-8 py-4">
        <div className="mx-auto max-w-7xl flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="w-2.5 h-2.5 rounded-full bg-primary shadow-crimson-glow" />
            <span className="font-headline text-title-lg tracking-[0.18em] uppercase">
              Y V R CHILLI
            </span>
            <span className="font-mono text-[11px] px-2.5 py-0.5 rounded-full bg-surface-container-high border border-outline-variant text-secondary">
              OPERATIONS CONSOLE
            </span>
          </div>

          <div className="flex items-center gap-3">
            <span className="hidden sm:inline font-mono text-[12px] text-on-surface-variant">
              @{adminUsername}
            </span>
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-outline-variant text-on-surface-variant hover:text-secondary hover:border-secondary font-label text-label-md transition-colors"
            >
              <span>Live Storefront</span>
              <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
            </Link>
            <button
              type="button"
              onClick={handleSignOut}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-surface-container-low border border-outline-variant hover:border-error text-on-surface-variant hover:text-error font-label text-label-md transition-colors"
            >
              <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 mx-auto max-w-7xl w-full px-5 sm:px-8 py-8 flex flex-col gap-7">
        {/* Toast */}
        {toast && (
          <div
            role="status"
            className={`fixed bottom-5 right-5 z-50 px-4 py-3 rounded-xl border font-label text-label-md shadow-2xl ${
              toast.error
                ? "bg-primary-container border-error text-on-primary-container"
                : "bg-surface-container-high border-secondary text-secondary"
            }`}
          >
            {toast.text}
          </div>
        )}

        {/* KPI Bar */}
        <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="rounded-xl bg-surface-container border border-outline-variant p-5 flex flex-col gap-1">
            <span className="font-label text-label-sm uppercase text-on-surface-variant">
              Active Products / SKUs
            </span>
            <span className="font-headline text-headline-md text-on-surface tabular-nums">
              {metrics.totalProducts}{" "}
              <span className="text-title-md text-secondary">
                / {metrics.totalSkus} SKUs
              </span>
            </span>
          </div>
          <div className="rounded-xl bg-surface-container border border-outline-variant p-5 flex flex-col gap-1">
            <span className="font-label text-label-sm uppercase text-on-surface-variant">
              Pending Orders
            </span>
            <span className="font-headline text-headline-md text-primary tabular-nums">
              {metrics.pendingOrders}
            </span>
          </div>
          <div className="rounded-xl bg-surface-container border border-outline-variant p-5 flex flex-col gap-1">
            <span className="font-label text-label-sm uppercase text-on-surface-variant">
              Order Pipeline (INR)
            </span>
            <span className="font-headline text-headline-md text-secondary tabular-nums">
              ₹{metrics.pipelineInr.toLocaleString("en-IN")}
            </span>
          </div>
          <div className="rounded-xl bg-surface-container border border-outline-variant p-5 flex flex-col gap-1">
            <span className="font-label text-label-sm uppercase text-on-surface-variant">
              Low Stock SKUs (≤20)
            </span>
            <span
              className={`font-headline text-headline-md tabular-nums ${
                metrics.lowStockCount > 0 ? "text-tertiary" : "text-on-surface"
              }`}
            >
              {metrics.lowStockCount}
            </span>
          </div>
        </section>

        {/* Tabs */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-outline-variant pb-3">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setActiveTab("inventory")}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg font-label text-label-md transition-colors ${
                activeTab === "inventory"
                  ? "bg-primary text-on-primary shadow-crimson-glow"
                  : "bg-surface-container text-on-surface-variant hover:text-on-surface border border-outline-variant"
              }`}
            >
              <Package className="w-4 h-4" aria-hidden="true" />
              <span>Catalog &amp; Inventory ({products.length})</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab("orders")}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg font-label text-label-md transition-colors ${
                activeTab === "orders"
                  ? "bg-primary text-on-primary shadow-crimson-glow"
                  : "bg-surface-container text-on-surface-variant hover:text-on-surface border border-outline-variant"
              }`}
            >
              <ShoppingBag className="w-4 h-4" aria-hidden="true" />
              <span>Orders ({inquiries.length})</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab("subscribers")}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg font-label text-label-md transition-colors ${
                activeTab === "subscribers"
                  ? "bg-primary text-on-primary shadow-crimson-glow"
                  : "bg-surface-container text-on-surface-variant hover:text-on-surface border border-outline-variant"
              }`}
            >
              <Mail className="w-4 h-4" aria-hidden="true" />
              <span>Subscribers ({initialSubscribers.length})</span>
            </button>
          </div>

          {activeTab === "inventory" && (
            <button
              type="button"
              onClick={() => setShowAddProductModal(true)}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-secondary text-on-secondary hover:brightness-110 font-label text-label-md transition-all shadow-gold-glow"
            >
              <Plus className="w-4 h-4" aria-hidden="true" />
              <span>Add New Product</span>
            </button>
          )}
        </div>

        {/* ==================== INVENTORY & CATALOG TAB ==================== */}
        {activeTab === "inventory" && (
          <section className="flex flex-col gap-6">
            {/* Search bar */}
            <div className="relative max-w-md">
              <Search
                className="w-4 h-4 text-on-surface-variant absolute left-3.5 top-1/2 -translate-y-1/2"
                aria-hidden="true"
              />
              <input
                type="text"
                value={inventorySearch}
                onChange={(e) => setInventorySearch(e.target.value)}
                placeholder="Search by product name, SKU, or origin..."
                className="w-full rounded-lg bg-surface-container border border-outline pl-10 pr-4 py-2.5 font-body text-body-sm text-on-surface placeholder:text-on-surface-variant/70 focus:border-secondary focus:outline-none"
              />
            </div>

            {filteredProducts.map((product) => {
              const isEditing = editingProductId === product.id;
              return (
                <article
                  key={product.id}
                  className="rounded-2xl bg-surface-container border border-outline-variant overflow-hidden flex flex-col"
                >
                  {/* Product Header */}
                  <div className="p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-outline-variant bg-surface-container-low/60">
                    <div className="flex items-center gap-4">
                      <div className="relative w-16 h-16 rounded-xl overflow-hidden shrink-0 border border-outline-variant">
                        <Image
                          src={product.image_url}
                          alt={product.name}
                          fill
                          sizes="64px"
                          className="object-cover"
                        />
                      </div>
                      <div className="flex flex-col gap-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <h2 className="font-headline text-headline-sm text-on-surface">
                            {product.name}
                          </h2>
                          <span className="font-mono text-[11px] px-2 py-0.5 rounded-full bg-primary-container text-on-primary-container uppercase">
                            {product.heat_level} • {product.scoville_display}
                          </span>
                          <span className="font-mono text-[11px] px-2 py-0.5 rounded-full bg-surface-container border border-outline-variant text-secondary">
                            HSN {product.hsn_code} ({product.gst_rate_percent}% GST)
                          </span>
                        </div>
                        <p className="font-body text-body-sm text-on-surface-variant">
                          {product.category} • {product.origin_region} —{" "}
                          {product.subtitle}
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          setEditingProductId(isEditing ? null : product.id)
                        }
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-outline hover:border-secondary text-on-surface hover:text-secondary font-label text-label-md transition-colors"
                      >
                        <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>{isEditing ? "Close Editor" : "Edit Product"}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          setAddingVariantForProductId(
                            addingVariantForProductId === product.id
                              ? null
                              : product.id
                          )
                        }
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-surface-container-high border border-secondary/60 text-secondary hover:bg-secondary hover:text-on-secondary font-label text-label-md transition-colors"
                      >
                        <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Add Weight</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => handleDeleteProduct(product)}
                        aria-label={`Delete ${product.name}`}
                        className="inline-flex items-center justify-center p-2 rounded-lg border border-outline-variant hover:border-error text-on-surface-variant hover:text-error transition-colors"
                      >
                        <Trash2 className="w-4 h-4" aria-hidden="true" />
                      </button>
                    </div>
                  </div>

                  {/* Expandable Full Product Details Editor */}
                  {isEditing && (
                    <div className="p-5 sm:p-6 border-b border-outline-variant bg-surface-container-low/30 flex flex-col gap-4">
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <label className="flex flex-col gap-1">
                          <span className="font-label text-label-sm text-secondary uppercase">
                            Product Name
                          </span>
                          <input
                            type="text"
                            value={product.name}
                            onChange={(e) =>
                              handleProductFieldChange(product.id, "name", e.target.value)
                            }
                            className="rounded-lg bg-surface-container border border-outline px-3 py-2 text-body-sm text-on-surface focus:border-secondary focus:outline-none"
                          />
                        </label>
                        <label className="flex flex-col gap-1">
                          <span className="font-label text-label-sm text-secondary uppercase">
                            Subtitle
                          </span>
                          <input
                            type="text"
                            value={product.subtitle}
                            onChange={(e) =>
                              handleProductFieldChange(product.id, "subtitle", e.target.value)
                            }
                            className="rounded-lg bg-surface-container border border-outline px-3 py-2 text-body-sm text-on-surface focus:border-secondary focus:outline-none"
                          />
                        </label>
                        <label className="flex flex-col gap-1">
                          <span className="font-label text-label-sm text-secondary uppercase">
                            Origin Region
                          </span>
                          <input
                            type="text"
                            value={product.origin_region}
                            onChange={(e) =>
                              handleProductFieldChange(
                                product.id,
                                "origin_region",
                                e.target.value
                              )
                            }
                            className="rounded-lg bg-surface-container border border-outline px-3 py-2 text-body-sm text-on-surface focus:border-secondary focus:outline-none"
                          />
                        </label>

                        <label className="flex flex-col gap-1">
                          <span className="font-label text-label-sm text-secondary uppercase">
                            Category
                          </span>
                          <select
                            value={product.category}
                            onChange={(e) =>
                              handleProductFieldChange(
                                product.id,
                                "category",
                                e.target.value as AdminProductRow["category"]
                              )
                            }
                            className="rounded-lg bg-surface-container border border-outline px-3 py-2 text-body-sm text-on-surface focus:border-secondary focus:outline-none"
                          >
                            <option value="Whole Dried Chili">Whole Dried Chili</option>
                            <option value="Cold-Ground Powder">Cold-Ground Powder</option>
                            <option value="Artisanal Flakes">Artisanal Flakes</option>
                          </select>
                        </label>

                        <label className="flex flex-col gap-1">
                          <span className="font-label text-label-sm text-secondary uppercase">
                            Heat Level
                          </span>
                          <select
                            value={product.heat_level}
                            onChange={(e) =>
                              handleProductFieldChange(
                                product.id,
                                "heat_level",
                                e.target.value as AdminProductRow["heat_level"]
                              )
                            }
                            className="rounded-lg bg-surface-container border border-outline px-3 py-2 text-body-sm text-on-surface focus:border-secondary focus:outline-none"
                          >
                            <option value="mild">Mild</option>
                            <option value="medium">Medium</option>
                            <option value="volcanic">Volcanic</option>
                          </select>
                        </label>

                        <label className="flex flex-col gap-1">
                          <span className="font-label text-label-sm text-secondary uppercase">
                            Scoville Display
                          </span>
                          <input
                            type="text"
                            value={product.scoville_display}
                            onChange={(e) =>
                              handleProductFieldChange(
                                product.id,
                                "scoville_display",
                                e.target.value
                              )
                            }
                            className="rounded-lg bg-surface-container border border-outline px-3 py-2 font-mono text-body-sm text-on-surface focus:border-secondary focus:outline-none"
                          />
                        </label>

                        <label className="flex flex-col gap-1">
                          <span className="font-label text-label-sm text-secondary uppercase">
                            HSN Code
                          </span>
                          <input
                            type="text"
                            value={product.hsn_code}
                            onChange={(e) =>
                              handleProductFieldChange(product.id, "hsn_code", e.target.value)
                            }
                            className="rounded-lg bg-surface-container border border-outline px-3 py-2 font-mono text-body-sm text-on-surface focus:border-secondary focus:outline-none"
                          />
                        </label>

                        <label className="flex flex-col gap-1">
                          <span className="font-label text-label-sm text-secondary uppercase">
                            GST Rate (%)
                          </span>
                          <input
                            type="number"
                            min={0}
                            max={28}
                            value={product.gst_rate_percent}
                            onChange={(e) =>
                              handleProductFieldChange(
                                product.id,
                                "gst_rate_percent",
                                Number(e.target.value || 5)
                              )
                            }
                            className="rounded-lg bg-surface-container border border-outline px-3 py-2 font-mono text-body-sm text-on-surface focus:border-secondary focus:outline-none"
                          />
                        </label>

                        <label className="flex flex-col gap-1">
                          <span className="font-label text-label-sm text-secondary uppercase">
                            Image Path / URL
                          </span>
                          <input
                            type="text"
                            value={product.image_url}
                            onChange={(e) =>
                              handleProductFieldChange(product.id, "image_url", e.target.value)
                            }
                            className="rounded-lg bg-surface-container border border-outline px-3 py-2 font-mono text-body-sm text-on-surface focus:border-secondary focus:outline-none"
                          />
                        </label>
                      </div>

                      <label className="flex flex-col gap-1">
                        <span className="font-label text-label-sm text-secondary uppercase">
                          Description
                        </span>
                        <textarea
                          rows={2}
                          value={product.description}
                          onChange={(e) =>
                            handleProductFieldChange(
                              product.id,
                              "description",
                              e.target.value
                            )
                          }
                          className="rounded-lg bg-surface-container border border-outline px-3 py-2 text-body-sm text-on-surface focus:border-secondary focus:outline-none"
                        />
                      </label>

                      <label className="flex flex-col gap-1">
                        <span className="font-label text-label-sm text-secondary uppercase">
                          Tasting Notes (comma-separated)
                        </span>
                        <input
                          type="text"
                          value={product.tasting_notes.join(", ")}
                          onChange={(e) =>
                            handleProductFieldChange(
                              product.id,
                              "tasting_notes",
                              e.target.value.split(",").map((s) => s.trim())
                            )
                          }
                          className="rounded-lg bg-surface-container border border-outline px-3 py-2 text-body-sm text-on-surface focus:border-secondary focus:outline-none"
                        />
                      </label>

                      <div className="flex justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => setEditingProductId(null)}
                          className="px-4 py-2 rounded-lg border border-outline text-on-surface-variant hover:text-on-surface font-label text-label-md"
                        >
                          Cancel
                        </button>
                        <button
                          type="button"
                          disabled={savingId === product.id}
                          onClick={() => handleSaveProduct(product)}
                          className="px-5 py-2 rounded-lg bg-primary text-on-primary hover:bg-primary-container disabled:opacity-60 font-label text-label-md shadow-crimson-glow"
                        >
                          {savingId === product.id
                            ? "Saving..."
                            : "Save Product Details"}
                        </button>
                      </div>
                    </div>
                  )}

                  {/* Add Weight Variant Inline Form */}
                  {addingVariantForProductId === product.id && (
                    <div className="p-4 sm:px-6 border-b border-outline-variant bg-secondary-container/15 flex flex-wrap items-end gap-3">
                      <label className="flex flex-col gap-1">
                        <span className="font-label text-[11px] uppercase text-secondary">
                          Weight
                        </span>
                        <select
                          value={newVariantDraft.weightLabel}
                          onChange={(e) =>
                            setNewVariantDraft((d) => ({
                              ...d,
                              weightLabel: e.target
                                .value as AdminVariantRow["weight_label"],
                            }))
                          }
                          className="rounded-lg bg-surface-container border border-outline px-3 py-2 font-mono text-body-sm text-on-surface"
                        >
                          {WEIGHT_OPTIONS.map((w) => (
                            <option key={w} value={w}>
                              {w}
                            </option>
                          ))}
                        </select>
                      </label>

                      <label className="flex flex-col gap-1">
                        <span className="font-label text-[11px] uppercase text-secondary">
                          SKU (optional)
                        </span>
                        <input
                          type="text"
                          value={newVariantDraft.sku}
                          onChange={(e) =>
                            setNewVariantDraft((d) => ({ ...d, sku: e.target.value }))
                          }
                          placeholder="Auto-generated"
                          className="w-36 rounded-lg bg-surface-container border border-outline px-3 py-2 font-mono text-body-sm text-on-surface"
                        />
                      </label>

                      <label className="flex flex-col gap-1">
                        <span className="font-label text-[11px] uppercase text-secondary">
                          Price (₹)
                        </span>
                        <input
                          type="number"
                          min={1}
                          value={newVariantDraft.priceInr}
                          onChange={(e) =>
                            setNewVariantDraft((d) => ({
                              ...d,
                              priceInr: e.target.value,
                            }))
                          }
                          className="w-24 rounded-lg bg-surface-container border border-outline px-3 py-2 font-mono text-body-sm text-on-surface"
                        />
                      </label>

                      <label className="flex flex-col gap-1">
                        <span className="font-label text-[11px] uppercase text-secondary">
                          Stock
                        </span>
                        <input
                          type="number"
                          min={0}
                          value={newVariantDraft.stockQuantity}
                          onChange={(e) =>
                            setNewVariantDraft((d) => ({
                              ...d,
                              stockQuantity: e.target.value,
                            }))
                          }
                          className="w-20 rounded-lg bg-surface-container border border-outline px-3 py-2 font-mono text-body-sm text-on-surface"
                        />
                      </label>

                      <button
                        type="button"
                        disabled={savingId === `add-${product.id}`}
                        onClick={() => handleAddVariant(product.id)}
                        className="px-4 py-2 rounded-lg bg-secondary text-on-secondary font-label text-label-md hover:brightness-110"
                      >
                        {savingId === `add-${product.id}` ? "Adding..." : "Add SKU"}
                      </button>
                      <button
                        type="button"
                        onClick={() => setAddingVariantForProductId(null)}
                        className="px-3 py-2 rounded-lg border border-outline text-on-surface-variant hover:text-on-surface font-label text-label-md"
                      >
                        Cancel
                      </button>
                    </div>
                  )}

                  {/* Weight Variants Editable Table */}
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="border-b border-outline-variant font-label text-[11px] uppercase text-on-surface-variant">
                          <th className="py-3 px-5">Weight</th>
                          <th className="py-3 px-4">SKU</th>
                          <th className="py-3 px-4">Selling Price (₹)</th>
                          <th className="py-3 px-4">MRP (₹)</th>
                          <th className="py-3 px-4">Stock</th>
                          <th className="py-3 px-4">Live</th>
                          <th className="py-3 px-5 text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-outline-variant/60">
                        {product.variants.map((variant) => (
                          <tr
                            key={variant.id}
                            className="hover:bg-surface-container-low/40"
                          >
                            <td className="py-3 px-5 font-mono text-mono-sm text-secondary font-semibold">
                              {variant.weight_label}
                            </td>
                            <td className="py-3 px-4">
                              <input
                                type="text"
                                aria-label={`SKU for ${product.name} ${variant.weight_label}`}
                                value={variant.sku}
                                onChange={(e) =>
                                  handleVariantFieldChange(
                                    product.id,
                                    variant.id,
                                    "sku",
                                    e.target.value
                                  )
                                }
                                className="w-40 rounded-lg bg-surface-container-low border border-outline px-2.5 py-1.5 font-mono text-[12px] text-on-surface focus:border-secondary focus:outline-none"
                              />
                            </td>
                            <td className="py-3 px-4">
                              <input
                                type="number"
                                min={1}
                                max={100000}
                                aria-label={`Selling price for ${variant.sku}`}
                                value={variant.price_inr}
                                onChange={(e) =>
                                  handleVariantFieldChange(
                                    product.id,
                                    variant.id,
                                    "price_inr",
                                    Math.max(1, parseInt(e.target.value || "0", 10))
                                  )
                                }
                                className="w-24 rounded-lg bg-surface-container-low border border-outline px-2.5 py-1.5 font-mono text-body-sm text-on-surface tabular-nums focus:border-secondary focus:outline-none"
                              />
                            </td>
                            <td className="py-3 px-4">
                              <input
                                type="number"
                                min={0}
                                max={100000}
                                aria-label={`MRP for ${variant.sku}`}
                                value={variant.mrp_inr ?? ""}
                                placeholder="—"
                                onChange={(e) =>
                                  handleVariantFieldChange(
                                    product.id,
                                    variant.id,
                                    "mrp_inr",
                                    e.target.value
                                      ? parseInt(e.target.value, 10)
                                      : null
                                  )
                                }
                                className="w-24 rounded-lg bg-surface-container-low border border-outline px-2.5 py-1.5 font-mono text-body-sm text-on-surface-variant tabular-nums focus:border-secondary focus:outline-none"
                              />
                            </td>
                            <td className="py-3 px-4">
                              <div className="flex items-center gap-2">
                                <input
                                  type="number"
                                  min={0}
                                  max={100000}
                                  aria-label={`Stock for ${variant.sku}`}
                                  value={variant.stock_quantity}
                                  onChange={(e) =>
                                    handleVariantFieldChange(
                                      product.id,
                                      variant.id,
                                      "stock_quantity",
                                      Math.max(0, parseInt(e.target.value || "0", 10))
                                    )
                                  }
                                  className="w-20 rounded-lg bg-surface-container-low border border-outline px-2.5 py-1.5 font-mono text-body-sm text-on-surface tabular-nums focus:border-secondary focus:outline-none"
                                />
                                {variant.stock_quantity <= 20 && (
                                  <span
                                    title="Low stock"
                                    className="text-tertiary"
                                  >
                                    <AlertTriangle className="w-4 h-4" />
                                  </span>
                                )}
                              </div>
                            </td>
                            <td className="py-3 px-4">
                              <input
                                type="checkbox"
                                aria-label={`Toggle availability for ${variant.sku}`}
                                checked={variant.is_available}
                                onChange={(e) =>
                                  handleVariantFieldChange(
                                    product.id,
                                    variant.id,
                                    "is_available",
                                    e.target.checked
                                  )
                                }
                                className="w-4 h-4 rounded border-outline bg-surface-container-low text-primary focus:ring-secondary"
                              />
                            </td>
                            <td className="py-3 px-5 text-right">
                              <div className="inline-flex items-center gap-2">
                                <button
                                  type="button"
                                  disabled={savingId === variant.id}
                                  onClick={() => handleSaveVariant(variant)}
                                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-secondary text-on-secondary hover:brightness-110 disabled:opacity-60 font-label text-label-md transition-all"
                                >
                                  {savedId === variant.id ? (
                                    <>
                                      <Check className="w-3.5 h-3.5" />
                                      <span>Saved</span>
                                    </>
                                  ) : savingId === variant.id ? (
                                    <span>Saving...</span>
                                  ) : (
                                    <span>Save</span>
                                  )}
                                </button>
                                <button
                                  type="button"
                                  onClick={() =>
                                    handleDeleteVariant(product.id, variant)
                                  }
                                  aria-label={`Delete variant ${variant.sku}`}
                                  className="p-1.5 rounded-lg border border-outline-variant hover:border-error text-on-surface-variant hover:text-error transition-colors"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </article>
              );
            })}
          </section>
        )}

        {/* ==================== ORDERS TAB ==================== */}
        {activeTab === "orders" && (
          <section className="flex flex-col gap-4">
            <div className="flex flex-wrap items-center gap-3">
              <div className="relative flex-1 min-w-[220px] max-w-md">
                <Search
                  className="w-4 h-4 text-on-surface-variant absolute left-3.5 top-1/2 -translate-y-1/2"
                  aria-hidden="true"
                />
                <input
                  type="text"
                  value={orderSearch}
                  onChange={(e) => setOrderSearch(e.target.value)}
                  placeholder="Search customer, phone, or PIN..."
                  className="w-full rounded-lg bg-surface-container border border-outline pl-10 pr-4 py-2 font-body text-body-sm text-on-surface focus:border-secondary focus:outline-none"
                />
              </div>

              <select
                value={orderStatusFilter}
                onChange={(e) => setOrderStatusFilter(e.target.value)}
                className="rounded-lg bg-surface-container border border-outline px-3 py-2 font-label text-label-md text-on-surface focus:border-secondary focus:outline-none"
              >
                <option value="all">All Statuses</option>
                {STATUS_OPTIONS.map((s) => (
                  <option key={s} value={s}>
                    {s.toUpperCase()}
                  </option>
                ))}
              </select>
            </div>

            {filteredInquiries.length === 0 ? (
              <div className="rounded-xl bg-surface-container border border-outline-variant p-10 text-center text-on-surface-variant font-body text-body-md">
                No matching order requests yet.
              </div>
            ) : (
              filteredInquiries.map((order) => {
                const waDigits = order.phone.replace(/\D/g, "");
                const waNumber = waDigits.length === 10 ? `91${waDigits}` : waDigits;
                return (
                  <article
                    key={order.id}
                    className="rounded-xl bg-surface-container border border-outline-variant p-5 flex flex-col gap-4"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-4">
                      <div className="flex flex-col gap-1">
                        <div className="flex flex-wrap items-center gap-2.5">
                          <h3 className="font-title text-title-md text-on-surface">
                            {order.customer_name}
                          </h3>
                          <span className="font-mono text-[11px] px-2 py-0.5 rounded bg-surface-container-low border border-outline-variant text-secondary">
                            PIN {order.pincode}
                          </span>
                          <a
                            href={`https://wa.me/${waNumber}?text=${encodeURIComponent(
                              `Namaste ${order.customer_name}, thank you for your Y V R Chilli order (₹${order.subtotal_inr.toLocaleString("en-IN")}). Confirming your Guntur dispatch details!`
                            )}`}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-secondary-container/40 border border-secondary/40 text-secondary text-[11px] font-label hover:bg-secondary hover:text-on-secondary transition-colors"
                          >
                            <MessageCircle className="w-3 h-3" />
                            <span>WhatsApp</span>
                          </a>
                        </div>
                        <span className="font-mono text-[12px] text-on-surface-variant">
                          {order.phone} •{" "}
                          {new Date(order.created_at).toLocaleString("en-IN")}
                        </span>
                      </div>

                      <div className="flex items-center gap-3">
                        <div className="text-right">
                          <div className="font-title text-title-lg text-secondary tabular-nums">
                            ₹{order.subtotal_inr.toLocaleString("en-IN")}
                          </div>
                          <div className="font-mono text-[11px] text-on-surface-variant">
                            GST ₹{order.estimated_gst_inr} • {order.total_weight_grams}g
                          </div>
                        </div>

                        <select
                          aria-label={`Status for ${order.customer_name}`}
                          disabled={savingId === order.id}
                          value={order.status}
                          onChange={(e) =>
                            handleOrderUpdate(order.id, {
                              status: e.target.value as AdminInquiryRow["status"],
                            })
                          }
                          className="rounded-lg bg-surface-container-low border border-outline px-3 py-2 font-label text-label-md text-on-surface focus:border-secondary focus:outline-none"
                        >
                          {STATUS_OPTIONS.map((st) => (
                            <option key={st} value={st}>
                              {st.toUpperCase()}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-2 pt-3 border-t border-outline-variant">
                      {Array.isArray(order.items) &&
                        order.items.map((item, idx) => (
                          <span
                            key={`${order.id}-${idx}`}
                            className="px-3 py-1 rounded-lg bg-surface-container-low border border-outline-variant font-mono text-[12px] text-on-surface-variant"
                          >
                            {item.productName} ({item.weightLabel}) × {item.quantity} — ₹
                            {(item.unitPriceInr * item.quantity).toLocaleString("en-IN")}
                          </span>
                        ))}
                    </div>

                    {/* Editable Dispatch Notes */}
                    <div className="flex flex-wrap items-center gap-2 pt-1">
                      <input
                        type="text"
                        value={order.notes ?? ""}
                        onChange={(e) =>
                          setInquiries((prev) =>
                            prev.map((row) =>
                              row.id === order.id
                                ? { ...row, notes: e.target.value }
                                : row
                            )
                          )
                        }
                        placeholder="Add dispatch note / AWB tracking / payment ref..."
                        className="flex-1 min-w-[200px] rounded-lg bg-surface-container-low border border-outline px-3 py-1.5 font-body text-body-sm text-on-surface placeholder:text-on-surface-variant/60 focus:border-secondary focus:outline-none"
                      />
                      <button
                        type="button"
                        disabled={savingId === order.id}
                        onClick={() =>
                          handleOrderUpdate(order.id, { notes: order.notes ?? "" })
                        }
                        className="px-3.5 py-1.5 rounded-lg border border-secondary text-secondary hover:bg-secondary hover:text-on-secondary font-label text-label-md transition-colors"
                      >
                        Save Note
                      </button>
                    </div>
                  </article>
                );
              })
            )}
          </section>
        )}

        {/* ==================== SUBSCRIBERS TAB ==================== */}
        {activeTab === "subscribers" && (
          <section className="flex flex-col gap-4">
            <div className="flex justify-end">
              <button
                type="button"
                onClick={handleExportCsv}
                disabled={initialSubscribers.length === 0}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-secondary text-secondary hover:bg-secondary hover:text-on-secondary disabled:opacity-40 font-label text-label-md transition-colors"
              >
                <Download className="w-4 h-4" aria-hidden="true" />
                <span>Export CSV</span>
              </button>
            </div>

            <div className="overflow-x-auto rounded-xl bg-surface-container border border-outline-variant">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-outline-variant font-label text-label-sm uppercase text-secondary">
                    <th className="p-4">Email</th>
                    <th className="p-4">Consent</th>
                    <th className="p-4">Joined</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-outline-variant">
                  {initialSubscribers.length === 0 ? (
                    <tr>
                      <td
                        colSpan={3}
                        className="p-8 text-center text-on-surface-variant font-body text-body-sm"
                      >
                        No subscribers yet.
                      </td>
                    </tr>
                  ) : (
                    initialSubscribers.map((sub) => (
                      <tr key={sub.id}>
                        <td className="p-4 font-mono text-body-sm text-on-surface">
                          {sub.email}
                        </td>
                        <td className="p-4 font-mono text-[12px] text-secondary">
                          {sub.consent_given ? "Verified Opt-In" : "—"}
                        </td>
                        <td className="p-4 font-mono text-[12px] text-on-surface-variant">
                          {new Date(sub.created_at).toLocaleString("en-IN")}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </section>
        )}
      </main>

      {/* ==================== ADD NEW PRODUCT MODAL ==================== */}
      {showAddProductModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-surface/85 backdrop-blur-sm overflow-y-auto"
          role="dialog"
          aria-modal="true"
          aria-label="Add New Product"
        >
          <div className="w-full max-w-2xl rounded-2xl bg-surface-container border border-outline-variant p-6 flex flex-col gap-5 shadow-2xl my-8">
            <div className="flex items-center justify-between border-b border-outline-variant pb-4">
              <div>
                <h2 className="font-headline text-headline-sm text-on-surface">
                  Add New Harvest Product
                </h2>
                <p className="font-body text-body-sm text-on-surface-variant">
                  Creates the product and its weight variants live in Supabase.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowAddProductModal(false)}
                aria-label="Close modal"
                className="w-9 h-9 rounded-full border border-outline-variant flex items-center justify-center text-on-surface-variant hover:text-on-surface"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateProduct} className="flex flex-col gap-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <label className="flex flex-col gap-1">
                  <span className="font-label text-label-sm uppercase text-secondary">
                    Product Name *
                  </span>
                  <input
                    type="text"
                    required
                    value={newProduct.name}
                    onChange={(e) =>
                      setNewProduct((p) => ({ ...p, name: e.target.value }))
                    }
                    placeholder="e.g. Guntur Teja Crushed Flakes"
                    className="rounded-lg bg-surface-container-low border border-outline px-3 py-2 text-body-sm text-on-surface focus:border-secondary focus:outline-none"
                  />
                </label>

                <label className="flex flex-col gap-1">
                  <span className="font-label text-label-sm uppercase text-secondary">
                    Subtitle
                  </span>
                  <input
                    type="text"
                    value={newProduct.subtitle}
                    onChange={(e) =>
                      setNewProduct((p) => ({ ...p, subtitle: e.target.value }))
                    }
                    className="rounded-lg bg-surface-container-low border border-outline px-3 py-2 text-body-sm text-on-surface focus:border-secondary focus:outline-none"
                  />
                </label>

                <label className="flex flex-col gap-1">
                  <span className="font-label text-label-sm uppercase text-secondary">
                    Category
                  </span>
                  <select
                    value={newProduct.category}
                    onChange={(e) =>
                      setNewProduct((p) => ({
                        ...p,
                        category: e.target.value as AdminProductRow["category"],
                      }))
                    }
                    className="rounded-lg bg-surface-container-low border border-outline px-3 py-2 text-body-sm text-on-surface"
                  >
                    <option value="Whole Dried Chili">Whole Dried Chili</option>
                    <option value="Cold-Ground Powder">Cold-Ground Powder</option>
                    <option value="Artisanal Flakes">Artisanal Flakes</option>
                  </select>
                </label>

                <label className="flex flex-col gap-1">
                  <span className="font-label text-label-sm uppercase text-secondary">
                    Heat Level
                  </span>
                  <select
                    value={newProduct.heatLevel}
                    onChange={(e) =>
                      setNewProduct((p) => ({
                        ...p,
                        heatLevel: e.target.value as AdminProductRow["heat_level"],
                      }))
                    }
                    className="rounded-lg bg-surface-container-low border border-outline px-3 py-2 text-body-sm text-on-surface"
                  >
                    <option value="mild">Mild (10K–25K SHU)</option>
                    <option value="medium">Medium (30K–50K SHU)</option>
                    <option value="volcanic">Volcanic (75K–100K+ SHU)</option>
                  </select>
                </label>

                <label className="flex flex-col gap-1">
                  <span className="font-label text-label-sm uppercase text-secondary">
                    Scoville Display
                  </span>
                  <input
                    type="text"
                    value={newProduct.scovilleDisplay}
                    onChange={(e) =>
                      setNewProduct((p) => ({
                        ...p,
                        scovilleDisplay: e.target.value,
                      }))
                    }
                    placeholder="45,000 SHU"
                    className="rounded-lg bg-surface-container-low border border-outline px-3 py-2 font-mono text-body-sm text-on-surface"
                  />
                </label>

                <label className="flex flex-col gap-1">
                  <span className="font-label text-label-sm uppercase text-secondary">
                    Studio Image
                  </span>
                  <select
                    value={newProduct.imageUrl}
                    onChange={(e) =>
                      setNewProduct((p) => ({ ...p, imageUrl: e.target.value }))
                    }
                    className="rounded-lg bg-surface-container-low border border-outline px-3 py-2 text-body-sm text-on-surface"
                  >
                    {PRESET_IMAGES.map((img) => (
                      <option key={img.value} value={img.value}>
                        {img.label}
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              <label className="flex flex-col gap-1">
                <span className="font-label text-label-sm uppercase text-secondary">
                  Description *
                </span>
                <textarea
                  required
                  rows={2}
                  value={newProduct.description}
                  onChange={(e) =>
                    setNewProduct((p) => ({ ...p, description: e.target.value }))
                  }
                  placeholder="Describe flavor profile, grinding method, and Andhra origin..."
                  className="rounded-lg bg-surface-container-low border border-outline px-3 py-2 text-body-sm text-on-surface focus:border-secondary focus:outline-none"
                />
              </label>

              {/* Initial Weight Tier Pricing */}
              <div className="rounded-xl bg-surface-container-low border border-outline-variant p-4 flex flex-col gap-3">
                <span className="font-label text-label-sm uppercase text-secondary">
                  Initial Weight Pricing (₹) &amp; Stock
                </span>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {(
                    [
                      ["100g", "price100g", "stock100g"],
                      ["250g", "price250g", "stock250g"],
                      ["500g", "price500g", "stock500g"],
                      ["1kg", "price1kg", "stock1kg"],
                    ] as const
                  ).map(([label, pKey, sKey]) => (
                    <div key={label} className="flex flex-col gap-1.5">
                      <span className="font-mono text-[12px] text-secondary">
                        {label}
                      </span>
                      <input
                        type="number"
                        min={1}
                        placeholder="₹ Price"
                        value={newProduct[pKey]}
                        onChange={(e) =>
                          setNewProduct((p) => ({ ...p, [pKey]: e.target.value }))
                        }
                        className="rounded-lg bg-surface-container border border-outline px-2.5 py-1.5 font-mono text-body-sm text-on-surface"
                      />
                      <input
                        type="number"
                        min={0}
                        placeholder="Stock"
                        value={newProduct[sKey]}
                        onChange={(e) =>
                          setNewProduct((p) => ({ ...p, [sKey]: e.target.value }))
                        }
                        className="rounded-lg bg-surface-container border border-outline px-2.5 py-1.5 font-mono text-[12px] text-on-surface-variant"
                      />
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddProductModal(false)}
                  className="px-4 py-2.5 rounded-lg border border-outline text-on-surface-variant hover:text-on-surface font-label text-label-md"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={creatingProduct}
                  className="px-6 py-2.5 rounded-lg bg-primary text-on-primary hover:bg-primary-container disabled:opacity-60 font-label text-label-lg shadow-crimson-glow"
                >
                  {creatingProduct ? "Creating..." : "Create Product Live"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
