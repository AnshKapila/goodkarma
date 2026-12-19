import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Check, FlaskConical } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ProductDetailView } from "@/components/products/ProductDetailView";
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

function Feature({ dot, title, children }: { dot: string; title: string; children: string }) {
  return (
    <div className="flex items-start gap-4">
      <div className="w-6 h-6 rounded-full bg-paper flex items-center justify-center shrink-0 mt-0.5">
        <Check className={`w-3 h-3 ${dot}`} />
      </div>
      <p className="text-sm text-muted-foreground">
        <span className="text-ink font-medium">{title}</span> {children}
      </p>
    </div>
  );
}

export default async function ProductDisplayPage({ params }: Props) {
  const product = await getProductBySlug((await params).slug);
  if (!product) notFound();

  const lead = product.shortDescription || (!product.description ? `<p>${DEFAULT_COPY}</p>` : "");

  return (
    <div className="flex flex-col w-full pb-28">
      <section className="px-6 pt-8 md:pt-14 max-w-[1400px] mx-auto w-full">
        <div className="mb-6 md:mb-10">
          <Link
            href="/products"
            aria-label="Back to Collection"
            className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-paper border border-border/60 text-ink hover:bg-ink hover:text-white transition-colors md:w-auto md:h-auto md:bg-transparent md:border-0 md:gap-2 md:text-sm md:text-muted-foreground md:hover:bg-transparent md:hover:text-ink"
          >
            <ArrowLeft className="w-5 h-5 md:w-4 md:h-4" />
            <span className="hidden md:inline">Back to Collection</span>
          </Link>
        </div>

        <ProductDetailView product={product}>
          {lead && (
            <div
              className={`text-p1 text-muted-foreground font-light mt-10 leading-relaxed ${richText}`}
              dangerouslySetInnerHTML={{ __html: lead }}
            />
          )}

          {/* Certifications & features */}
          <div className="mt-10 flex flex-col gap-4 border-t border-border/40 pt-8">
            <Feature dot="text-marigold" title="100% GOTS Cotton.">Grown without pesticides, safer for soil and skin.</Feature>
            <Feature dot="text-mauve" title="Naturally Dyed.">Colors extracted from plants and minerals, 100% cruelty-free.</Feature>
            <Feature dot="text-sage" title="Dermatologically Gentle.">
              Unblended breathable cellulose free from synthetic elastane next to skin.
            </Feature>
            {SHOW_OEKO_TEX && (
              <Feature dot="text-sage" title="OEKO-TEX Standard 100.">Rigorously tested to be free of harmful substances.</Feature>
            )}
          </div>

          {product.description && (
            <div className="mt-10 border-t border-border/40 pt-8">
              <h2 className="text-sm font-bold text-ink uppercase tracking-widest mb-4">Details</h2>
              <div
                className={`text-p2 text-muted-foreground leading-relaxed ${richText}`}
                dangerouslySetInnerHTML={{ __html: product.description }}
              />
            </div>
          )}
        </ProductDetailView>

        {/* Textile science banner */}
        <div className="mt-20 rounded-[24px] bg-[#FAF7F6] border border-border/60 p-8 md:p-12 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
          <div className="max-w-[780px]">
            <div className="inline-flex items-center gap-2 text-xs font-inter font-bold uppercase tracking-widest text-marigold mb-3">
              <FlaskConical className="w-4 h-4" />
              <span>Textile &amp; Cutaneous Science</span>
            </div>
            <h2 className="text-h3 font-editorial italic text-ink mb-3">
              Why unblended organic cellulose protects your skin barrier.
            </h2>
            <p className="text-p2 text-muted-foreground font-light leading-relaxed">
              Synthetic innerwear traps localized heat and humidity against the stratum corneum, accelerating epidermal
              maceration and friction sensitivity. This garment uses 100% unblended GOTS organic cotton with zero elastane
              and zero petrochemical azo fixatives—allowing continuous convective airflow and pH-balanced comfort.
            </p>
          </div>
          <div className="shrink-0">
            <Button href="/educate/skin-science" variant="secondary">
              Read Skin Science
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
}
