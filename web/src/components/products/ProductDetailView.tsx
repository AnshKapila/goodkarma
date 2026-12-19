"use client";

import { useEffect, useState, type ReactNode } from "react";
import { ProductPurchase } from "@/components/products/ProductPurchase";
import type { Product, ProductImage } from "@/lib/woo/types";

const FALLBACK: ProductImage = { src: "/PLACEHOLDER_product.jpg", alt: "" };
const SLIDE_MS = 3000;
const COLOR_ATTR = /colou?r/i;

/**
 * Product gallery + purchase panel. The gallery cycles through the product's
 * photos every few seconds (paused while the shopper is pointing at it, after
 * they pick a photo or colour, and for reduced-motion users). Hovering a colour
 * swatch previews that colour's variation photo, if WooCommerce has one.
 * `children` is server-rendered copy shown under the Add to Bag button.
 */
export function ProductDetailView({ product, children }: { product: Product; children?: ReactNode }) {
  const slides = product.images.length ? product.images : [{ ...FALLBACK, alt: product.name }];
  const [active, setActive] = useState(0);
  const [hovering, setHovering] = useState(false);
  const [stopped, setStopped] = useState(false);
  const [preview, setPreview] = useState<{ color: string; image: ProductImage } | null>(null);
  const [pinned, setPinned] = useState<ProductImage | null>(null);

  useEffect(() => {
    if (slides.length < 2 || hovering || stopped || preview || pinned) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = setInterval(() => setActive((i) => (i + 1) % slides.length), SLIDE_MS);
    return () => clearInterval(timer);
  }, [slides.length, hovering, stopped, preview, pinned]);

  const colorAttr = product.attributes.find((a) => a.variation && COLOR_ATTR.test(a.name));
  const imageForColor = (color: string) =>
    colorAttr ? (product.variations.find((v) => v.attributes[colorAttr.name] === color && v.image)?.image ?? null) : null;

  const shown = preview?.image ?? pinned ?? slides[Math.min(active, slides.length - 1)];

  return (
    <div className="grid md:grid-cols-2 gap-12 lg:gap-20">
      {/* Gallery */}
      <div className="flex flex-col gap-5" onMouseEnter={() => setHovering(true)} onMouseLeave={() => setHovering(false)}>
        <div className="aspect-[4/5] bg-[#F3F2EF] rounded-[20px] p-2 border border-border/60 relative overflow-hidden">
          <div className="w-full h-full rounded-[14px] overflow-hidden relative">
            {/* eslint-disable-next-line @next/next/no-img-element -- WooCommerce images are remote */}
            <img
              key={shown.src}
              src={shown.src}
              alt={shown.alt || product.name}
              className="w-full h-full object-cover object-center animate-in fade-in duration-700"
            />
            {preview && (
              <div className="absolute bottom-4 left-4 bg-ink/85 backdrop-blur-md text-white text-xs font-medium px-3.5 py-1.5 rounded-full">
                Preview: {preview.color}
              </div>
            )}
          </div>
        </div>

        {slides.length > 1 && (
          <div className="grid grid-cols-4 gap-4">
            {slides.map((img, i) => {
              const current = !preview && !pinned && active === i;
              return (
                <button
                  type="button"
                  key={img.src}
                  onClick={() => {
                    setPinned(null);
                    setStopped(true);
                    setActive(i);
                  }}
                  aria-label={`Show image ${i + 1} of ${slides.length}`}
                  aria-current={current}
                  className={`aspect-square bg-[#F3F2EF] rounded-xl border overflow-hidden transition-all duration-200 ${
                    current ? "border-marigold ring-2 ring-marigold/30 scale-[1.02]" : "border-border/50 hover:border-marigold"
                  }`}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={img.src} alt="" className="w-full h-full object-cover" loading="lazy" />
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Details */}
      <div className="flex flex-col pt-2 md:pt-6">
        <h1 className="text-h2 font-editorial italic text-ink mb-3">{product.name}</h1>
        <ProductPurchase
          product={product}
          onColorHover={(color) => {
            const image = color ? imageForColor(color) : null;
            setPreview(color && image ? { color, image } : null);
          }}
          onColorSelect={(color) => {
            const image = imageForColor(color);
            if (image) setPinned(image);
          }}
        />
        {children}
      </div>
    </div>
  );
}
