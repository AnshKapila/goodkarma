import { normalizeCart, storeApi, type StoreCart } from "@/lib/woo/store-api";
import { badRequest, errorResponse, positiveInt, readJson } from "@/lib/woo/route-helpers";

export const dynamic = "force-dynamic";

/** POST /api/cart/items — add a product. Body: { id, quantity?, variation?: [{attribute, value}] } */
export async function POST(req: Request) {
  const body = await readJson(req);
  const id = positiveInt(body.id);
  const quantity = positiveInt(body.quantity ?? 1);
  if (!id || !quantity) return badRequest("A valid product id and quantity are required.");

  const variation = Array.isArray(body.variation)
    ? body.variation
        .filter(
          (v): v is { attribute: string; value: string } =>
            typeof v?.attribute === "string" && typeof v?.value === "string",
        )
        .map(({ attribute, value }) => ({ attribute, value }))
    : [];

  try {
    const cart = await storeApi<StoreCart>("/cart/add-item", {
      method: "POST",
      body: { id, quantity, ...(variation.length && { variation }) },
    });
    return Response.json(normalizeCart(cart));
  } catch (err) {
    return errorResponse(err);
  }
}

/** PATCH /api/cart/items — change quantity. Body: { key, quantity } */
export async function PATCH(req: Request) {
  const body = await readJson(req);
  const quantity = positiveInt(body.quantity);
  if (typeof body.key !== "string" || !quantity) return badRequest("Item key and quantity are required.");
  try {
    const cart = await storeApi<StoreCart>("/cart/update-item", {
      method: "POST",
      body: { key: body.key, quantity },
    });
    return Response.json(normalizeCart(cart));
  } catch (err) {
    return errorResponse(err);
  }
}

/** DELETE /api/cart/items — remove a line. Body: { key } */
export async function DELETE(req: Request) {
  const body = await readJson(req);
  if (typeof body.key !== "string") return badRequest("Item key is required.");
  try {
    const cart = await storeApi<StoreCart>("/cart/remove-item", {
      method: "POST",
      body: { key: body.key },
    });
    return Response.json(normalizeCart(cart));
  } catch (err) {
    return errorResponse(err);
  }
}
