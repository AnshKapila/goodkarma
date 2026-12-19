import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { formatPrice } from "@/lib/money";
import type { ProductSummary } from "@/lib/woo/types";

const FALLBACK_IMAGE = "/PLACEHOLDER_product.jpg";

/**
 * Product card (design: nested media frame, hover photo cross-fade, arrow badge,
 * price pill). Data comes from WooCommerce: the first product photo is the base
 * image and the second, if there is one, fades in on hover.
 */
export function ProductCard({ product }: { product: ProductSummary }) {
  const isVariable = product.type === "variable";
  const image = product.image ?? { src: FALLBACK_IMAGE, alt: product.name };

  return (
    <Link
      href={`/products/${product.slug}`}
      className="group flex flex-col w-full rounded-[20px] bg-white p-2 border border-border/70 shadow-[0_2px_10px_rgba(17,17,17,0.03)] hover:shadow-[0_14px_34px_rgba(17,17,17,0.08)] hover:-translate-y-1.5 transition-all duration-300 ease-[cubic-bezier(0.23,1,0.32,1)] select-none"
    >
      {/* Media frame */}
      <div className="relative w-full aspect-[4/5] rounded-[14px] bg-[#F3F2EF] overflow-hidden p-2.5 flex justify-between items-start">
        {/* eslint-disable-next-line @next/next/no-img-element -- WooCommerce images are remote and already sized */}
        <img
          src={image.src}
          alt={image.alt || product.name}
          loading="lazy"
          className="absolute inset-0 w-full h-full object-cover object-center transition-transform duration-300 ease-[cubic-bezier(0.23,1,0.32,1)] group-hover:scale-105"
        />
        {product.hoverImage && (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={product.hoverImage.src}
            alt=""
            aria-hidden="true"
            loading="lazy"
            className="absolute inset-0 w-full h-full object-cover object-center opacity-0 blur-[4px] scale-100 group-hover:opacity-100 group-hover:blur-0 group-hover:scale-105 transition-all duration-300 ease-[cubic-bezier(0.23,1,0.32,1)]"
          />
        )}

        {/* Stock / sale badge */}
        <div className="relative z-10">
          {!product.inStock ? (
            <span className="bg-white/95 text-ink text-xs font-medium px-3 py-1.5 rounded-full">Sold out</span>
          ) : product.onSale ? (
            <span className="bg-marigold text-ink text-xs font-medium px-3 py-1.5 rounded-full">Sale</span>
          ) : null}
        </div>

        {/* Arrow badge */}
        <div className="relative z-10 w-[34px] h-[34px] rounded-full bg-white/95 text-ink flex items-center justify-center shadow-xs group-hover:bg-ink group-hover:text-white transition-colors duration-250 ease-[cubic-bezier(0.23,1,0.32,1)]">
          <ArrowUpRight
            className="w-4 h-4 transition-transform duration-250 ease-[cubic-bezier(0.23,1,0.32,1)] group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
            strokeWidth={1.8}
          />
        </div>
      </div>

      {/* Info row */}
      <div className="w-full flex items-end justify-between gap-3 pt-3.5 px-2 pb-1.5">
        <div className="flex-1 min-w-0 flex flex-col items-start gap-[3px]">
          <h3 className="text-[15px] font-medium text-ink leading-snug line-clamp-1 group-hover:text-marigold transition-colors duration-200">
            {product.name}
          </h3>
          {product.colorLabel && (
            <div className="flex items-center text-[13px] text-[#6B6A66] leading-[1.4] truncate max-w-full">
              <span className="truncate">{product.colorLabel}</span>
            </div>
          )}
        </div>

        <div className="h-8 px-[11px] rounded-[9px] bg-[#F3F2EF] flex items-center justify-center shrink-0 gap-1.5">
          {isVariable && <span className="text-[12px] text-[#6B6A66]">from</span>}
          <span className="text-[14px] font-medium text-ink tracking-tight">{formatPrice(product.price)}</span>
          {product.onSale && !isVariable && product.regularPrice && (
            <span className="text-[12px] text-[#6B6A66] line-through">{formatPrice(product.regularPrice)}</span>
          )}
        </div>
      </div>
    </Link>
  );
}
