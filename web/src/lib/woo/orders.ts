// Order lookup for the confirmation page. Server-only (uses REST API keys).
// An order is only shown when the caller also knows its secret order_key,
// so order ids in URLs can't be guessed to view someone else's order.

import { REST_API, isWooConfigured, restAuthHeader } from "./config";

export type OrderSummary = {
  id: number;
  number: string;
  status: string;
  total: string;
  shippingTotal: string;
  paymentTitle: string;
  firstName: string;
  email: string;
  address: string;
  items: { name: string; quantity: number; total: string; meta: string }[];
};

type WcOrder = {
  id: number;
  number: string;
  order_key: string;
  status: string;
  total: string;
  shipping_total: string;
  payment_method_title: string;
  billing: { first_name: string; email: string };
  shipping: Record<string, string>;
  line_items: {
    name: string;
    quantity: number;
    total: string;
    meta_data: { display_key: string; display_value: unknown }[];
  }[];
};

export async function getOrder(id: number, key: string): Promise<OrderSummary | null> {
  if (!isWooConfigured || !key) return null;
  const res = await fetch(`${REST_API}/orders/${id}`, {
    headers: { Authorization: restAuthHeader(), Accept: "application/json" },
    cache: "no-store",
  });
  if (!res.ok) return null;
  const o = (await res.json()) as WcOrder;
  if (o.order_key !== key) return null;

  const s = o.shipping;
  return {
    id: o.id,
    number: o.number,
    status: o.status,
    total: o.total,
    shippingTotal: o.shipping_total,
    paymentTitle: o.payment_method_title,
    firstName: o.billing.first_name,
    email: o.billing.email,
    address: [s.address_1, s.address_2, s.city, s.state, s.postcode].filter(Boolean).join(", "),
    items: o.line_items.map((li) => ({
      name: li.name,
      quantity: li.quantity,
      total: li.total,
      meta: li.meta_data
        .filter((m) => typeof m.display_value === "string" && !m.display_key.startsWith("_"))
        .map((m) => `${m.display_key}: ${m.display_value}`)
        .join(" · "),
    })),
  };
}

/* ---------- signed-in customers ---------- */

export type CustomerOrder = {
  id: number;
  number: string;
  key: string;
  date: string;
  status: string;
  total: string;
  itemCount: number;
};

/** The customer's most recent orders (newest first). */
export async function getCustomerOrders(customerId: number): Promise<CustomerOrder[]> {
  if (!isWooConfigured) return [];
  const url = new URL(`${REST_API}/orders`);
  url.searchParams.set("customer", String(customerId));
  url.searchParams.set("per_page", "20");
  url.searchParams.set("orderby", "date");
  url.searchParams.set("order", "desc");
  const res = await fetch(url, {
    headers: { Authorization: restAuthHeader(), Accept: "application/json" },
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`WooCommerce /orders failed: HTTP ${res.status}`);
  const orders = (await res.json()) as (WcOrder & { date_created: string })[];
  return orders.map((o) => ({
    id: o.id,
    number: o.number,
    key: o.order_key,
    date: o.date_created,
    status: o.status,
    total: o.total,
    itemCount: o.line_items.reduce((n, li) => n + li.quantity, 0),
  }));
}

const STATUS_LABELS: Record<string, string> = {
  pending: "Awaiting payment",
  processing: "Processing",
  "on-hold": "On hold",
  completed: "Delivered",
  cancelled: "Cancelled",
  refunded: "Refunded",
  failed: "Failed",
};

export function orderStatusLabel(status: string): string {
  return STATUS_LABELS[status] ?? status.replace(/-/g, " ");
}

/**
 * Attach a just-placed guest order to the signed-in customer and remember the
 * address for their next checkout. Best effort: the order already exists.
 */
export async function linkOrderToCustomer(
  orderId: number,
  customerId: number,
  billing: Record<string, string>,
  shipping: Record<string, string>,
) {
  const put = (path: string, body: unknown) =>
    fetch(`${REST_API}${path}`, {
      method: "PUT",
      headers: { Authorization: restAuthHeader(), Accept: "application/json", "Content-Type": "application/json" },
      body: JSON.stringify(body),
      cache: "no-store",
    }).then((res) => {
      if (!res.ok) throw new Error(`WooCommerce PUT ${path} failed: HTTP ${res.status}`);
    });

  const results = await Promise.allSettled([
    put(`/orders/${orderId}`, { customer_id: customerId }),
    put(`/customers/${customerId}`, { billing, shipping }),
  ]);
  for (const r of results) if (r.status === "rejected") console.error(r.reason);
}
