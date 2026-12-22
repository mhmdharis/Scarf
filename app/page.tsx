import { pageMetadata, siteOrigin, siteUrl, brand } from "@/lib/seo/storefront";
import { footerSocials } from "@/lib/footer";
import { StructuredData } from "@/components/local/structured-data";
import { ArrowRight } from "lucide-react";
import Link from "next/link";

import { BestSellersGrid } from "@/components/local/best-sellers-grid";
import { HeroBanner } from "@/components/local/hero-banner";
import { ProductTabs } from "@/components/local/product-tabs";
import { ShopTheLook } from "@/components/local/shop-the-look";
import { SocialReviews } from "@/components/local/social-reviews";
import { SiteHeader } from "@/components/local/site-header";
import { SiteFooter } from "@/components/local/site-footer";
import { SiteContainer } from "@/components/local/site-container";
import { NewsletterSection } from "@/components/local/newsletter-section";
import { getHomepageCatalog } from "@/lib/catalog/get-homepage-catalog";
import { socialReviews } from "@/lib/social-reviews";
import { styleFinderPath } from "@/lib/style-finder";

export const dynamic = "force-dynamic";

export const metadata = pageMetadata({
  path: "/", title: "Hijabs & Scarves Online in Pakistan",
  description: "Shop chiffon, Turkish lawn and crinkle silk hijabs from HS by Saman. Browse shades, compare prices in PKR and find hijab pins and gifts.",
});

export default async function Home() {
  const catalog = await getHomepageCatalog();
  const bestSellers = catalog.products.filter((product) => product.tabs.includes("best-sellers"));
  const additionalProducts = catalog.products.filter((product) =>
    product.stockStatus === "in-stock" && !product.tabs.includes("best-sellers"),
  );
  const bestSellersGrid = [...bestSellers, ...additionalProducts].slice(0, 8);
  const shopTheLookProducts = catalog.products
    .filter((product) => product.images.length > 0 && product.fabric !== "Other" && product.stockStatus === "in-stock")
    .slice(0, 3);

  return (
    <div className="min-h-screen bg-[#fbfaf8]">
      <StructuredData data={{
        "@context": "https://schema.org", "@type": "OnlineStore", name: brand,
        url: siteOrigin, logo: siteUrl("/images/logo-bg-white.webp"), sameAs: Object.values(footerSocials),
      }} />
      <SiteHeader />
      <main aria-label="Storefront content">
        <HeroBanner featured={catalog.tabs.find(tab => tab.id === "chiffon") ?? catalog.tabs[0]} />
        <section className="border-y border-brand-gold-line/60 bg-[#f8f0e5]" aria-labelledby="home-style-finder">
          <SiteContainer className="flex flex-col items-start justify-between gap-3 py-4 sm:flex-row sm:items-center sm:py-5">
            <div>
              <h2 id="home-style-finder" className="font-heading text-lg font-medium text-[#4d3729] sm:text-xl">Find your hijab style</h2>
              <p className="mt-1 text-sm text-[#6a5b50]">Take the three-question quiz for a hijab match and a styling tip.</p>
            </div>
            <Link href={styleFinderPath} className="inline-flex min-h-11 shrink-0 items-center gap-2 rounded-lg bg-[#4d3729] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#684b38] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-gold-ink motion-reduce:transition-none">
              Take the quiz<ArrowRight aria-hidden="true" className="size-4" />
            </Link>
          </SiteContainer>
        </section>
        {catalog.tabs.length > 0 && <ProductTabs tabs={catalog.tabs} />}
        {bestSellersGrid.length ? (
          <BestSellersGrid products={bestSellersGrid} bestSellerCount={Math.min(bestSellers.length, bestSellersGrid.length)} />
        ) : null}
        {shopTheLookProducts.length ? (
          <ShopTheLook products={shopTheLookProducts} />
        ) : null}
        <SocialReviews reviews={socialReviews} />
        <NewsletterSection />
      </main>
      <SiteFooter />
    </div>
  );
}
