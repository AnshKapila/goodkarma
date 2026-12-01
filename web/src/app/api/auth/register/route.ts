import { accountApi, setSessionCookie, type SessionResponse } from "@/lib/woo/account";
import { badRequest, errorResponse, readJson, requireJson, str } from "@/lib/woo/route-helpers";
import { firstError, validateRegister } from "@/lib/validation";

export const dynamic = "force-dynamic";

/** POST /api/auth/register  { firstName, lastName, email, password } → { customer }, signed in. */
export async function POST(req: Request) {
  const notJson = requireJson(req);
  if (notJson) return notJson;

  const body = await readJson(req);
  const values = {
    firstName: str(body, "firstName"),
    lastName: str(body, "lastName"),
    email: str(body, "email").toLowerCase(),
    password: str(body, "password", false),
  };
  const invalid = firstError(validateRegister(values));
  if (invalid) return badRequest(invalid.message, invalid.field);

  try {
    const { session, customer } = await accountApi<SessionResponse>("/register", values);
    await setSessionCookie(session);
    return Response.json({ customer });
  } catch (err) {
    return errorResponse(err, {
      gk_email_exists: "email",
      gk_invalid_email: "email",
      gk_invalid_first_name: "firstName",
      gk_invalid_last_name: "lastName",
      gk_weak_password: "password",
    });
  }
}
