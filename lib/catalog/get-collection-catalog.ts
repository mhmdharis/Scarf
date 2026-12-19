import "server-only";

import { collections, collectionLinks, productMatchesCollection, type CatalogCategory, type CollectionProduct } from "@/lib/catalog/collections";
import { readCatalog, readCatalogCategories } from "@/lib/db/catalog";
import { colorProductsFor } from "@/lib/catalog/product-colors";

export async function getCatalogProducts(): Promise<CollectionProduct[]> {
  const catalog = await readCatalog();
  return catalog.map((product) => ({ ...product, colorCount: colorProductsFor(product, catalog).length }));
}

function categoryPath(category: CatalogCategory) {
  const reserved = collections.some(({ slug }) => slug === category.slug) || /^category-\d+-/.test(category.slug);
  return reserved ? `category-${category.id}-${category.slug}` : category.slug;
}

export async function getCollectionCatalog(slug: string) {
  const categories = await readCatalogCategories();
  const category = categories.find((entry) => categoryPath(entry) === slug);
  const collection = collections.find((entry) => entry.slug === slug) ??
    (category ? { slug, title: category.name, description: category.description } : null);
  if (!collection) return null;
  const products = await getCatalogProducts();
  const links = [
    ...collectionLinks,
    ...categories.map((entry) => ({ slug: categoryPath(entry), label: entry.name })),
  ];
  return {
    collection,
    links,
    products: products.filter((product) => category
      ? product.categoryIds?.includes(category.id) ?? product.taxonomySlugs?.includes(category.slug) ?? false
      : productMatchesCollection(product, collection)),
  };
}
