import type { Metadata } from "next";
import type { CatalogProduct, CatalogVariant } from "../catalog/products";

export const siteOrigin = "https://hsbysaman.com";
export const brand = "HS by Saman";

export function isStorefrontHost(host: string | null) {
  return host?.toLowerCase().replace(/:443$/, "") === new URL(siteOrigin).hostname;
}

// Only known, site-relative routes may become canonical URLs.
export function siteUrl(path: string) {
  const url = new URL(path, siteOrigin);
  if (url.origin !== siteOrigin) throw new Error("Invalid storefront path");
  return url.href;
}

type Photo = CatalogProduct["images"][number];
const cover = { src: "/images/scarf-hero-desktop.png", alt: "An ivory and pistachio scarf from HS by Saman" };

export function publicImage(src: string) {
  // Keep a stable storefront URL for Woo photos even when the backend is private to crawlers.
  return src.startsWith("https://")
    ? siteUrl("/_next/image?url=" + encodeURIComponent(src) + "&w=1200&q=75")
    : siteUrl(src);
}

export function pageMetadata(input: {
  path: string; title: string; description: string; image?: Photo;
  noindex?: boolean; article?: boolean;
}): Metadata {
  const url = siteUrl(input.path);
  const title = input.title.includes(brand) ? input.title : input.title + " | " + brand;
  const description = input.description.replace(/\s+/g, " ").trim();
  const photo = input.image && !input.image.src.endsWith("product-placeholder.svg") ? input.image : cover;
  const images = [{ url: publicImage(photo.src), alt: photo.alt || title }];
  return {
    title, description, alternates: { canonical: url },
    ...(input.noindex ? { robots: { index: false, follow: true } } : {}),
    openGraph: {
      type: input.article ? "article" : "website", siteName: brand, locale: "en_PK",
      url, title, description, images,
    },
    twitter: { card: "summary_large_image", title, description, images },
  };
}

export type Crumb = { name: string; path: string };
export function breadcrumbs(...items: Crumb[]) {
  return {
    "@context": "https://schema.org", "@type": "BreadcrumbList",
    itemListElement: [{ name: "Home", path: "/" }, ...items].map(({ name, path }, index) => ({
      "@type": "ListItem", position: index + 1, name, item: siteUrl(path),
    })),
  };
}

export function productPath(product: Pick<CatalogProduct, "slug">) {
  return "/products/" + encodeURIComponent(product.slug);
}

export function productSchema(product: CatalogProduct, option: CatalogVariant, description: string, category: string) {
  const url = siteUrl(productPath(product));
  const optionUrl = product.commerce?.type === "variable" && option.wooId !== null
    ? url + "?variant=" + option.wooId : url;
  const available = option.purchasable && option.stockStatus === "in-stock";
  const availability = !available ? "OutOfStock" : option.backorder ? "BackOrder" : "InStock";
  const images = option.images.filter(image => !image.src.endsWith("product-placeholder.svg"));
  return {
    "@context": "https://schema.org", "@type": "Product", "@id": url + "#product",
    url, name: product.name, description, category, brand: { "@type": "Brand", name: brand },
    image: images.map(image => publicImage(image.src)),
    sku: option.sku || product.sku,
    color: product.color !== "Original" ? product.color : undefined,
    // Only explicit WooCommerce sibling groups represent colour variants.
    isVariantOf: product.colorGroup ? {
      "@type": "ProductGroup", productGroupID: product.colorGroup,
      name: product.name.split(" – ")[0] || category, variesBy: "https://schema.org/color",
    } : undefined,
    offers: product.commerce?.synced && (option.price > 0 || available) ? {
      "@type": "Offer", url: optionUrl, price: option.price, priceCurrency: product.currency,
      availability: "https://schema.org/" + availability,
      seller: { "@type": "Organization", name: brand, url: siteOrigin },
    } : undefined,
  };
}

export function serializeSchema(data: object) {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}
