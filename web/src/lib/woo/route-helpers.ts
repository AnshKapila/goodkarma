import { StoreApiError } from "./store-api";
import { AccountError } from "./account";

/**
 * Turns an error into a JSON response. 4xx messages from WooCommerce/WordPress are
 * shown to the shopper; anything else becomes a generic message. `fields` maps an
 * error code to the form field it belongs to, so the form can show it inline.
 */
export function errorResponse(err: unknown, fields: Record<string, string> = {}) {
  if (err instanceof StoreApiError || err instanceof AccountError) {
    const status = err.status >= 400 && err.status < 500 ? err.status : 502;
    const field = fields[err.code];
    return Response.json({ error: err.message, code: err.code, ...(field && { field }) }, { status });
  }
  console.error(err);
  return Response.json({ error: "Something went wrong. Please try again." }, { status: 500 });
}

/**
 * Only accept JSON bodies. Browsers can't send application/json cross-site without
 * a CORS preflight (which we never allow), so this also blocks CSRF form posts.
 */
export function requireJson(req: Request): Response | null {
  const type = req.headers.get("content-type")?.toLowerCase() ?? "";
  return type.startsWith("application/json")
    ? null
    : Response.json({ error: "Expected a JSON request." }, { status: 415 });
}

export async function readJson(req: Request): Promise<Record<string, unknown>> {
  try {
    const body = await req.json();
    return body && typeof body === "object" ? (body as Record<string, unknown>) : {};
  } catch {
    return {};
  }
}

/** A string field from a JSON body; trimmed unless it's a password. */
export function str(body: Record<string, unknown>, name: string, trim = true): string {
  const v = body[name];
  if (typeof v !== "string") return "";
  return trim ? v.trim() : v;
}

export function positiveInt(v: unknown): number | null {
  const n = typeof v === "number" ? v : Number(v);
  return Number.isInteger(n) && n > 0 ? n : null;
}

export function badRequest(message: string, field?: string) {
  return Response.json({ error: message, ...(field && { field }) }, { status: 400 });
}
