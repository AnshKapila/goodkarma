import Link from "next/link";
import { formatPrice } from "@/lib/money";
import { swatchFor } from "@/lib/swatches";
import type { ProductSummary } from "@/lib/woo/types";

const FALLBACK_IMAGE =
  "https://images.unsplash.com/photo-1571513722275-4b41940f54b8?q=80&w=800&auto=format&fit=crop";

export function ProductCard({ product }: { product: ProductSummary }) {
  const swatch = product.colorLabel ? swatchFor(product.colorLabel) : null;
  const isVariable = product.type === "variable";

  return (
    <Link href={`/products/${product.slug}`} className="group cursor-pointer flex flex-col">
      <div
        className="aspect-[4/5] bg-paper rounded-xl mb-6 flex items-center justify-center border border-border/40 relative overflow-hidden bg-cover bg-center shadow-sm group-hover:shadow-lg transition-all duration-500"
        style={{ backgroundImage: `url(${product.image?.src ?? FALLBACK_IMAGE})` }}
        role="img"
        aria-label={product.image?.alt ?? product.name}
      >
        <div className="absolute inset-0 bg-black/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
        {!product.inStock && (
          <span className="absolute top-4 left-4 bg-white/90 text-ink text-xs font-medium px-3 py-1 rounded-full">Sold out</span>
        )}
        {product.inStock && product.onSale && (
          <span className="absolute top-4 left-4 bg-marigold text-ink text-xs font-medium px-3 py-1 rounded-full">Sale</span>
        )}
      </div>
      <div className="px-2">
        <div className="flex justify-between items-start gap-4 mb-1">
          <h3 className="text-h3 font-medium text-ink group-hover:text-marigold transition-colors">{product.name}</h3>
          <span className="font-medium text-ink shrink-0 text-right">
            {isVariable && <span className="text-p3 text-muted-foreground font-normal">from </span>}
            {formatPrice(product.price)}
            {product.onSale && !isVariable && product.regularPrice && (
              <span className="block text-p3 text-muted-foreground line-through font-normal">{formatPrice(product.regularPrice)}</span>
            )}
          </span>
        </div>
        {product.colorLabel && (
          <div className="flex items-center gap-2">
            {swatch && (
              <div className="w-3 h-3 rounded-full border border-border/50 shadow-sm" style={{ backgroundColor: swatch }} />
            )}
            <p className="text-p3 text-muted-foreground">{product.colorLabel}</p>
          </div>
        )}
      </div>
    </Link>
  );
}
