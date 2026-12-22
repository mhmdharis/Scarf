import "server-only";

import { cardProduct, getStoreCatalog } from "@/lib/catalog/get-collection-catalog";
import { homepageSelection } from "@/lib/catalog/collections";

export async function getHomepageCatalog() {
  const { populated } = await getStoreCatalog();
  const { tabs, featured, looks, bestSellers } = homepageSelection(populated);
  return {
    tabs: tabs.map(tab => ({ ...tab, products: tab.products.map(cardProduct) })),
    featured: featured.map(cardProduct),
    bestSellers,
    looks: looks.map(cardProduct),
  };
}
