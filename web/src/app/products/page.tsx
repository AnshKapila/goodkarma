import { Button } from "@/components/ui/button";
import Link from "next/link";
import { ArrowLeft, SlidersHorizontal } from "lucide-react";
import { ProductCard } from "@/components/products/ProductCard";
import { COLLECTION_PRODUCTS } from "@/data/collection-products";

export default function ProductsPage() {
  return (
    <div className="flex flex-col w-full pb-32">
      <section className="px-6 pt-16 md:pt-24 max-w-[1400px] mx-auto w-full">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-ink transition-colors mb-12 animate-in fade-in slide-in-from-bottom-4 duration-1000 ease-out"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Home
        </Link>
        <div className="flex flex-col md:flex-row justify-between items-end mb-16 gap-8 animate-in fade-in slide-in-from-bottom-4 duration-1000 delay-150 ease-out">
          <div>
            <h1 className="text-h1 font-editorial italic text-ink mb-4">
              The Collection
            </h1>
            <p className="text-p1 text-muted-foreground max-w-[500px] font-light">
              A considered range of everyday essentials, naturally dyed and thoughtfully crafted.
            </p>
          </div>
          <Button variant="secondary" icon="none">
            <SlidersHorizontal className="w-[18px] h-[18px]" /> Filter
          </Button>
        </div>

        {/* Concern Filter Pills */}
        <div className="flex items-center gap-3 overflow-x-auto pb-4 mb-12 scrollbar-none animate-in fade-in duration-1000 delay-200">
          {["All Collection", "Daily Comfort", "New Mothers", "Fertility & Wellness", "Little Ones"].map((cat, i) => (
            <button
              key={cat}
              className={`rounded-full px-5 py-2.5 text-sm font-medium transition-all whitespace-nowrap ${
                i === 0
                  ? "bg-ink text-white shadow-sm"
                  : "bg-paper text-ink/80 hover:bg-ink/10 border border-border/50"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Product Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-5 animate-in fade-in duration-1000 delay-300 fill-mode-both">
          {COLLECTION_PRODUCTS.map((product) => (
            <ProductCard key={product.slug} product={product} />
          ))}
        </div>
      </section>
    </div>
  );
}
