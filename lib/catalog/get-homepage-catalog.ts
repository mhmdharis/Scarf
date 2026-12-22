import "server-only";

import { cardProduct, getCatalogProducts } from "@/lib/catalog/get-collection-catalog";
import { collections, productMatchesCollection } from "@/lib/catalog/collections";

export async function getHomepageCatalog() {
  const products = (await getCatalogProducts()).map(cardProduct);
  const tabs = collections.flatMap(collection => {
    if (!collection.fabric && !collection.tab) return [];
    const matches = products.filter(p => p.stockStatus === "in-stock" && productMatchesCollection(p, collection));
    if (!matches.length) return [];
    return [{
      id: collection.slug,
      label: collection.fabric ?? collection.title,
      products: matches.slice(0, 8),
    }];
  });
  return { tabs, products };
}
