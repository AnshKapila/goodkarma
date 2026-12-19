import { HomeView } from "@/components/home/HomeView";
import { ProductCard } from "@/components/products/ProductCard";
import { getProducts } from "@/lib/woo/catalog";

export default async function Home() {
  const products = await getProducts({ limit: 3 }).catch(() => []);

  return (
    <HomeView
      collection={
        products.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-5">
            {products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )
      }
    />
  );
}
