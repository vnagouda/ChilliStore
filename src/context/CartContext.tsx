"use client";

import React, { createContext, useCallback, useContext, useMemo, useState } from "react";
import type { CartItem, Product, ProductVariant } from "@/types/commerce";
import { INITIAL_CART_ITEMS } from "@/data/products";

interface CartContextValue {
  items: CartItem[];
  isOpen: boolean;
  totalItems: number;
  subtotalInr: number;
  estimatedGstInr: number;
  openCart: () => void;
  closeCart: () => void;
  addItem: (product: Product, variant: ProductVariant) => void;
  updateQuantity: (variantId: string, delta: number) => void;
  removeItem: (variantId: string) => void;
  clearCart: () => void;
}

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>(INITIAL_CART_ITEMS);
  const [isOpen, setIsOpen] = useState(false);

  const openCart = useCallback(() => setIsOpen(true), []);
  const closeCart = useCallback(() => setIsOpen(false), []);

  const addItem = useCallback((product: Product, variant: ProductVariant) => {
    setItems((prev) => {
      const existing = prev.find((item) => item.variantId === variant.id);
      if (existing) {
        return prev.map((item) =>
          item.variantId === variant.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }
      return [
        ...prev,
        {
          productId: product.id,
          variantId: variant.id,
          sku: variant.sku,
          productName: product.name,
          category: product.category,
          weightLabel: variant.weightLabel,
          weightGrams: variant.weightGrams,
          unitPriceInr: variant.priceInr,
          quantity: 1,
          imageUrl: product.imageUrl,
          hsnCode: product.hsnCode,
          gstRatePercent: product.gstRatePercent,
        },
      ];
    });
  }, []);

  const updateQuantity = useCallback((variantId: string, delta: number) => {
    setItems((prev) =>
      prev
        .map((item) =>
          item.variantId === variantId
            ? { ...item, quantity: item.quantity + delta }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  }, []);

  const removeItem = useCallback((variantId: string) => {
    setItems((prev) => prev.filter((item) => item.variantId !== variantId));
  }, []);

  const clearCart = useCallback(() => setItems([]), []);

  const totalItems = useMemo(
    () => items.reduce((acc, item) => acc + item.quantity, 0),
    [items]
  );

  const subtotalInr = useMemo(
    () => items.reduce((acc, item) => acc + item.unitPriceInr * item.quantity, 0),
    [items]
  );

  // Prices are GST-inclusive (5% GST for Indian spices -> tax portion = price * 5 / 105)
  const estimatedGstInr = useMemo(
    () =>
      Math.round(
        items.reduce((acc, item) => {
          const lineTotal = item.unitPriceInr * item.quantity;
          return acc + (lineTotal * item.gstRatePercent) / (100 + item.gstRatePercent);
        }, 0)
      ),
    [items]
  );

  const value = useMemo(
    () => ({
      items,
      isOpen,
      totalItems,
      subtotalInr,
      estimatedGstInr,
      openCart,
      closeCart,
      addItem,
      updateQuantity,
      removeItem,
      clearCart,
    }),
    [
      items,
      isOpen,
      totalItems,
      subtotalInr,
      estimatedGstInr,
      openCart,
      closeCart,
      addItem,
      updateQuantity,
      removeItem,
      clearCart,
    ]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error("useCart must be used within a CartProvider");
  }
  return ctx;
}
