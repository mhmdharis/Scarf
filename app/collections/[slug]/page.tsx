import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound, permanentRedirect, redirect } from "next/navigation";
import { cache } from "react";
import { StructuredData } from "@/components/local/structured-data";
import { breadcrumbs, pageMetadata } from "@/lib/seo/storefront";
import { getCollectionCatalog } from "@/lib/catalog/get-collection-catalog";
import { SiteHeader } from "@/components/local/site-header";
import { SiteFooter } from "@/components/local/site-footer";
import { CollectionHero } from "@/components/local/shop/collection-hero";
import { CollectionShop } from "@/components/local/shop/collection-shop";
import { CollectionHelp } from "@/components/local/shop/collection-help";
import { BuyingGuide } from "@/components/local/shop/buying-guide";
import { collectionGuide } from "@/lib/catalog/buying-guides";

export const dynamic = "force-dynamic";
const loadCollection = cache(async (slug: string) => {
  const catalog = await getCollectionCatalog(slug);
  if (!catalog) notFound();
  if (catalog.alias) {
    const path = "/collections/" + encodeURIComponent(catalog.alias);
    if (slug === "silk") redirect(path);
    permanentRedirect(path);
  }
  return catalog;
});

export async function generateMetadata({ params, searchParams }: PageProps<"/collections/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const { collection, products } = await loadCollection(slug);
  const query = await searchParams;
  const filtered = ["q", "shade", "fabric", "price", "stock", "page"].some(key => key in query);
  const title = collection.slug === "gift-sets" ? "Hijab Gift Sets, Boxes & Bouquets in Pakistan"
    : collection.fabric || collection.taxonomy ? collection.title + " online in Pakistan" : collection.title;
  return pageMetadata({
    path: "/collections/" + encodeURIComponent(slug),
    title,
    description: collection.description,
    image: products[0]?.images[0],
    noindex: !products.length || filtered,
  });
}

export default async function CollectionPage({ params }: PageProps<"/collections/[slug]">) {
  const catalog = await loadCollection((await params).slug);
  const hasGuide = catalog.products.length > 0 && !!collectionGuide(catalog.collection.slug);
  return (
    <div className="min-h-screen bg-[#fbfaf8] text-[#302a23]">
      <StructuredData data={breadcrumbs({ name: catalog.label, path: "/collections/" + encodeURIComponent(catalog.collection.slug) })} />
      <SiteHeader />
      <main className="[&_button]:cursor-pointer [&_a]:focus-visible:outline-2 [&_a]:focus-visible:outline-offset-4 [&_a]:focus-visible:outline-brand-gold-ink [&_button]:focus-visible:outline-2 [&_button]:focus-visible:outline-offset-4 [&_button]:focus-visible:outline-brand-gold-ink">
        <CollectionHero collection={catalog.collection} links={catalog.links} hasGuide={hasGuide} />
        <Suspense fallback={<div role="status" className="min-h-96 p-12 text-center">Loading your collection…</div>}>
          <CollectionShop key={catalog.collection.slug} products={catalog.products} collection={catalog.collection} />
        </Suspense>
        {hasGuide && <BuyingGuide slug={catalog.collection.slug} links={catalog.links} />}
        <CollectionHelp />
      </main>
      <SiteFooter />
    </div>
  );
}
