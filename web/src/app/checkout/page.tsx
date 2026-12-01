import type { Metadata } from "next";
import { CheckoutForm, type CheckoutPrefill } from "@/components/checkout/CheckoutForm";
import { getIndianStates } from "@/lib/woo/catalog";
import { getCurrentCustomer } from "@/lib/woo/account";

export const metadata: Metadata = {
  title: "Checkout | Good Karma",
  robots: { index: false },
};

export default async function CheckoutPage() {
  const [states, customer] = await Promise.all([getIndianStates().catch(() => []), getCurrentCustomer()]);
  const b = customer?.billing ?? {};
  const prefill: CheckoutPrefill | null = customer && {
    email: b.email || customer.email,
    phone: b.phone ?? "",
    first_name: b.first_name || customer.firstName,
    last_name: b.last_name || customer.lastName,
    address_1: b.address_1 ?? "",
    address_2: b.address_2 ?? "",
    city: b.city ?? "",
    state: b.state ?? "",
    postcode: b.postcode ?? "",
  };

  return (
    <div className="flex flex-col w-full pb-32">
      <section className="px-6 pt-16 md:pt-24 max-w-[1100px] mx-auto w-full">
        <h1 className="text-h1 font-editorial italic text-ink mb-12">Checkout</h1>
        <CheckoutForm states={states} prefill={prefill} />
      </section>
    </div>
  );
}
