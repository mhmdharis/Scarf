import "server-only";

import { collections, productMatchesCollection, type CollectionProduct } from "@/lib/catalog/collections";
import { readCatalog } from "@/lib/db/catalog";
import { colorProductsFor } from "@/lib/catalog/product-colors";

export async function getCatalogProducts(): Promise<CollectionProduct[]> {
  const catalog = await readCatalog();
  return catalog.map((product) => ({ ...product, colorCount: colorProductsFor(product, catalog).length }));
}

export async function getCollectionCatalog(slug: string) {
  const collection = collections.find((entry) => entry.slug === slug);
  if (!collection) return null;
  const products = await getCatalogProducts();
  return { collection, products: products.filter((product) => productMatchesCollection(product, collection)) };
}
