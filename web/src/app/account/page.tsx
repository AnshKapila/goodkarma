import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Button } from "@/components/ui/button";
import { ChangePasswordForm, SignOutButton } from "@/components/account/AuthForms";
import { getCurrentCustomer } from "@/lib/woo/account";
import { getCustomerOrders, orderStatusLabel } from "@/lib/woo/orders";
import { formatPrice } from "@/lib/money";

export const metadata: Metadata = { title: "Your account | Good Karma", robots: { index: false } };

const dateFormat = new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", year: "numeric" });

export default async function AccountPage() {
  const customer = await getCurrentCustomer();
  if (!customer) redirect("/account/login");

  const orders = await getCustomerOrders(customer.id).catch((err) => {
    console.error(err);
    return null;
  });
  const b = customer.billing;
  const address = [b.address_1, b.address_2, b.city, b.state, b.postcode].filter(Boolean).join(", ");

  return (
    <div className="flex flex-col w-full pb-32">
      <section className="px-6 pt-16 md:pt-24 max-w-[900px] mx-auto w-full">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-12">
          <div>
            <h1 className="text-h1 font-editorial italic text-ink mb-2">Hello, {customer.firstName || "there"}.</h1>
            <p className="text-p1 text-muted-foreground">{customer.email}</p>
          </div>
          <SignOutButton />
        </div>

        <h2 className="text-sm font-bold text-ink uppercase tracking-widest mb-5">Your orders</h2>
        {orders === null ? (
          <p className="text-p1 text-muted-foreground mb-16">We couldn&apos;t load your orders right now. Please refresh in a moment.</p>
        ) : orders.length === 0 ? (
          <div className="bg-paper rounded-2xl p-6 mb-16 flex flex-col items-start gap-4">
            <p className="text-p1 text-muted-foreground">No orders yet.</p>
            <Button href="/products" variant="secondary">Explore the collection</Button>
          </div>
        ) : (
          <ul className="bg-paper rounded-2xl divide-y divide-border mb-16">
            {orders.map((o) => (
              <li key={o.id}>
                <Link
                  href={`/order/${o.id}?key=${encodeURIComponent(o.key)}`}
                  className="flex flex-wrap items-center justify-between gap-x-6 gap-y-1 px-6 py-5 hover:bg-white/50 transition-colors"
                >
                  <span className="font-medium text-ink">#{o.number}</span>
                  <span className="text-sm text-muted-foreground">{dateFormat.format(new Date(o.date))}</span>
                  <span className="text-sm text-muted-foreground">{o.itemCount} {o.itemCount === 1 ? "item" : "items"}</span>
                  <span className="text-sm rounded-full bg-white border border-border px-3 py-1">{orderStatusLabel(o.status)}</span>
                  <span className="font-medium text-ink">{formatPrice(o.total)}</span>
                </Link>
              </li>
            ))}
          </ul>
        )}

        <div className="grid md:grid-cols-2 gap-12">
          <div>
            <h2 className="text-sm font-bold text-ink uppercase tracking-widest mb-5">Saved address</h2>
            {address ? (
              <p className="text-p1 text-ink">
                {[b.first_name, b.last_name].filter(Boolean).join(" ")}
                <br />
                {address}
                {b.phone && (
                  <>
                    <br />
                    {b.phone}
                  </>
                )}
              </p>
            ) : (
              <p className="text-p1 text-muted-foreground">Your delivery address is saved here after your first order.</p>
            )}
          </div>
          <div>
            <h2 className="text-sm font-bold text-ink uppercase tracking-widest mb-5">Change password</h2>
            <ChangePasswordForm />
          </div>
        </div>
      </section>
    </div>
  );
}
