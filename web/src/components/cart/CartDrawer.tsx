"use client";

import Link from "next/link";
import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { Minus, Plus, ShoppingBag, Trash2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { formatMinor } from "@/lib/money";
import { useCart } from "./CartProvider";

export function CartDrawer() {
  const { cart, isOpen, close, busy, error, updateQuantity, removeItem } = useCart();
  const pathname = usePathname();
  const minor = cart.currencyMinorUnit;

  // Close on navigation and on Escape; lock page scroll while open.
  useEffect(() => close(), [pathname]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && close();
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [isOpen, close]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[60] bg-black/50 animate-in fade-in duration-200" onClick={close}>
      <aside
        role="dialog"
        aria-modal="true"
        aria-label="Your bag"
        onClick={(e) => e.stopPropagation()}
        className="absolute top-0 right-0 h-full w-full max-w-[420px] bg-white shadow-2xl flex flex-col animate-in slide-in-from-right duration-300"
      >
        <div className="flex items-center justify-between px-6 py-5 border-b border-border/50">
          <h2 className="text-h3 font-editorial italic text-ink">
            Your Bag {cart.itemsCount > 0 && <span className="text-muted-foreground not-italic text-base">({cart.itemsCount})</span>}
          </h2>
          <button onClick={close} className="p-1 rounded-lg text-ink/70 hover:text-ink hover:bg-black/5" aria-label="Close bag">
            <X className="w-5 h-5" />
          </button>
        </div>

        {cart.items.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center gap-6 px-6 text-center">
            <ShoppingBag className="w-10 h-10 text-muted-foreground" strokeWidth={1.25} />
            <p className="text-p1 text-muted-foreground">Your bag is empty.</p>
            <Button href="/products" variant="secondary">Explore the collection</Button>
          </div>
        ) : (
          <>
            <ul className={`flex-1 overflow-y-auto px-6 divide-y divide-border/50 transition-opacity ${busy ? "opacity-60" : ""}`}>
              {cart.items.map((item) => (
                <li key={item.key} className="flex gap-4 py-5">
                  <div
                    className="w-20 h-24 shrink-0 rounded-lg bg-paper border border-border/40 bg-cover bg-center"
                    style={item.image ? { backgroundImage: `url(${item.image})` } : undefined}
                  />
                  <div className="flex-1 min-w-0 flex flex-col">
                    <div className="flex justify-between gap-3">
                      {item.slug ? (
                        <Link href={`/products/${item.slug}`} className="font-medium text-ink hover:text-marigold truncate">
                          {item.name}
                        </Link>
                      ) : (
                        <span className="font-medium text-ink truncate">{item.name}</span>
                      )}
                      <span className="font-medium text-ink shrink-0">{formatMinor(item.lineTotal, minor)}</span>
                    </div>
                    {item.variation.length > 0 && (
                      <p className="text-p3 text-muted-foreground mt-0.5">
                        {item.variation.map((v) => v.value).join(" · ")}
                      </p>
                    )}
                    <div className="mt-auto pt-3 flex items-center justify-between">
                      <div className="flex items-center border border-border rounded-full">
                        <button
                          className="p-2 disabled:opacity-30"
                          aria-label={`Decrease quantity of ${item.name}`}
                          disabled={busy || item.quantity <= 1}
                          onClick={() => updateQuantity(item.key, item.quantity - 1)}
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="w-6 text-center text-sm font-medium" aria-live="polite">{item.quantity}</span>
                        <button
                          className="p-2 disabled:opacity-30"
                          aria-label={`Increase quantity of ${item.name}`}
                          disabled={busy || item.quantity >= item.maxQuantity}
                          onClick={() => updateQuantity(item.key, item.quantity + 1)}
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <button
                        className="p-2 text-muted-foreground hover:text-ink disabled:opacity-30"
                        aria-label={`Remove ${item.name}`}
                        disabled={busy}
                        onClick={() => removeItem(item.key)}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>

            <div className="border-t border-border/50 px-6 py-5 flex flex-col gap-4">
              {error && <p className="text-sm text-red-700" role="alert">{error}</p>}
              <div className="flex justify-between text-ink">
                <span>Subtotal</span>
                <span className="font-medium">{formatMinor(cart.subtotal, minor)}</span>
              </div>
              <p className="text-p3 text-muted-foreground -mt-2">Shipping calculated at checkout. Cash on Delivery available.</p>
              <Button href="/checkout" variant="primary" className="w-full">Checkout</Button>
            </div>
          </>
        )}
      </aside>
    </div>
  );
}
