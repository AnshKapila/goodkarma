import { accountApi, clearSessionCookie, readSession } from "@/lib/woo/account";
import { requireJson } from "@/lib/woo/route-helpers";

export const dynamic = "force-dynamic";

/** POST /api/auth/logout — ends the WordPress session and clears the cookie. */
export async function POST(req: Request) {
  const notJson = requireJson(req);
  if (notJson) return notJson;

  const session = await readSession();
  if (session) {
    await accountApi("/logout", session).catch((err) => console.error("logout failed", err));
  }
  await clearSessionCookie();
  return Response.json({ ok: true });
}
