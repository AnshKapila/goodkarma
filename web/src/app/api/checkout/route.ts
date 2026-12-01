import { clearCartCookie, hasCartCookie, storeApi } from "@/lib/woo/store-api";
import { badRequest, errorResponse, readJson, requireJson, str } from "@/lib/woo/route-helpers";
import { getCurrentCustomer } from "@/lib/woo/account";
import { linkOrderToCustomer } from "@/lib/woo/orders";
import { firstError, normalizePhone, validateCheckout } from "@/lib/validation";

export const dynamic = "force-dynamic";

const FIELDS = ["first_name", "last_name", "email", "phone", "address_1", "address_2", "city", "state", "postcode", "note"] as const;

type StoreCheckoutResponse = {
  order_id: number;
  order_key: string;
  status: string;
  payment_result?: { payment_status?: string; redirect_url?: string };
};

/**
 * POST /api/checkout — place a Cash on Delivery order for the current cart.
 * Body: { first_name, last_name, email, phone, address_1, address_2?, city, state, postcode, note? }
 * Signed-in customers get the order added to their account and their address saved.
 */
export async function POST(req: Request) {
  const notJson = requireJson(req);
  if (notJson) return notJson;
  if (!(await hasCartCookie())) return badRequest("Your bag is empty.");

  const body = await readJson(req);
  const v = Object.fromEntries(FIELDS.map((f) => [f, str(body, f)])) as Record<(typeof FIELDS)[number], string>;
  const invalid = firstError(validateCheckout(v));
  if (invalid) return badRequest(invalid.message, invalid.field);

  const shipping = {
    first_name: v.first_name,
    last_name: v.last_name,
    address_1: v.address_1,
    address_2: v.address_2,
    city: v.city,
    state: v.state,
    postcode: v.postcode,
    country: "IN",
    phone: normalizePhone(v.phone),
  };
  const billing = { ...shipping, email: v.email.toLowerCase() };

  try {
    const customer = await getCurrentCustomer();
    const order = await storeApi<StoreCheckoutResponse>("/checkout", {
      method: "POST",
      body: {
        billing_address: billing,
        shipping_address: shipping,
        customer_note: v.note,
        payment_method: "cod",
      },
    });
    // The cart is now an order; start the next visit with a fresh cart.
    await clearCartCookie();
    if (customer) await linkOrderToCustomer(order.order_id, customer.id, billing, shipping);
    return Response.json({ orderId: order.order_id, orderKey: order.order_key, status: order.status });
  } catch (err) {
    return errorResponse(err);
  }
}
