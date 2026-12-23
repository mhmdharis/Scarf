import type { MetadataRoute } from "next";
import { getStoreCatalog } from "@/lib/catalog/get-collection-catalog";
import { helpPages } from "@/lib/help-pages";
import { lookbooks } from "@/lib/lookbooks";
import { productPath, siteUrl } from "@/lib/seo/storefront";
import { styleFinderPath } from "@/lib/style-finder";
import { articles, articlePath, journal } from "@/lib/journal";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const { products, populated } = await getStoreCatalog();
  const pages = ["our-story", "contact", "lookbooks", ...lookbooks.map(item => item.slug), ...Object.keys(helpPages)];
  const paths = [
    "/", styleFinderPath, journal.path, ...articles.map(articlePath), ...pages.map(slug => "/pages/" + slug),
    ...populated.map(({ collection }) => "/collections/" + encodeURIComponent(collection.slug)),
    ...products.map(productPath),
  ];
  return [...new Set(paths)].map(path => ({ url: siteUrl(path) }));
}
