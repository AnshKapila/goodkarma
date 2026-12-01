import { createHmac, timingSafeEqual } from "node:crypto";
import { revalidateTag } from "next/cache";
import { PRODUCTS_TAG } from "@/lib/woo/config";

export const dynamic = "force-dynamic";

/**
 * POST /api/revalidate — WooCommerce webhook target.
 * Create webhooks (Product created / updated / deleted) in WooCommerce with
 * this URL and REVALIDATE_SECRET as the webhook "Secret". WooCommerce signs
 * each delivery; we verify it, then refresh all cached catalog pages.
 */
export async function POST(req: Request) {
  const secret = process.env.REVALIDATE_SECRET;
  if (!secret) return Response.json({ error: "Not configured" }, { status: 500 });

  const raw = await req.text();

  // WooCommerce sends an unsigned "webhook_id=…" ping when a webhook is saved.
  if (/^webhook_id=\d+$/.test(raw.trim())) return Response.json({ ok: true, ping: true });

  const signature = req.headers.get("x-wc-webhook-signature") ?? "";
  const expected = createHmac("sha256", secret).update(raw).digest("base64");
  const a = Buffer.from(signature);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !timingSafeEqual(a, b)) {
    return Response.json({ error: "Invalid signature" }, { status: 401 });
  }

  revalidateTag(PRODUCTS_TAG, "max");
  return Response.json({ ok: true, revalidated: PRODUCTS_TAG, topic: req.headers.get("x-wc-webhook-topic") });
}
