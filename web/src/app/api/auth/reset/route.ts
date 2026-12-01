import { accountApi, setSessionCookie, type SessionResponse } from "@/lib/woo/account";
import { badRequest, errorResponse, readJson, requireJson, str } from "@/lib/woo/route-helpers";
import { firstError, validateReset } from "@/lib/validation";

export const dynamic = "force-dynamic";

/** POST /api/auth/reset  { login, key, password } → { customer }, signed in. Other sessions end. */
export async function POST(req: Request) {
  const notJson = requireJson(req);
  if (notJson) return notJson;

  const body = await readJson(req);
  const values = { login: str(body, "login"), key: str(body, "key"), password: str(body, "password", false) };
  if (!values.login || !values.key) return badRequest("This reset link is incomplete. Request a new one.");
  const invalid = firstError(validateReset(values));
  if (invalid) return badRequest(invalid.message, invalid.field);

  try {
    const { session, customer } = await accountApi<SessionResponse>("/password/reset", values);
    await setSessionCookie(session);
    return Response.json({ customer });
  } catch (err) {
    return errorResponse(err, { gk_weak_password: "password" });
  }
}
