import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AuthShell } from "@/components/account/AuthShell";
import { LoginForm } from "@/components/account/AuthForms";
import { getCurrentCustomer } from "@/lib/woo/account";
import { safeNext } from "@/lib/validation";

export const metadata: Metadata = { title: "Sign in | Good Karma", robots: { index: false } };

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string | string[] }> }) {
  const next = safeNext((await searchParams).next);
  if (await getCurrentCustomer()) redirect(next);
  return (
    <AuthShell title="Sign in" intro="Track your orders and check out faster.">
      <LoginForm next={next} />
    </AuthShell>
  );
}
