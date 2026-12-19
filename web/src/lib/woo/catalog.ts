// Catalog reads (products, categories, variations) via the WooCommerce REST API v3.
// Server-only: uses the consumer key/secret. Responses are cached with the
// PRODUCTS_TAG tag and refreshed by the /api/revalidate webhook.

import {
  CATALOG_REVALIDATE,
  PRODUCTS_TAG,
  REST_API,
  isWooConfigured,
  restAuthHeader,
} from "./config";
import type {
  Category,
  Product,
  ProductAttribute,
  ProductImage,
  ProductSummary,
  ProductVariation,
} from "./types";

/* ---------- raw WooCommerce v3 shapes (only fields we use) ---------- */

type WcImage = { src: string; alt?: string; name?: string };
type WcAttribute = { name: string; options: string[]; variation?: boolean; visible?: boolean };
type WcProduct = {
  id: number;
  slug: string;
  name: string;
  type: string;
  status: string;
  catalog_visibility: "visible" | "catalog" | "search" | "hidden";
  price: string;
  regular_price: string;
  on_sale: boolean;
  stock_status: string;
  description: string;
  short_description: string;
  images: WcImage[];
  attributes: WcAttribute[];
  categories: { id: number; slug: string; name: string }[];
};
type WcVariation = {
  id: number;
  price: string;
  regular_price: string;
  on_sale: boolean;
  stock_status: string;
  status: string;
  image: WcImage | null;
  attributes: { name: string; option: string }[];
};
type WcCategory = { id: number; slug: string; name: string; count: number };

/* ---------- fetch helper ---------- */

async function wc<T>(path: string, params: Record<string, string | number> = {}): Promise<T> {
  const url = new URL(`${REST_API}${path}`);
  for (const [k, v] of Object.entries(params)) url.searchParams.set(k, String(v));

  const res = await fetch(url, {
    headers: { Authorization: restAuthHeader(), Accept: "application/json" },
    next: { tags: [PRODUCTS_TAG], revalidate: CATALOG_REVALIDATE },
  });
  if (!res.ok) {
    throw new Error(`WooCommerce ${path} failed: HTTP ${res.status}`);
  }
  return res.json() as Promise<T>;
}

/* ---------- normalisers ---------- */

const COLOR_ATTR = /colou?r/i;

function toImage(img: WcImage | null | undefined, fallbackAlt: string): ProductImage | null {
  if (!img?.src || img.src.includes("woocommerce-placeholder")) return null;
  return { src: img.src, alt: img.alt || fallbackAlt };
}

function toSummary(p: WcProduct): ProductSummary {
  const color = p.attributes.find((a) => COLOR_ATTR.test(a.name));
  return {
    id: p.id,
    slug: p.slug,
    name: decodeEntities(p.name),
    type: p.type,
    price: p.price,
    regularPrice: p.regular_price,
    onSale: p.on_sale,
    inStock: p.stock_status !== "outofstock",
    image: toImage(p.images[0], p.name),
    hoverImage: toImage(p.images[1], p.name),
    colorLabel: color?.options[0] ?? null,
    categories: p.categories,
  };
}

function toVariation(v: WcVariation, productName: string): ProductVariation {
  return {
    id: v.id,
    attributes: Object.fromEntries(v.attributes.map((a) => [a.name, a.option])),
    price: v.price,
    regularPrice: v.regular_price,
    onSale: v.on_sale,
    inStock: v.stock_status !== "outofstock",
    image: toImage(v.image, productName),
  };
}

/* ---------- public API ---------- */

export async function getProducts(opts: { categoryId?: number; limit?: number } = {}): Promise<ProductSummary[]> {
  if (!isWooConfigured) return [];
  const params: Record<string, string | number> = {
    status: "publish",
    per_page: opts.limit ?? 100,
    orderby: "menu_order",
    order: "asc",
  };
  if (opts.categoryId) params.category = opts.categoryId;
  const products = await wc<WcProduct[]>("/products", params);
  // The REST API ignores "Catalog visibility"; honour it like the WooCommerce shop page does.
  return products
    .filter((p) => p.catalog_visibility === "visible" || p.catalog_visibility === "catalog")
    .map(toSummary);
}

export async function getCategories(): Promise<Category[]> {
  if (!isWooConfigured) return [];
  const cats = await wc<WcCategory[]>("/products/categories", { per_page: 100, hide_empty: "true" });
  return cats
    .filter((c) => c.slug !== "uncategorized" && c.count > 0)
    .map(({ id, slug, name, count }) => ({ id, slug, name: decodeEntities(name), count }));
}

export async function getProductBySlug(slug: string): Promise<Product | null> {
  if (!isWooConfigured) return null;
  const [p] = await wc<WcProduct[]>("/products", { slug, status: "publish" });
  if (!p) return null;

  const variations =
    p.type === "variable"
      ? (await wc<WcVariation[]>(`/products/${p.id}/variations`, { per_page: 100 }))
          .filter((v) => v.status === "publish")
          .map((v) => toVariation(v, p.name))
      : [];

  const attributes: ProductAttribute[] = p.attributes
    .filter((a) => a.visible !== false || a.variation)
    .map((a) => ({ name: a.name, options: a.options, variation: Boolean(a.variation) }));

  return {
    ...toSummary(p),
    description: p.description,
    shortDescription: p.short_description,
    images: p.images.map((img) => toImage(img, p.name)).filter((i): i is ProductImage => i !== null),
    attributes,
    variations,
  };
}

function decodeEntities(s: string): string {
  return s.replace(/&amp;/g, "&").replace(/&#039;/g, "'").replace(/&quot;/g, '"');
}

/** Indian states with WooCommerce's state codes, for the checkout form. */
export async function getIndianStates(): Promise<{ code: string; name: string }[]> {
  if (!isWooConfigured) return [];
  const data = await wc<{ states: { code: string; name: string }[] }>("/data/countries/IN");
  return data.states.map((s) => ({ code: s.code, name: decodeEntities(s.name) }));
}
