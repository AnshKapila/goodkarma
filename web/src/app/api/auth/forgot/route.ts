import { accountApi } from "@/lib/woo/account";
import { badRequest, errorResponse, readJson, requireJson, str } from "@/lib/woo/route-helpers";
import { firstError, validateForgot } from "@/lib/validation";

export const dynamic = "force-dynamic";

/**
 * POST /api/auth/forgot  { email } → { ok: true }
 * Emails a reset link if the account exists; the answer is the same either way.
 */
export async function POST(req: Request) {
  const notJson = requireJson(req);
  if (notJson) return notJson;

  const body = await readJson(req);
  const email = str(body, "email").toLowerCase();
  const invalid = firstError(validateForgot({ email }));
  if (invalid) return badRequest(invalid.message, invalid.field);

  try {
    await accountApi("/password/forgot", { email });
    return Response.json({ ok: true });
  } catch (err) {
    return errorResponse(err, { gk_invalid_email: "email" });
  }
}
