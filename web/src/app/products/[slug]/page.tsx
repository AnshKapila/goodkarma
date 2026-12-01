import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Check } from "lucide-react";
import { ProductGallery } from "@/components/products/ProductGallery";
import { ProductPurchase } from "@/components/products/ProductPurchase";
import { SHOW_OEKO_TEX } from "@/config/features";
import { getProductBySlug } from "@/lib/woo/catalog";

type Props = { params: Promise<{ slug: string }> };

const DEFAULT_COPY =
  "Crafted from 100% GOTS certified organic cotton and naturally dyed with Earth's ingredients. Designed to let your skin breathe, free from synthetic stretch and harsh chemicals.";

// Product copy is written by store admins in WooCommerce, so it's trusted HTML.
const richText = "[&_p]:mb-4 [&_p:last-child]:mb-0 [&_ul]:list-disc [&_ul]:pl-5 [&_ul]:mb-4 [&_li]:mb-1 [&_strong]:text-ink [&_a]:underline";

function plain(html: string) {
  return html.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const product = await getProductBySlug((await params).slug);
  if (!product) return { title: "Product not found | Good Karma" };
  const description = plain(product.shortDescription || product.description).slice(0, 160) || DEFAULT_COPY;
  return {
    title: `${product.name} | Good Karma`,
    description,
    openGraph: { title: product.name, description, images: product.images.slice(0, 1).map((i) => i.src) },
  };
}

export default async function ProductDisplayPage({ params }: Props) {
  const product = await getProductBySlug((await params).slug);
  if (!product) notFound();

  const lead = product.shortDescription || (!product.description ? `<p>${DEFAULT_COPY}</p>` : "");

  return (
    <div className="flex flex-col w-full pb-32">
      <section className="px-6 pt-12 md:pt-16 max-w-[1400px] mx-auto w-full">
        {/* Breadcrumbs */}
        <div className="mb-10 animate-in fade-in slide-in-from-bottom-4 duration-700">
          <Link href="/products" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-ink transition-colors">
            <ArrowLeft className="w-4 h-4" /> Back to Collection
          </Link>
        </div>

        <div className="grid md:grid-cols-2 gap-12 lg:gap-20">
          {/* Left: Gallery */}
          <div className="animate-in fade-in slide-in-from-bottom-4 duration-700 delay-100">
            <ProductGallery images={product.images} name={product.name} />
          </div>

          {/* Right: Details */}
          <div className="flex flex-col pt-4 md:pt-10 animate-in fade-in slide-in-from-bottom-4 duration-700 delay-200">
            <h1 className="text-h2 font-editorial italic text-ink mb-4">{product.name}</h1>

            <ProductPurchase product={product} />

            {lead && (
              <div
                className={`text-p1 text-muted-foreground font-light mt-10 leading-relaxed ${richText}`}
                dangerouslySetInnerHTML={{ __html: lead }}
              />
            )}

            {/* Certifications & Features */}
            <div className="mt-12 flex flex-col gap-5 border-t border-border/40 pt-10">
              <div className="flex items-start gap-4">
                <div className="w-6 h-6 rounded-full bg-paper flex items-center justify-center shrink-0 mt-0.5">
                  <Check className="w-3 h-3 text-marigold" />
                </div>
                <p className="text-sm text-muted-foreground"><span className="text-ink font-medium">100% GOTS Cotton.</span> Grown without pesticides, safer for soil and skin.</p>
              </div>
              <div className="flex items-start gap-4">
                <div className="w-6 h-6 rounded-full bg-paper flex items-center justify-center shrink-0 mt-0.5">
                  <Check className="w-3 h-3 text-mauve" />
                </div>
                <p className="text-sm text-muted-foreground"><span className="text-ink font-medium">Naturally Dyed.</span> Colors extracted from plants and minerals, 100% cruelty-free.</p>
              </div>
              {SHOW_OEKO_TEX && (
                <div className="flex items-start gap-4">
                  <div className="w-6 h-6 rounded-full bg-paper flex items-center justify-center shrink-0 mt-0.5">
                    <Check className="w-3 h-3 text-sage" />
                  </div>
                  <p className="text-sm text-muted-foreground"><span className="text-ink font-medium">OEKO-TEX Standard 100.</span> Rigorously tested to be free of harmful substances.</p>
                </div>
              )}
            </div>

            {product.description && (
              <div className="mt-12 border-t border-border/40 pt-10">
                <h2 className="text-sm font-bold text-ink uppercase tracking-widest mb-4">Details</h2>
                <div
                  className={`text-p2 text-muted-foreground leading-relaxed ${richText}`}
                  dangerouslySetInnerHTML={{ __html: product.description }}
                />
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
