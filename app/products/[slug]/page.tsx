import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronRight } from "lucide-react";
import { cardProduct, getCatalogProducts } from "@/lib/catalog/get-collection-catalog";
import { productStory, relatedProducts } from "@/lib/catalog/product-details";
import { SiteHeader } from "@/components/local/site-header";
import { SiteFooter } from "@/components/local/site-footer";
import { SiteContainer } from "@/components/local/site-container";
import { ProductDetails } from "@/components/local/product/product-details";
import { ProductGuide } from "@/components/local/product/product-guide";
import { ProductReviews } from "@/components/local/product/product-reviews";
import { commerceReady, wooBaseUrl } from "@/lib/commerce/config";
import { deliveryRupees, deliveryTime } from "@/lib/commerce/delivery";
import { swatchFor } from "@/lib/commerce/normalize-product";
import { colorLink, colorProductsFor, selectedProductOption } from "@/lib/catalog/product-colors";
import { primaryCollection } from "@/lib/catalog/collections";
import { breadcrumbs, pageMetadata, productPath, productSchema, productSearchCopy } from "@/lib/seo/storefront";
import { StructuredData } from "@/components/local/structured-data";
import { RelatedScarves } from "@/components/local/product/related-scarves";

export const dynamic = "force-dynamic";
type Props = PageProps<"/products/[slug]">;
const shipping = { fee: deliveryRupees, estimate: deliveryTime };

async function productData({ params, searchParams }: Props) {
  const { slug } = await params;
  const catalog = await getCatalogProducts();
  const product = catalog.find(item => item.slug === slug);
  if (!product) notFound();
  const variant = selectedProductOption(product, (await searchParams).variant);
  return { product, catalog, variant };
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const { product, variant } = await productData(props);
  return pageMetadata({
    path: productPath(product), image: variant.images[0],
    ...productSearchCopy(product, variant, shipping),
  });
}

export default async function ProductPage(props: Props) {
  const { product, variant, catalog } = await productData(props);
  const category = primaryCollection(product);
  const colors = colorProductsFor(product, catalog).map(item => colorLink(item, swatchFor(item.color)));
  const parent = { name: category.title, path: "/collections/" + category.slug };
  const description = [...new Set([product.shortDescription, productStory(product)].filter(Boolean))]
    .join(" ").replace(/\s+/g, " ");
  return (
    <div className="min-h-screen bg-[#fbfaf8] pb-20 text-[#302a23] md:pb-0">
      <StructuredData data={productSchema(product, variant, description, category.title, shipping)} />
      <StructuredData data={breadcrumbs(parent, { name: product.name, path: productPath(product) })} />
      <SiteHeader />
      <main className="[&_button]:cursor-pointer [&_button]:font-heading [&_a]:focus-visible:outline-2 [&_a]:focus-visible:outline-offset-4 [&_a]:focus-visible:outline-brand-gold-ink [&_button]:focus-visible:outline-2 [&_button]:focus-visible:outline-offset-4 [&_button]:focus-visible:outline-brand-gold-ink [&_summary]:focus-visible:outline-2 [&_summary]:focus-visible:outline-brand-gold-ink">
        <SiteContainer>
          <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-2 py-3 text-(length:--site-text-label) text-[#695f53] sm:py-4">
            <Link prefetch={false} href="/">Home</Link><ChevronRight aria-hidden="true" className="size-3" />
            <Link prefetch={false} href={parent.path}>{parent.name}</Link><ChevronRight aria-hidden="true" className="size-3" />
            <span aria-current="page" className="text-[#302a23]">{product.name}</span>
          </nav>
          <Suspense key={`${product.id}:${variant.id}`}>
            <ProductDetails product={product} colors={colors} variant={variant} ready={commerceReady()} />
          </Suspense>
        </SiteContainer>
        <ProductGuide product={product} catalog={catalog} />
        {process.env.WOOCOMMERCE_URL && <SiteContainer>
          <ProductReviews key={product.id} id={product.source.externalId} name={product.name}
            href={wooBaseUrl() + "/product/" + encodeURIComponent(product.slug) + "/#reviews"} />
        </SiteContainer>}
        <Suspense>
          <RelatedScarves products={relatedProducts(product, catalog).map(cardProduct)} />
        </Suspense>
      </main>
      <SiteFooter />
    </div>
  );
}
