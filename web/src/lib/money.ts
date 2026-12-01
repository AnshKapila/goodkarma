const inr = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  minimumFractionDigits: 0,
  maximumFractionDigits: 2,
});

/** Formats a decimal price string from the WooCommerce REST API, e.g. "90" → "₹90". */
export function formatPrice(price: string | number): string {
  const n = typeof price === "number" ? price : Number.parseFloat(price);
  return Number.isFinite(n) ? inr.format(n) : "";
}

/** Formats a Store API amount given in minor units, e.g. 9000 (paise) → "₹90". */
export function formatMinor(amount: number, minorUnit = 2): string {
  return inr.format(amount / 10 ** minorUnit);
}
