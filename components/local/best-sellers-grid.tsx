import Link from "next/link";

import { CatalogProductCard } from "@/components/local/catalog-product-card";
import { SiteContainer } from "@/components/local/site-container";
import type { CatalogProduct } from "@/lib/catalog/products";

type BestSellersGridProps = {
  products: CatalogProduct[];
  bestSellerCount: number;
};

export function BestSellersGrid({ products, bestSellerCount }: BestSellersGridProps) {
  const title = bestSellerCount === products.length ? "Best Sellers" : bestSellerCount ? "Best Sellers & More" : "Shop Scarves";
  return (
    <section
      className="bg-[#fbfaf8] py-(--site-section-space) text-[#26251f]"
      aria-labelledby="best-sellers-title"
    >
      <SiteContainer width="full">
        <header className="text-center">
          <h2
            id="best-sellers-title"
            className="font-heading text-(length:--site-title-section) font-medium uppercase leading-tight tracking-[0.1em]"
          >
            {title}
          </h2>
          <span
            aria-hidden="true"
            className="mx-auto mt-2.5 block h-0.5 w-8 bg-brand-gold"
          />
        </header>

        <div className="mt-(--site-block-space) grid grid-cols-2 gap-x-3 gap-y-(--site-block-space) sm:gap-x-5 md:grid-cols-4">
          {products.map((product) => (
            <CatalogProductCard
              key={product.id}
              product={product}
              compact
              imageSizes="(max-width: 767px) 50vw, 25vw"
            />
          ))}
        </div>

        <div className="mt-(--site-block-space) flex justify-center">
          <Link
            href={bestSellerCount ? "/collections/best-sellers" : "/collections/all"}
            className="inline-flex min-h-11 items-center justify-center rounded-md border border-brand-gold px-4 font-heading text-(length:--site-text-control) font-medium uppercase tracking-[0.14em] text-[#292823] transition-colors hover:bg-brand-gold-ink hover:text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-gold-ink"
          >
            {bestSellerCount && bestSellerCount < products.length ? "View best sellers" : "View all"}
          </Link>
        </div>
      </SiteContainer>
    </section>
  );
}
