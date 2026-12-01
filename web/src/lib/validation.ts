// Form validation shared by the browser (inline errors) and the API routes
// (the real check). Password rules mirror gk_password_problem() in the
// WordPress mu-plugin; keep the two in sync.

export type FieldErrors = Record<string, string>;
type Values = Record<string, unknown>;

const str = (v: unknown) => (typeof v === "string" ? v.trim() : "");

/* ---------- single fields ---------- */

export function emailError(v: unknown): string | null {
  const s = str(v);
  if (!s) return "Enter your email address.";
  if (s.length > 100 || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(s)) return "Enter a valid email address, like name@example.com.";
  return null;
}

export const PASSWORD_RULES = [
  { label: "At least 8 characters", test: (p: string) => p.length >= 8 },
  { label: "A letter", test: (p: string) => /[A-Za-z]/.test(p) },
  { label: "A number", test: (p: string) => /[0-9]/.test(p) },
] as const;

export function passwordError(v: unknown, email?: unknown): string | null {
  const p = typeof v === "string" ? v : "";
  if (!p) return "Enter a password.";
  if (p.length < 8) return "Password must be at least 8 characters.";
  if (p.length > 128) return "Password must be 128 characters or fewer.";
  if (!/[A-Za-z]/.test(p) || !/[0-9]/.test(p)) return "Password must include at least one letter and one number.";
  if (str(email) && p.toLowerCase() === str(email).toLowerCase()) return "Password can't be your email address.";
  return null;
}

export function nameError(v: unknown, label: string): string | null {
  const s = str(v);
  if (!s) return `Enter your ${label}.`;
  if (s.length > 50) return `${capitalise(label)} must be 50 characters or fewer.`;
  if (!/^[\p{L}\p{M}][\p{L}\p{M} .'-]*$/u.test(s)) return `${capitalise(label)} can only contain letters, spaces, hyphens and apostrophes.`;
  return null;
}

/** Indian mobile number → 10 digits (drops +91 / 0 prefixes and spaces), or "" if invalid. */
export function normalizePhone(v: unknown): string {
  let d = str(v).replace(/\D/g, "");
  if (d.length === 12 && d.startsWith("91")) d = d.slice(2);
  else if (d.length === 11 && d.startsWith("0")) d = d.slice(1);
  return /^[6-9]\d{9}$/.test(d) ? d : "";
}

export function phoneError(v: unknown): string | null {
  if (!str(v)) return "Enter your mobile number.";
  return normalizePhone(v) ? null : "Enter a valid 10-digit Indian mobile number.";
}

export function pinError(v: unknown): string | null {
  const s = str(v);
  if (!s) return "Enter your PIN code.";
  return /^[1-9][0-9]{5}$/.test(s) ? null : "Enter a valid 6-digit PIN code.";
}

function requiredError(v: unknown, message: string, max = 200): string | null {
  const s = str(v);
  if (!s) return message;
  return s.length > max ? `Please keep this under ${max} characters.` : null;
}

/* ---------- whole forms ---------- */

function collect(checks: Record<string, string | null>): FieldErrors {
  return Object.fromEntries(Object.entries(checks).filter((e): e is [string, string] => e[1] !== null));
}

export const validateLogin = (v: Values) =>
  collect({ email: emailError(v.email), password: typeof v.password === "string" && v.password ? null : "Enter your password." });

export const validateRegister = (v: Values) =>
  collect({
    firstName: nameError(v.firstName, "first name"),
    lastName: nameError(v.lastName, "last name"),
    email: emailError(v.email),
    password: passwordError(v.password, v.email),
  });

export const validateForgot = (v: Values) => collect({ email: emailError(v.email) });

export const validateReset = (v: Values) => collect({ password: passwordError(v.password) });

export const validateChangePassword = (v: Values) =>
  collect({
    currentPassword: typeof v.currentPassword === "string" && v.currentPassword ? null : "Enter your current password.",
    newPassword:
      passwordError(v.newPassword) ??
      (v.newPassword === v.currentPassword ? "Choose a password different from your current one." : null),
  });

export const validateCheckout = (v: Values) =>
  collect({
    email: emailError(v.email),
    phone: phoneError(v.phone),
    first_name: nameError(v.first_name, "first name"),
    last_name: nameError(v.last_name, "last name"),
    address_1: requiredError(v.address_1, "Enter your house number, building and street."),
    address_2: str(v.address_2).length > 200 ? "Please keep this under 200 characters." : null,
    city: requiredError(v.city, "Enter your city.", 100),
    state: requiredError(v.state, "Select your state.", 100),
    postcode: pinError(v.postcode),
    note: str(v.note).length > 1000 ? "Please keep the note under 1000 characters." : null,
  });

export function firstError(errors: FieldErrors): { field: string; message: string } | null {
  const [entry] = Object.entries(errors);
  return entry ? { field: entry[0], message: entry[1] } : null;
}

/** Only allow same-site relative paths as a post-login redirect. */
export function safeNext(next: unknown, fallback = "/account"): string {
  return typeof next === "string" && next.startsWith("/") && !next.startsWith("//") && !next.startsWith("/\\")
    ? next
    : fallback;
}

function capitalise(s: string) {
  return s.charAt(0).toUpperCase() + s.slice(1);
}
