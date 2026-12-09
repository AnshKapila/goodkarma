import Link from "next/link";
import { ArrowLeft, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { COLLECTION_PRODUCTS } from "@/data/collection-products";

export default async function ProductDisplayPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const resolvedParams = await params;
  const matchedProduct = COLLECTION_PRODUCTS.find((p) => p.slug === resolvedParams.slug);

  const name =
    matchedProduct?.name ||
    resolvedParams.slug
      .split("-")
      .map((word: string) => word.charAt(0).toUpperCase() + word.slice(1))
      .join(" ");

  const price = matchedProduct?.price || "$36";
  const color = matchedProduct?.color || "Madder Rose";
  const mainImage = matchedProduct?.image || "/images/products/womens-underwear.jpg";
  const detailImage = matchedProduct?.hoverImage || "/images/cellulose-breathability.jpg";

  return (
    <div className="flex flex-col w-full pb-32">
      <section className="px-6 pt-12 md:pt-16 max-w-[1400px] mx-auto w-full">
        {/* Breadcrumbs */}
        <div className="mb-10 animate-in fade-in slide-in-from-bottom-4 duration-700">
          <Link
            href="/products"
            className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-ink transition-colors"
          >
            <ArrowLeft className="w-4 h-4" /> Back to Collection
          </Link>
        </div>

        <div className="grid md:grid-cols-2 gap-12 lg:gap-20">
          {/* Left: Gallery */}
          <div className="flex flex-col gap-6 animate-in fade-in slide-in-from-bottom-4 duration-700 delay-100">
            <div className="aspect-[4/5] bg-[#F3F2EF] rounded-[20px] p-2 border border-border/60">
              <div className="w-full h-full rounded-[14px] overflow-hidden relative">
                <img
                  src={mainImage}
                  alt={name}
                  className="w-full h-full object-cover object-center"
                />
              </div>
            </div>
            {/* Thumbnails */}
            <div className="grid grid-cols-4 gap-4">
              {[mainImage, detailImage, "/images/cotton-hand.png", "/images/botanical-chemistry-swatches.jpg"].map(
                (thumb, i) => (
                  <div
                    key={i}
                    className="aspect-square bg-[#F3F2EF] rounded-xl border border-border/50 overflow-hidden cursor-pointer hover:border-marigold transition-colors"
                  >
                    <img src={thumb} alt={`${name} view ${i + 1}`} className="w-full h-full object-cover" />
                  </div>
                )
              )}
            </div>
          </div>

          {/* Right: Details */}
          <div className="flex flex-col pt-4 md:pt-10 animate-in fade-in slide-in-from-bottom-4 duration-700 delay-200">
            <h1 className="text-h2 font-editorial italic text-ink mb-4">{name}</h1>
            <span className="text-xl font-medium text-ink mb-8 block">{price}</span>

            <p className="text-p1 text-muted-foreground font-light mb-10 leading-relaxed">
              Crafted from 100% GOTS certified organic cotton and naturally dyed with Earth&apos;s ingredients.
              Designed to let your skin breathe, free from synthetic stretch and harsh chemicals.
            </p>

            {/* Colors */}
            <div className="mb-8">
              <span className="text-sm font-bold text-ink uppercase tracking-widest mb-4 block">
                Color — {color}
              </span>
              <div className="flex gap-4">
                <div className="w-10 h-10 rounded-full border-2 border-ink p-1 cursor-pointer">
                  <div className="w-full h-full rounded-full bg-[#A4777E]" />
                </div>
                <div className="w-10 h-10 rounded-full border-2 border-transparent hover:border-border p-1 cursor-pointer transition-colors">
                  <div className="w-full h-full rounded-full bg-[#C98637]" />
                </div>
                <div className="w-10 h-10 rounded-full border-2 border-transparent hover:border-border p-1 cursor-pointer transition-colors">
                  <div className="w-full h-full rounded-full bg-[#F5F2ED] border border-border/50" />
                </div>
              </div>
            </div>

            {/* Sizes */}
            <div className="mb-10">
              <div className="flex justify-between items-center mb-4">
                <span className="text-sm font-bold text-ink uppercase tracking-widest">Size</span>
                <Link
                  href="#"
                  className="text-sm text-muted-foreground hover:text-ink transition-colors underline underline-offset-4 decoration-border"
                >
                  Size Guide
                </Link>
              </div>
              <div className="grid grid-cols-4 gap-3">
                {["XS", "S", "M", "L", "XL", "XXL"].map((size) => (
                  <button
                    key={size}
                    className="py-3 rounded-xl border border-border text-sm font-medium hover:border-ink hover:bg-ink hover:text-white transition-colors"
                  >
                    {size}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-start">
              <Button variant="primary" icon="bag">
                Add to Bag
              </Button>
            </div>

            {/* Certifications & Features */}
            <div className="mt-12 flex flex-col gap-5 border-t border-border/40 pt-10">
              <div className="flex items-start gap-4">
                <div className="w-6 h-6 rounded-full bg-paper flex items-center justify-center shrink-0 mt-0.5">
                  <Check className="w-3 h-3 text-marigold" />
                </div>
                <p className="text-sm text-muted-foreground">
                  <span className="text-ink font-medium">100% GOTS Cotton.</span> Grown without pesticides, safer for soil and skin.
                </p>
              </div>
              <div className="flex items-start gap-4">
                <div className="w-6 h-6 rounded-full bg-paper flex items-center justify-center shrink-0 mt-0.5">
                  <Check className="w-3 h-3 text-mauve" />
                </div>
                <p className="text-sm text-muted-foreground">
                  <span className="text-ink font-medium">Naturally Dyed.</span> Colors extracted from plants and minerals, 100% cruelty-free.
                </p>
              </div>
              <div className="flex items-start gap-4">
                <div className="w-6 h-6 rounded-full bg-paper flex items-center justify-center shrink-0 mt-0.5">
                  <Check className="w-3 h-3 text-sage" />
                </div>
                <p className="text-sm text-muted-foreground">
                  <span className="text-ink font-medium">Dermatologically Gentle.</span> Unblended breathable cellulose free from synthetic elastane next to skin.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
