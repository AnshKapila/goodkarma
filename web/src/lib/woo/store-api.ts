// Cart and checkout via the WooCommerce Store API, called only from our
// Route Handlers. The shopper's cart is identified by a Store API "Cart-Token",
// which we keep in an httpOnly cookie so the browser never talks to WooCommerce.

import { cookies } from "next/headers";
import { STORE_API } from "./config";
import { EMPTY_CART, type Cart, type CartItem } from "./types";

export const CART_COOKIE = "gk_cart";
const CART_COOKIE_MAX_AGE = 60 * 60 * 24 * 2; // Store API cart tokens last 48h

export class StoreApiError extends Error {
  constructor(
    message: string,
    public status: number,
    public code: string,
  ) {
    super(message);
  }
}

/** Calls the Store API with the shopper's cart token and stores any new token. */
export async function storeApi<T>(
  path: string,
  init: { method?: "GET" | "POST" | "PUT"; body?: unknown } = {},
): Promise<T> {
  const jar = await cookies();
  const saved = jar.get(CART_COOKIE)?.value;
  const method = init.method ?? "GET";

  // Writes need a Cart-Token (otherwise the Store API demands a browser nonce).
  // New shoppers get one from GET /cart; an expired token is replaced and retried once.
  let token = saved ?? (method === "GET" ? undefined : await newCartToken());
  let res = await call(path, method, init.body, token);
  if (method !== "GET" && res.status === 401) {
    token = await newCartToken();
    res = await call(path, method, init.body, token);
  }

  const newToken = res.headers.get("cart-token") ?? token;
  if (newToken && newToken !== saved) {
    jar.set(CART_COOKIE, newToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: CART_COOKIE_MAX_AGE,
    });
  }

  const data = await res.json().catch(() => null);
  if (!res.ok) {
    throw new StoreApiError(
      stripTags(data?.message) || `Store API ${path} failed (HTTP ${res.status})`,
      res.status,
      data?.code ?? "unknown",
    );
  }
  return data as T;
}

function call(path: string, method: string, body: unknown, token?: string) {
  return fetch(`${STORE_API}${path}`, {
    method,
    headers: {
      Accept: "application/json",
      ...(body !== undefined && { "Content-Type": "application/json" }),
      ...(token && { "Cart-Token": token }),
    },
    body: body !== undefined ? JSON.stringify(body) : undefined,
    cache: "no-store",
  });
}

async function newCartToken(): Promise<string | undefined> {
  const res = await call("/cart", "GET", undefined);
  return res.headers.get("cart-token") ?? undefined;
}

export async function clearCartCookie() {
  (await cookies()).delete(CART_COOKIE);
}

export async function hasCartCookie() {
  return Boolean((await cookies()).get(CART_COOKIE));
}

/* ---------- normalise Store API cart ---------- */

type StoreCartItem = {
  key: string;
  id: number;
  name: string;
  quantity: number;
  quantity_limits?: { maximum?: number };
  permalink?: string;
  images: { thumbnail?: string; src?: string }[];
  variation: { attribute: string; value: string }[];
  prices: { price: string };
  totals: { line_total: string };
};
export type StoreCart = {
  items: StoreCartItem[];
  items_count: number;
  needs_shipping: boolean;
  payment_methods: string[];
  totals: {
    total_items: string;
    total_shipping: string | null;
    total_discount: string;
    total_price: string;
    currency_minor_unit: number;
  };
};

export function normalizeCart(c: StoreCart | null | undefined): Cart {
  if (!c) return EMPTY_CART;
  const items: CartItem[] = c.items.map((i) => ({
    key: i.key,
    productId: i.id,
    name: decode(i.name),
    slug: slugFromPermalink(i.permalink),
    quantity: i.quantity,
    maxQuantity: i.quantity_limits?.maximum ?? 99,
    unitPrice: Number(i.prices.price),
    lineTotal: Number(i.totals.line_total),
    image: placeholderToNull(i.images[0]?.thumbnail || i.images[0]?.src),
    variation: i.variation.map((v) => ({ attribute: decode(v.attribute), value: decode(v.value) })),
  }));
  return {
    items,
    itemsCount: c.items_count,
    subtotal: Number(c.totals.total_items),
    shipping: c.totals.total_shipping === null ? null : Number(c.totals.total_shipping),
    discount: Number(c.totals.total_discount),
    total: Number(c.totals.total_price),
    currencyMinorUnit: c.totals.currency_minor_unit,
    needsShipping: c.needs_shipping,
    paymentMethods: c.payment_methods,
  };
}

function slugFromPermalink(url?: string): string | null {
  if (!url) return null;
  try {
    const parts = new URL(url).pathname.split("/").filter(Boolean);
    // WooCommerce links (/product/x) or storefront links from the headless mu-plugin (/products/x).
    const i = parts.findIndex((p) => p === "product" || p === "products");
    return i >= 0 && parts[i + 1] ? parts[i + 1] : null;
  } catch {
    return null;
  }
}

function placeholderToNull(src?: string): string | null {
  return src && !src.includes("woocommerce-placeholder") ? src : null;
}

function stripTags(s?: string): string {
  return decode((s ?? "").replace(/<[^>]*>/g, "")).trim();
}

function decode(s: string): string {
  return s
    .replace(/&amp;/g, "&")
    .replace(/&#039;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&#8211;/g, "–")
    .replace(/&#8217;/g, "’");
}
