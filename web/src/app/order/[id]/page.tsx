import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { formatPrice } from "@/lib/money";
import { getOrder } from "@/lib/woo/orders";

export const metadata: Metadata = {
  title: "Order confirmed | Good Karma",
  robots: { index: false },
};

export default async function OrderPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ key?: string }>;
}) {
  const [{ id }, { key }] = await Promise.all([params, searchParams]);
  const orderId = Number(id);
  const order = Number.isInteger(orderId) && key ? await getOrder(orderId, key) : null;
  if (!order) notFound();

  return (
    <div className="flex flex-col w-full pb-32">
      <section className="px-6 pt-16 md:pt-24 max-w-[720px] mx-auto w-full">
        <CheckCircle2 className="w-10 h-10 text-sage mb-6" strokeWidth={1.5} />
        <h1 className="text-h1 font-editorial italic text-ink mb-4">Thank you, {order.firstName}.</h1>
        <p className="text-p1 text-muted-foreground mb-12">
          Your order <span className="text-ink font-medium">#{order.number}</span> has been placed. A confirmation
          has been sent to {order.email}. You&apos;ll pay {formatPrice(order.total)} on delivery.
        </p>

        <div className="bg-paper rounded-2xl p-6 flex flex-col gap-5">
          <ul className="flex flex-col gap-3">
            {order.items.map((item, i) => (
              <li key={i} className="flex justify-between gap-4 text-sm">
                <div>
                  <p className="font-medium text-ink">{item.name} × {item.quantity}</p>
                  {item.meta && <p className="text-p3 text-muted-foreground">{item.meta}</p>}
                </div>
                <span className="text-ink">{formatPrice(item.total)}</span>
              </li>
            ))}
          </ul>
          <div className="border-t border-border pt-4 flex flex-col gap-2 text-sm">
            <div className="flex justify-between text-muted-foreground">
              <span>Shipping</span>
              <span>{Number(order.shippingTotal) > 0 ? formatPrice(order.shippingTotal) : "Free"}</span>
            </div>
            <div className="flex justify-between text-base font-medium text-ink">
              <span>Total</span><span>{formatPrice(order.total)}</span>
            </div>
          </div>
          <div className="border-t border-border pt-4 grid sm:grid-cols-2 gap-4 text-sm">
            <div>
              <p className="font-medium text-ink mb-1">Delivering to</p>
              <p className="text-muted-foreground">{order.address}</p>
            </div>
            <div>
              <p className="font-medium text-ink mb-1">Payment</p>
              <p className="text-muted-foreground">{order.paymentTitle}</p>
            </div>
          </div>
        </div>

        <div className="mt-12">
          <Button href="/products" variant="secondary">Continue shopping</Button>
        </div>
      </section>
    </div>
  );
}
