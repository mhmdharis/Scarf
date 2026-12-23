import "server-only";
import { cache } from "react";
import { catalogCollections, collectionAlias, collections, productMatchesCollection, type CollectionProduct } from "@/lib/catalog/collections";
import { readCatalog, readCatalogCategories } from "@/lib/db/catalog";
import { isStorefrontProduct, refreshClassification } from "@/lib/commerce/normalize-product";

// Deduplicate metadata and page reads within a request, without caching prices across requests.
export const getCatalogProducts = cache(async (): Promise<CollectionProduct[]> => {
  const catalog = (await readCatalog())
    .filter(item => isStorefrontProduct(item.source.externalId))
    .map(refreshClassification);
  const counts = new Map<string, number>();
  for (const item of catalog) {
    if (item.colorGroup) counts.set(item.colorGroup, (counts.get(item.colorGroup) ?? 0) + 1);
  }
  return catalog.map(product => ({
    ...product, colorCount: product.colorGroup ? counts.get(product.colorGroup) ?? 1 : 1,
  }));
});

// Product details, stock options and long descriptions belong on the detail page.
export function cardProduct(product: CollectionProduct): CollectionProduct {
  const { id, source, slug, name, color, price, currency, images, stockStatus, colorCount, tabs, fabric, shade, taxonomySlugs } = product;
  return { id, source, slug, name, color, price, currency, images, stockStatus, colorCount, tabs, fabric, shade, taxonomySlugs };
}

export const getStoreCatalog = cache(async () => {
  const [products, categories] = await Promise.all([getCatalogProducts(), readCatalogCategories()]);
  const sections = catalogCollections(products, categories);
  const populated = sections.filter(section => section.products.length > 0);
  return { products, categories, sections, populated };
});

export async function getCollectionCatalog(slug: string) {
  const { products, categories, sections, populated } = await getStoreCatalog();
  const alias = collectionAlias(slug, categories, products);
  const target = sections.find(({ collection }) => collection.slug === (alias ?? slug));
  if (!target) return null;
  const links = populated.map(({ collection, label }) => ({ slug: collection.slug, label }));
  return { ...target, products: target.products.map(cardProduct), links, alias };
}

// Customer and checkout pages can render even when the catalog is unavailable.
export const navigationPaths = cache(async () => {
  const products = await getCatalogProducts().catch(() => []);
  return collections
    .filter(collection => collection.slug === "all" || products.some(p => productMatchesCollection(p, collection)))
    .map(collection => "/collections/" + collection.slug);
});
