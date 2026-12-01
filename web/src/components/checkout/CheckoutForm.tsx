"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { useCart } from "@/components/cart/CartProvider";
import { Field, FieldShell, FormError, inputClass } from "@/components/forms/Field";
import { useJsonForm } from "@/components/forms/useJsonForm";
import { formatMinor } from "@/lib/money";
import { validateCheckout } from "@/lib/validation";

type State = { code: string; name: string };

export type CheckoutPrefill = Record<
  "email" | "phone" | "first_name" | "last_name" | "address_1" | "address_2" | "city" | "state" | "postcode",
  string
>;

export function CheckoutForm({ states, prefill }: { states: State[]; prefill: CheckoutPrefill | null }) {
  const { cart, ready, reset } = useCart();
  const router = useRouter();
  const f = useJsonForm<{ orderId: number; orderKey: string }>({
    url: "/api/checkout",
    validate: validateCheckout,
    onSuccess: (data) => {
      reset();
      router.push(`/order/${data.orderId}?key=${encodeURIComponent(data.orderKey)}`);
    },
  });
  const { errors } = f;
  const minor = cart.currencyMinorUnit;
  const v = (name: keyof CheckoutPrefill) => prefill?.[name] || undefined;

  if (!ready) {
    return <p className="text-p1 text-muted-foreground py-16">Loading your bag…</p>;
  }

  if (cart.items.length === 0 && !f.submitting) {
    return (
      <div className="py-16 flex flex-col items-start gap-6">
        <p className="text-p1 text-muted-foreground">Your bag is empty.</p>
        <Button href="/products" variant="secondary">Explore the collection</Button>
      </div>
    );
  }

  return (
    <form noValidate onSubmit={f.onSubmit} onChange={f.onChange} className="grid lg:grid-cols-[1fr_380px] gap-12 lg:gap-16 items-start">
      <div className="flex flex-col gap-10">
        <p className="text-sm text-muted-foreground -mt-6">
          {prefill ? (
            <>Signed in as <span className="text-ink">{prefill.email}</span>. This order will appear in <Link href="/account" className="text-ink underline underline-offset-4 hover:text-marigold">your account</Link>.</>
          ) : (
            <>Have an account? <Link href="/account/login?next=/checkout" className="text-ink underline underline-offset-4 hover:text-marigold">Sign in</Link> for faster checkout, or continue as a guest.</>
          )}
        </p>

        <fieldset className="grid sm:grid-cols-2 gap-5">
          <legend className="text-sm font-bold text-ink uppercase tracking-widest mb-5">Contact</legend>
          <Field label="Email" name="email" type="email" autoComplete="email" inputMode="email" maxLength={100} defaultValue={v("email")} error={errors.email} className="sm:col-span-2" />
          <Field label="Mobile number" name="phone" type="tel" autoComplete="tel" inputMode="tel" maxLength={16} placeholder="10-digit mobile number" defaultValue={v("phone")} error={errors.phone} hint="For delivery updates and to confirm your COD order." className="sm:col-span-2" />
        </fieldset>

        <fieldset className="grid sm:grid-cols-2 gap-5">
          <legend className="text-sm font-bold text-ink uppercase tracking-widest mb-5">Delivery address</legend>
          <Field label="First name" name="first_name" autoComplete="given-name" maxLength={50} defaultValue={v("first_name")} error={errors.first_name} />
          <Field label="Last name" name="last_name" autoComplete="family-name" maxLength={50} defaultValue={v("last_name")} error={errors.last_name} />
          <Field label="Address" name="address_1" autoComplete="address-line1" maxLength={200} placeholder="House no., building, street" defaultValue={v("address_1")} error={errors.address_1} className="sm:col-span-2" />
          <Field label="Apartment, landmark (optional)" name="address_2" autoComplete="address-line2" maxLength={200} defaultValue={v("address_2")} error={errors.address_2} className="sm:col-span-2" />
          <Field label="City" name="city" autoComplete="address-level2" maxLength={100} defaultValue={v("city")} error={errors.city} />
          <Field label="PIN code" name="postcode" autoComplete="postal-code" inputMode="numeric" maxLength={6} defaultValue={v("postcode")} error={errors.postcode} />
          <FieldShell label="State" error={errors.state} className="sm:col-span-2">
            {(control) =>
              states.length > 0 ? (
                <select name="state" defaultValue={v("state") ?? ""} {...control}>
                  <option value="" disabled>Select state</option>
                  {states.map((s) => (
                    <option key={s.code} value={s.code}>{s.name}</option>
                  ))}
                </select>
              ) : (
                <input name="state" autoComplete="address-level1" defaultValue={v("state")} {...control} />
              )
            }
          </FieldShell>
        </fieldset>

        <FieldShell label="Order note (optional)" error={errors.note}>
          {(control) => <textarea name="note" rows={3} maxLength={1000} {...control} className={`${inputClass} h-auto py-3`} />}
        </FieldShell>
      </div>

      {/* Order summary */}
      <aside className="bg-paper rounded-2xl p-6 lg:sticky lg:top-28 flex flex-col gap-5">
        <h2 className="text-sm font-bold text-ink uppercase tracking-widest">Your order</h2>
        <ul className="flex flex-col gap-4">
          {cart.items.map((item) => (
            <li key={item.key} className="flex gap-3">
              <div
                className="w-14 h-16 shrink-0 rounded-lg bg-white border border-border/40 bg-cover bg-center"
                style={item.image ? { backgroundImage: `url(${item.image})` } : undefined}
              />
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-ink truncate">{item.name}</p>
                <p className="text-p3 text-muted-foreground">
                  {[...item.variation.map((v) => v.value), `Qty ${item.quantity}`].join(" · ")}
                </p>
              </div>
              <span className="text-sm font-medium text-ink">{formatMinor(item.lineTotal, minor)}</span>
            </li>
          ))}
        </ul>
        <div className="border-t border-border pt-4 flex flex-col gap-2 text-sm">
          <div className="flex justify-between"><span>Subtotal</span><span>{formatMinor(cart.subtotal, minor)}</span></div>
          {cart.discount > 0 && (
            <div className="flex justify-between"><span>Discount</span><span>−{formatMinor(cart.discount, minor)}</span></div>
          )}
          <div className="flex justify-between text-muted-foreground">
            <span>Shipping</span>
            <span>{cart.shipping === null ? "Calculated on order" : cart.shipping === 0 ? "Free" : formatMinor(cart.shipping, minor)}</span>
          </div>
          <div className="flex justify-between text-base font-medium text-ink pt-2">
            <span>Total</span><span>{formatMinor(cart.total, minor)}</span>
          </div>
        </div>
        <div className="rounded-xl border border-border bg-white p-4 text-sm">
          <p className="font-medium text-ink">Cash on Delivery</p>
          <p className="text-muted-foreground">Pay when your order is delivered.</p>
        </div>
        <FormError message={f.formError} />
        {Object.keys(errors).length > 0 && (
          <p className="text-sm text-red-700" role="alert">Please check the highlighted fields.</p>
        )}
        <Button type="submit" variant="primary" disabled={f.submitting} className="w-full">
          {f.submitting ? "Placing order…" : "Place order"}
        </Button>
      </aside>
    </form>
  );
}
