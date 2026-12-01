import { accountApi, setSessionCookie, type SessionResponse } from "@/lib/woo/account";
import { badRequest, errorResponse, readJson, requireJson, str } from "@/lib/woo/route-helpers";
import { firstError, validateLogin } from "@/lib/validation";

export const dynamic = "force-dynamic";

/** POST /api/auth/login  { email, password } → { customer } and sets the session cookie. */
export async function POST(req: Request) {
  const notJson = requireJson(req);
  if (notJson) return notJson;

  const body = await readJson(req);
  const values = { email: str(body, "email").toLowerCase(), password: str(body, "password", false) };
  const invalid = firstError(validateLogin(values));
  if (invalid) return badRequest(invalid.message, invalid.field);

  try {
    const { session, customer } = await accountApi<SessionResponse>("/login", values);
    await setSessionCookie(session);
    return Response.json({ customer });
  } catch (err) {
    return errorResponse(err, { gk_bad_login: "password" });
  }
}
