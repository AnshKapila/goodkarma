import { COLLECTION_PRODUCTS } from "@/data/collection-products";
import { ProductDetailView } from "@/components/products/ProductDetailView";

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

  const price = matchedProduct?.price || "₹799";
  const defaultColor = matchedProduct?.color || "Madder Rose";
  const mainImage = matchedProduct?.image || "/images/products/womens-underwear.jpg";
  const detailImage = matchedProduct?.hoverImage || "/images/cellulose-breathability.jpg";

  return (
    <ProductDetailView
      name={name}
      price={price}
      defaultColor={defaultColor}
      mainImage={mainImage}
      detailImage={detailImage}
    />
  );
}
