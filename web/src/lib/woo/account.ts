// Customer accounts. Server-only: talks to the Good Karma mu-plugin's
// /wp-json/goodkarma/v1 API using the WooCommerce key, and keeps the shopper's
// WordPress session token in an httpOnly cookie ("<userId>.<token>").
// Every use of the session is re-checked with WordPress, so signing out,
// changing the password or "Log out everywhere" in wp-admin take effect at once.

import { cache } from "react";
import { cookies, headers } from "next/headers";
import { WC_URL, isWooConfigured, storefrontKeyHeaders } from "./config";

export const SESSION_COOKIE = "gk_session";

export type Customer = {
  id: number;
  email: string;
  firstName: string;
  lastName: string;
  billing: Partial<Record<
    "first_name" | "last_name" | "address_1" | "address_2" | "city" | "state" | "postcode" | "country" | "email" | "phone",
    string
  >>;
};

export type Session = { userId: number; token: string; expires: number };
export type SessionResponse = { session: Session; customer: Customer };

export class AccountError extends Error {
  constructor(
    message: string,
    public status: number,
    public code: string,
  ) {
    super(message);
  }
}

/** POST to the mu-plugin's account API. Throws AccountError on failure. */
export async function accountApi<T>(path: string, body: Record<string, unknown>): Promise<T> {
  if (!isWooConfigured) throw new AccountError("Accounts are not available right now.", 503, "not_configured");
  const ip = clientIp(await headers());

  let res: Response;
  try {
    res = await fetch(`${WC_URL}/wp-json/goodkarma/v1${path}`, {
      method: "POST",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
        ...storefrontKeyHeaders(),
        ...(ip && { "X-GK-Client-IP": ip }),
      },
      body: JSON.stringify(body),
      cache: "no-store",
    });
  } catch (err) {
    console.error("account API unreachable", err);
    throw new AccountError("We couldn't reach our account service. Please try again in a moment.", 503, "unreachable");
  }

  const data = await res.json().catch(() => null);
  if (res.ok) return data as T;

  const code: string = data?.code ?? "unknown";
  if (res.status >= 500 || code === "gk_forbidden" || code === "rest_no_route") {
    // Misconfiguration (plugin missing, wrong key) or a WordPress error: log it, show a generic message.
    console.error(`account API ${path} failed: HTTP ${res.status} ${code}`);
    throw new AccountError("Accounts are not available right now. Please try again later.", 503, code);
  }
  throw new AccountError(data?.message ?? "Something went wrong. Please try again.", res.status, code);
}

/* ---------- session cookie ---------- */

export async function setSessionCookie(session: Session) {
  (await cookies()).set(SESSION_COOKIE, `${session.userId}.${session.token}`, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    expires: new Date(session.expires * 1000),
  });
}

export async function clearSessionCookie() {
  (await cookies()).delete(SESSION_COOKIE);
}

/** The session ids from the cookie (not yet verified with WordPress). */
export async function readSession(): Promise<{ userId: number; token: string } | null> {
  const raw = (await cookies()).get(SESSION_COOKIE)?.value;
  const m = raw?.match(/^(\d{1,12})\.([A-Za-z0-9]{20,100})$/);
  return m ? { userId: Number(m[1]), token: m[2] } : null;
}

/** The signed-in customer, verified with WordPress; null if signed out or the session ended. */
export const getCurrentCustomer = cache(async (): Promise<Customer | null> => {
  const session = await readSession();
  if (!session) return null;
  try {
    const { customer } = await accountApi<{ customer: Customer }>("/me", session);
    return customer;
  } catch (err) {
    if (!(err instanceof AccountError && err.status === 401)) console.error("session check failed", err);
    return null;
  }
});

/** The shopper's IP, forwarded to WordPress for per-IP rate limits. */
export function clientIp(h: Headers): string {
  const ip = h.get("x-real-ip")?.trim() || h.get("x-forwarded-for")?.split(",")[0]?.trim() || "";
  return /^[0-9a-fA-F.:]{3,45}$/.test(ip) ? ip : "";
}
