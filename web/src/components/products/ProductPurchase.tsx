"use client";

import { useMemo, useState, type ReactNode } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { useCart } from "@/components/cart/CartProvider";
import { formatPrice } from "@/lib/money";
import { swatchFor } from "@/lib/swatches";
import type { Product, ProductVariation } from "@/lib/woo/types";

const COLOR_ATTR = /colou?r/i;

type Props = {
  product: Product;
  /** Shown between the price and the option pickers (the product's short description). */
  intro?: ReactNode;
  /** A colour swatch is hovered (or left: null), so the gallery can preview it. */
  onColorHover?: (color: string | null) => void;
  onColorSelect?: (color: string) => void;
};

/** Price, option pickers (colour/size/…) and Add to Bag for one product. */
export function ProductPurchase({ product, intro, onColorHover, onColorSelect }: Props) {
  const { addItem, busy, error } = useCart();
  const options = product.attributes.filter((a) => a.variation);

  // Preselect attributes that have a single option.
  const [selected, setSelected] = useState<Record<string, string>>(() =>
    Object.fromEntries(options.filter((a) => a.options.length === 1).map((a) => [a.name, a.options[0]])),
  );

  const variation: ProductVariation | null = useMemo(() => {
    if (product.type !== "variable") return null;
    if (options.some((a) => !selected[a.name])) return null;
    // A variation attribute missing from the variation means "any value".
    return (
      product.variations.find((v) =>
        options.every((a) => !v.attributes[a.name] || v.attributes[a.name] === selected[a.name]),
      ) ?? null
    );
  }, [product, options, selected]);

  const isAvailable = (name: string, value: string) =>
    product.variations.some(
      (v) =>
        v.inStock &&
        (!v.attributes[name] || v.attributes[name] === value) &&
        options.every((a) => a.name === name || !selected[a.name] || !v.attributes[a.name] || v.attributes[a.name] === selected[a.name]),
    );

  const isVariable = product.type === "variable";
  const allChosen = options.every((a) => selected[a.name]);
  const price = variation?.price ?? product.price;
  const regular = variation ? variation.regularPrice : product.regularPrice;
  const onSale = variation ? variation.onSale : product.onSale;
  const inStock = isVariable ? (variation ? variation.inStock : true) : product.inStock;
  const canAdd = !busy && inStock && (!isVariable || (allChosen && variation !== null));

  const label = !inStock
    ? "Sold out"
    : isVariable && !allChosen
      ? `Select ${options.filter((a) => !selected[a.name]).map((a) => a.name.toLowerCase()).join(" & ")}`
      : isVariable && !variation
        ? "Unavailable"
        : busy
          ? "Adding…"
          : "Add to Bag";

  const onAdd = () => {
    if (!canAdd) return;
    addItem({
      id: variation?.id ?? product.id,
      quantity: 1,
      variation: variation ? options.map((a) => ({ attribute: a.name, value: selected[a.name] })) : undefined,
    });
  };

  return (
    <>
      <div className="flex items-baseline gap-3 mb-6">
        <span className="text-2xl font-medium text-ink">
          {isVariable && !variation && <span className="text-base text-muted-foreground font-normal">from </span>}
          {formatPrice(price)}
        </span>
        {onSale && regular && regular !== price && (
          <span className="text-base text-muted-foreground line-through">{formatPrice(regular)}</span>
        )}
      </div>

      {intro}

      {options.map((attr) => {
        const isColor = COLOR_ATTR.test(attr.name);
        return (
          <fieldset key={attr.name} className="mb-8">
            <legend className="w-full flex justify-between items-center gap-4 mb-4">
              <span className="text-sm font-bold text-ink uppercase tracking-widest">
                {attr.name}
                {selected[attr.name] && <span className="font-normal normal-case tracking-normal text-muted-foreground"> — {selected[attr.name]}</span>}
              </span>
              {/size/i.test(attr.name) && (
                <Link
                  href="/educate/skin-science"
                  className="text-sm text-muted-foreground hover:text-ink transition-colors underline underline-offset-4 decoration-border"
                >
                  Size &amp; Fit Science
                </Link>
              )}
            </legend>
            <div className={isColor ? "flex flex-wrap gap-4 pt-1" : "grid grid-cols-4 gap-3"}>
              {attr.options.map((opt) => {
                const active = selected[attr.name] === opt;
                const available = isAvailable(attr.name, opt);
                const swatch = isColor ? swatchFor(opt) : null;
                const choose = () => {
                  setSelected((s) => ({ ...s, [attr.name]: opt }));
                  if (isColor) onColorSelect?.(opt);
                };
                return swatch ? (
                  <div key={opt} className="relative group/color">
                    {/* Colour name pop-up on hover */}
                    <span className="pointer-events-none absolute -top-9 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-ink px-2.5 py-1 text-[11px] font-medium text-white opacity-0 translate-y-1 group-hover/color:opacity-100 group-hover/color:translate-y-0 transition-all duration-200 shadow-md z-20">
                      {opt}
                    </span>
                    <button
                      type="button"
                      onClick={choose}
                      onMouseEnter={() => onColorHover?.(opt)}
                      onMouseLeave={() => onColorHover?.(null)}
                      onFocus={() => onColorHover?.(opt)}
                      onBlur={() => onColorHover?.(null)}
                      aria-pressed={active}
                      aria-label={`${opt}${available ? "" : " (sold out)"}`}
                      className={`w-11 h-11 rounded-full p-1 border-2 transition-all duration-250 ease-out hover:scale-110 ${
                        active ? "border-ink shadow-sm" : "border-transparent hover:border-marigold"
                      } ${available ? "" : "opacity-40"}`}
                    >
                      <span className="block w-full h-full rounded-full border border-black/10" style={{ backgroundColor: swatch }} />
                    </button>
                  </div>
                ) : (
                  <button
                    key={opt}
                    type="button"
                    onClick={choose}
                    aria-pressed={active}
                    className={`py-3 px-2 rounded-xl border text-sm font-medium transition-all duration-200 ease-out hover:-translate-y-0.5 hover:shadow-xs ${
                      active ? "border-ink bg-ink text-white" : "border-border text-ink hover:border-ink hover:bg-ink hover:text-white"
                    } ${available ? "" : "opacity-40 line-through"}`}
                  >
                    {opt}
                  </button>
                );
              })}
            </div>
          </fieldset>
        );
      })}

      <Button variant="primary" icon="bag" fullWidthMobile={true} disabled={!canAdd} onClick={onAdd}>
        {label}
      </Button>
      {error && <p className="text-sm text-red-700 mt-3" role="alert">{error}</p>}
      <p className="text-p3 text-muted-foreground mt-4">Cash on Delivery available across India.</p>
    </>
  );
}
