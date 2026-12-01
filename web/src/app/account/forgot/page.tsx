import type { Metadata } from "next";
import { AuthShell } from "@/components/account/AuthShell";
import { ForgotForm } from "@/components/account/AuthForms";

export const metadata: Metadata = { title: "Reset your password | Good Karma", robots: { index: false } };

export default function ForgotPage() {
  return (
    <AuthShell title="Forgot your password?" intro="Enter the email you signed up with and we'll send you a link to choose a new one.">
      <ForgotForm />
    </AuthShell>
  );
}
