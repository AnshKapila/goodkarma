import { EMPTY_CART } from "@/lib/woo/types";
import { hasCartCookie, normalizeCart, storeApi, type StoreCart } from "@/lib/woo/store-api";
import { errorResponse } from "@/lib/woo/route-helpers";

export const dynamic = "force-dynamic";

/** GET /api/cart — the shopper's current cart. */
export async function GET() {
  // Don't start a WooCommerce session for visitors who never added anything.
  if (!(await hasCartCookie())) return Response.json(EMPTY_CART);
  try {
    return Response.json(normalizeCart(await storeApi<StoreCart>("/cart")));
  } catch (err) {
    return errorResponse(err);
  }
}
