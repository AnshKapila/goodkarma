import { timingSafeEqual } from "node:crypto";
import { headers } from "next/headers";
import { clientIp } from "@/lib/woo/account";

export const dynamic = "force-dynamic";

/**
 * GET /api/debug/ip — shows which client IP the login rate limits see.
 * Needs header `x-debug-secret: <REVALIDATE_SECRET>`; returns 404 otherwise.
 */
export async function GET() {
  const h = await headers();
  const secret = process.env.REVALIDATE_SECRET ?? "";
  const given = h.get("x-debug-secret") ?? "";
  const ok = secret.length > 0 && given.length === secret.length && timingSafeEqual(Buffer.from(given), Buffer.from(secret));
  if (!ok) return new Response("Not found", { status: 404 });

  const pick = ["x-real-ip", "x-forwarded-for", "x-forwarded-proto", "x-forwarded-host", "cf-connecting-ip", "true-client-ip", "x-client-ip", "forwarded", "via"];
  return Response.json({
    usedForRateLimits: clientIp(h),
    headers: Object.fromEntries(pick.map((k) => [k, h.get(k)]).filter(([, v]) => v !== null)),
  });
}
