"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Field, FormError, PasswordField } from "@/components/forms/Field";
import { useJsonForm } from "@/components/forms/useJsonForm";
import {
  validateChangePassword,
  validateForgot,
  validateLogin,
  validateRegister,
  validateReset,
} from "@/lib/validation";

const linkClass = "text-ink underline underline-offset-4 hover:text-marigold";

function withNext(path: string, next: string) {
  return next === "/account" ? path : `${path}?next=${encodeURIComponent(next)}`;
}

function useGoTo() {
  const router = useRouter();
  return (path: string) => {
    router.replace(path);
    router.refresh();
  };
}

export function LoginForm({ next }: { next: string }) {
  const goTo = useGoTo();
  const f = useJsonForm({ url: "/api/auth/login", validate: validateLogin, onSuccess: () => goTo(next) });
  return (
    <form noValidate onSubmit={f.onSubmit} onChange={f.onChange} className="flex flex-col gap-5">
      <Field label="Email" name="email" type="email" autoComplete="email" inputMode="email" error={f.errors.email} />
      <PasswordField label="Password" name="password" autoComplete="current-password" error={f.errors.password} />
      <Link href="/account/forgot" className={`text-sm self-end -mt-2 ${linkClass}`}>Forgot your password?</Link>
      <FormError message={f.formError} />
      <Button type="submit" variant="primary" icon="none" disabled={f.submitting} className="w-full">
        {f.submitting ? "Signing in…" : "Sign in"}
      </Button>
      <p className="text-sm text-muted-foreground text-center">
        New to Good Karma? <Link href={withNext("/account/register", next)} className={linkClass}>Create an account</Link>
      </p>
    </form>
  );
}

export function RegisterForm({ next }: { next: string }) {
  const goTo = useGoTo();
  const f = useJsonForm({ url: "/api/auth/register", validate: validateRegister, onSuccess: () => goTo(next) });
  return (
    <form noValidate onSubmit={f.onSubmit} onChange={f.onChange} className="flex flex-col gap-5">
      <div className="grid sm:grid-cols-2 gap-5">
        <Field label="First name" name="firstName" autoComplete="given-name" maxLength={50} error={f.errors.firstName} />
        <Field label="Last name" name="lastName" autoComplete="family-name" maxLength={50} error={f.errors.lastName} />
      </div>
      <Field label="Email" name="email" type="email" autoComplete="email" inputMode="email" maxLength={100} error={f.errors.email} />
      <PasswordField label="Password" name="password" autoComplete="new-password" maxLength={128} showRules error={f.errors.password} />
      <FormError message={f.formError} />
      <Button type="submit" variant="primary" icon="none" disabled={f.submitting} className="w-full">
        {f.submitting ? "Creating account…" : "Create account"}
      </Button>
      <p className="text-sm text-muted-foreground text-center">
        Already have an account? <Link href={withNext("/account/login", next)} className={linkClass}>Sign in</Link>
      </p>
    </form>
  );
}

export function ForgotForm() {
  const [sentTo, setSentTo] = useState<string | null>(null);
  const f = useJsonForm({
    url: "/api/auth/forgot",
    validate: validateForgot,
    stayOnPage: true,
    onSuccess: (_data, values) => setSentTo(values.email),
  });

  if (sentTo) {
    return (
      <div className="flex flex-col gap-6" role="status">
        <p className="text-p1 text-ink">
          If there&apos;s an account for <span className="font-medium">{sentTo}</span>, we&apos;ve emailed it a link to
          reset the password. The link works for 24 hours.
        </p>
        <p className="text-sm text-muted-foreground">
          Nothing arrived after a few minutes? Check your spam folder, or{" "}
          <button type="button" className={linkClass} onClick={() => setSentTo(null)}>try again</button>.
        </p>
        <Link href="/account/login" className={`text-sm ${linkClass}`}>Back to sign in</Link>
      </div>
    );
  }

  return (
    <form noValidate onSubmit={f.onSubmit} onChange={f.onChange} className="flex flex-col gap-5">
      <Field label="Email" name="email" type="email" autoComplete="email" inputMode="email" error={f.errors.email} />
      <FormError message={f.formError} />
      <Button type="submit" variant="primary" icon="none" disabled={f.submitting} className="w-full">
        {f.submitting ? "Sending…" : "Email me a reset link"}
      </Button>
      <Link href="/account/login" className={`text-sm text-center ${linkClass}`}>Back to sign in</Link>
    </form>
  );
}

export function ResetForm({ login, resetKey }: { login: string; resetKey: string }) {
  const goTo = useGoTo();
  const f = useJsonForm({ url: "/api/auth/reset", validate: validateReset, onSuccess: () => goTo("/account") });
  return (
    <form noValidate onSubmit={f.onSubmit} onChange={f.onChange} className="flex flex-col gap-5">
      <input type="hidden" name="login" value={login} />
      <input type="hidden" name="key" value={resetKey} />
      <PasswordField label="New password" name="password" autoComplete="new-password" maxLength={128} showRules error={f.errors.password} />
      <FormError message={f.formError} />
      {f.formError?.includes("expired") && (
        <Link href="/account/forgot" className={`text-sm ${linkClass}`}>Request a new reset link</Link>
      )}
      <Button type="submit" variant="primary" icon="none" disabled={f.submitting} className="w-full">
        {f.submitting ? "Saving…" : "Save new password"}
      </Button>
    </form>
  );
}

export function ChangePasswordForm() {
  const [done, setDone] = useState(false);
  const [formKey, setFormKey] = useState(0); // remount to clear the fields after success
  const f = useJsonForm({
    url: "/api/account/password",
    validate: validateChangePassword,
    stayOnPage: true,
    onSuccess: () => {
      setFormKey((k) => k + 1);
      setDone(true);
    },
  });
  return (
    <form
      key={formKey}
      noValidate
      onSubmit={f.onSubmit}
      onChange={(e) => {
        setDone(false);
        f.onChange(e);
      }}
      className="flex flex-col gap-5 max-w-[420px]"
    >
      <PasswordField label="Current password" name="currentPassword" autoComplete="current-password" error={f.errors.currentPassword} />
      <PasswordField label="New password" name="newPassword" autoComplete="new-password" maxLength={128} showRules error={f.errors.newPassword} />
      <FormError message={f.formError} />
      {done && (
        <p className="text-sm text-sage" role="status">Password updated. You&apos;ve been signed out on other devices.</p>
      )}
      <Button type="submit" variant="secondary" icon="none" disabled={f.submitting} className="w-full sm:w-auto self-start">
        {f.submitting ? "Updating…" : "Update password"}
      </Button>
    </form>
  );
}

export function SignOutButton() {
  const goTo = useGoTo();
  const [busy, setBusy] = useState(false);
  async function signOut() {
    setBusy(true);
    await fetch("/api/auth/logout", { method: "POST", headers: { "Content-Type": "application/json" }, body: "{}" }).catch(() => {});
    goTo("/");
  }
  return (
    <button type="button" onClick={signOut} disabled={busy} className={`text-sm ${linkClass} disabled:opacity-50`}>
      {busy ? "Signing out…" : "Sign out"}
    </button>
  );
}
