import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { ProductCard } from "@/components/products/ProductCard";
import { getCategories, getProducts } from "@/lib/woo/catalog";

export const metadata: Metadata = {
  title: "The Collection | Good Karma",
  description: "A considered range of everyday essentials, naturally dyed and thoughtfully crafted.",
};

export default async function ProductsPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string }>;
}) {
  const { category } = await searchParams;
  const categories = await getCategories();
  const active = categories.find((c) => c.slug === category) ?? null;
  const products = await getProducts({ categoryId: active?.id });

  return (
    <div className="flex flex-col w-full pb-32">
      <section className="px-6 pt-16 md:pt-24 max-w-[1400px] mx-auto w-full">
        <Link href="/" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-ink transition-colors mb-12 animate-in fade-in slide-in-from-bottom-4 duration-1000 ease-out">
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
        </div>

        {/* Category filter pills (WooCommerce product categories) */}
        {categories.length > 0 && (
          <nav aria-label="Filter by category" className="flex items-center gap-3 overflow-x-auto pb-4 mb-12 scrollbar-none animate-in fade-in duration-1000 delay-200">
            {[{ slug: "", name: "All Collection" }, ...categories].map((cat) => {
              const isActive = (active?.slug ?? "") === cat.slug;
              return (
                <Link
                  key={cat.slug || "all"}
                  href={cat.slug ? `/products?category=${cat.slug}` : "/products"}
                  scroll={false}
                  aria-current={isActive ? "page" : undefined}
                  className={`rounded-full px-5 py-2.5 text-sm font-medium transition-all whitespace-nowrap ${
                    isActive
                      ? "bg-ink text-white shadow-sm"
                      : "bg-paper text-ink/80 hover:bg-ink/10 border border-border/50"
                  }`}
                >
                  {cat.name}
                </Link>
              );
            })}
          </nav>
        )}

        {products.length === 0 ? (
          <p className="text-p1 text-muted-foreground py-24 text-center">
            New pieces are on their way. Check back soon.
          </p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-8 gap-y-16 animate-in fade-in duration-1000 delay-300 fill-mode-both">
            {products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
