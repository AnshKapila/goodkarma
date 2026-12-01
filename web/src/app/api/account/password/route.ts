import { accountApi, readSession, setSessionCookie, type SessionResponse } from "@/lib/woo/account";
import { badRequest, errorResponse, readJson, requireJson, str } from "@/lib/woo/route-helpers";
import { firstError, validateChangePassword } from "@/lib/validation";

export const dynamic = "force-dynamic";

/** POST /api/account/password  { currentPassword, newPassword } → { ok }. Signs out other devices. */
export async function POST(req: Request) {
  const notJson = requireJson(req);
  if (notJson) return notJson;

  const session = await readSession();
  if (!session) return Response.json({ error: "Please sign in again." }, { status: 401 });

  const body = await readJson(req);
  const values = { currentPassword: str(body, "currentPassword", false), newPassword: str(body, "newPassword", false) };
  const invalid = firstError(validateChangePassword(values));
  if (invalid) return badRequest(invalid.message, invalid.field);

  try {
    const res = await accountApi<SessionResponse>("/password/change", { ...session, ...values });
    await setSessionCookie(res.session);
    return Response.json({ ok: true });
  } catch (err) {
    return errorResponse(err, {
      gk_wrong_password: "currentPassword",
      gk_weak_password: "newPassword",
      gk_same_password: "newPassword",
    });
  }
}
