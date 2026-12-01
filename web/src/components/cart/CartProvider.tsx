"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { EMPTY_CART, type Cart } from "@/lib/woo/types";

type AddInput = { id: number; quantity?: number; variation?: { attribute: string; value: string }[] };

type CartContextValue = {
  cart: Cart;
  /** False until the cart has been loaded from the server once. */
  ready: boolean;
  isOpen: boolean;
  /** True while a cart request is in flight. */
  busy: boolean;
  error: string | null;
  open: () => void;
  close: () => void;
  addItem: (input: AddInput) => Promise<boolean>;
  updateQuantity: (key: string, quantity: number) => Promise<void>;
  removeItem: (key: string) => Promise<void>;
  /** Replace local cart state, e.g. after checkout empties it. */
  reset: () => void;
};

const CartContext = createContext<CartContextValue | null>(null);

async function cartRequest(path: string, method: string, body?: unknown): Promise<Cart> {
  const res = await fetch(path, {
    method,
    headers: body ? { "Content-Type": "application/json" } : undefined,
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || "Couldn't update your bag. Please try again.");
  return data as Cart;
}

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [cart, setCart] = useState<Cart>(EMPTY_CART);
  const [ready, setReady] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    cartRequest("/api/cart", "GET")
      .then(setCart)
      .catch(() => {})
      .finally(() => setReady(true));
  }, []);

  const run = useCallback(async (fn: () => Promise<Cart>) => {
    setBusy(true);
    setError(null);
    try {
      setCart(await fn());
      return true;
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
      return false;
    } finally {
      setBusy(false);
    }
  }, []);

  const open = useCallback(() => setIsOpen(true), []);
  const close = useCallback(() => setIsOpen(false), []);

  const value = useMemo<CartContextValue>(
    () => ({
      cart,
      ready,
      isOpen,
      busy,
      error,
      open,
      close,
      addItem: async (input) => {
        const ok = await run(() => cartRequest("/api/cart/items", "POST", input));
        if (ok) setIsOpen(true);
        return ok;
      },
      updateQuantity: async (key, quantity) => {
        await run(() => cartRequest("/api/cart/items", "PATCH", { key, quantity }));
      },
      removeItem: async (key) => {
        await run(() => cartRequest("/api/cart/items", "DELETE", { key }));
      },
      reset: () => setCart(EMPTY_CART),
    }),
    [cart, ready, isOpen, busy, error, run, open, close],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used inside <CartProvider>");
  return ctx;
}
