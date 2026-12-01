import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AuthShell } from "@/components/account/AuthShell";
import { RegisterForm } from "@/components/account/AuthForms";
import { getCurrentCustomer } from "@/lib/woo/account";
import { safeNext } from "@/lib/validation";

export const metadata: Metadata = { title: "Create an account | Good Karma", robots: { index: false } };

export default async function RegisterPage({ searchParams }: { searchParams: Promise<{ next?: string | string[] }> }) {
  const next = safeNext((await searchParams).next);
  if (await getCurrentCustomer()) redirect(next);
  return (
    <AuthShell title="Create an account" intro="Save your address for faster checkout and see all your orders in one place.">
      <RegisterForm next={next} />
    </AuthShell>
  );
}
