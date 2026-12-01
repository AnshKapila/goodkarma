"use client";

import { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { useCart } from "@/components/cart/CartProvider";
import { formatPrice } from "@/lib/money";
import { swatchFor } from "@/lib/swatches";
import type { Product, ProductVariation } from "@/lib/woo/types";

const COLOR_ATTR = /colou?r/i;

/** Price, option pickers (colour/size/…) and Add to Bag for one product. */
export function ProductPurchase({ product }: { product: Product }) {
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
      <div className="flex items-baseline gap-3 mb-8">
        <span className="text-xl font-medium text-ink">
          {isVariable && !variation && <span className="text-base text-muted-foreground font-normal">from </span>}
          {formatPrice(price)}
        </span>
        {onSale && regular && regular !== price && (
          <span className="text-base text-muted-foreground line-through">{formatPrice(regular)}</span>
        )}
      </div>

      {options.map((attr) => {
        const isColor = COLOR_ATTR.test(attr.name);
        return (
          <fieldset key={attr.name} className="mb-8">
            <legend className="text-sm font-bold text-ink uppercase tracking-widest mb-4 block">
              {attr.name}
              {selected[attr.name] && <span className="font-normal normal-case tracking-normal text-muted-foreground"> — {selected[attr.name]}</span>}
            </legend>
            <div className={isColor ? "flex flex-wrap gap-4" : "grid grid-cols-4 gap-3"}>
              {attr.options.map((opt) => {
                const active = selected[attr.name] === opt;
                const available = isAvailable(attr.name, opt);
                const swatch = isColor ? swatchFor(opt) : null;
                const choose = () => setSelected((s) => ({ ...s, [attr.name]: opt }));
                return swatch ? (
                  <button
                    key={opt}
                    type="button"
                    onClick={choose}
                    aria-pressed={active}
                    aria-label={`${opt}${available ? "" : " (sold out)"}`}
                    title={opt}
                    className={`w-10 h-10 rounded-full border-2 p-1 transition-colors ${active ? "border-ink" : "border-transparent hover:border-border"} ${available ? "" : "opacity-40"}`}
                  >
                    <span className="block w-full h-full rounded-full border border-border/50" style={{ backgroundColor: swatch }} />
                  </button>
                ) : (
                  <button
                    key={opt}
                    type="button"
                    onClick={choose}
                    aria-pressed={active}
                    className={`py-3 px-2 rounded-xl border text-sm font-medium transition-colors ${
                      active ? "border-ink bg-ink text-white" : "border-border hover:border-ink"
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
