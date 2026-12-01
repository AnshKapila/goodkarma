import type { Metadata } from "next";
import Link from "next/link";
import { AuthShell } from "@/components/account/AuthShell";
import { ResetForm } from "@/components/account/AuthForms";

export const metadata: Metadata = {
  title: "Choose a new password | Good Karma",
  robots: { index: false },
  referrer: "no-referrer", // the reset key is in the URL
};

export default async function ResetPage({
  searchParams,
}: {
  searchParams: Promise<{ login?: string | string[]; key?: string | string[] }>;
}) {
  const { login, key } = await searchParams;
  if (typeof login !== "string" || typeof key !== "string" || !login || !key) {
    return (
      <AuthShell title="Link not valid" intro="This password reset link is incomplete. Request a new one and use the link from the latest email.">
        <Link href="/account/forgot" className="text-ink underline underline-offset-4 hover:text-marigold">Request a new link</Link>
      </AuthShell>
    );
  }
  return (
    <AuthShell title="Choose a new password" intro="After saving, you'll be signed in here and signed out everywhere else.">
      <ResetForm login={login} resetKey={key} />
    </AuthShell>
  );
}
