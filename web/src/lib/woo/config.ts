// Server-only WooCommerce settings. Never import this from a client component:
// the consumer key/secret must stay on the server.

if (typeof window !== "undefined") {
  throw new Error("lib/woo/config must only be imported on the server");
}

export const WC_URL = (process.env.WC_URL ?? "").replace(/\/+$/, "");
const KEY = process.env.WC_CONSUMER_KEY ?? "";
const SECRET = process.env.WC_CONSUMER_SECRET ?? "";

export const isWooConfigured = Boolean(WC_URL && KEY && SECRET);

export const STORE_API = `${WC_URL}/wp-json/wc/store/v1`;
export const REST_API = `${WC_URL}/wp-json/wc/v3`;

export function restAuthHeader(): string {
  return "Basic " + Buffer.from(`${KEY}:${SECRET}`).toString("base64");
}

/** Proves to the Good Karma mu-plugin's account API that a request comes from this server. */
export function storefrontKeyHeaders(): Record<string, string> {
  return { "X-GK-Key": KEY, "X-GK-Secret": SECRET };
}

/** Cache tag for every catalog request; the webhook revalidates it. */
export const PRODUCTS_TAG = "wc-products";

/** Fallback refresh for catalog data if a webhook is missed (seconds). */
export const CATALOG_REVALIDATE = 3600;
