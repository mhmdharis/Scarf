import Link from "next/link";

import { CatalogProductCard } from "@/components/local/catalog-product-card";
import { SiteContainer } from "@/components/local/site-container";
import type { CatalogProduct } from "@/lib/catalog/products";

type BestSellersGridProps = {
  products: CatalogProduct[];
  bestSellers: boolean;
};

export function BestSellersGrid({ products, bestSellers }: BestSellersGridProps) {
  const title = bestSellers ? "Best sellers" : "Our picks";
  return (
    <section
      className="[content-visibility:auto] [contain-intrinsic-block-size:auto_88rem] md:[contain-intrinsic-block-size:auto_54rem] bg-[#fbfaf8] py-(--site-section-space) text-[#26251f]"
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
          <Link prefetch={false}
            href={bestSellers ? "/collections/best-sellers" : "/collections/all"}
            className="inline-flex min-h-11 items-center justify-center rounded-md border border-brand-gold px-4 font-heading text-(length:--site-text-control) font-medium uppercase tracking-[0.14em] text-[#292823] transition-colors hover:bg-brand-gold-ink hover:text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-gold-ink"
          >
            {bestSellers ? "Shop best sellers" : "Shop all products"}
          </Link>
        </div>
      </SiteContainer>
    </section>
  );
}
