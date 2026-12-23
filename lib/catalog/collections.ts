import type { CatalogProduct, ProductTabId } from "@/lib/catalog/products";

export const fabrics = ["Modal", "Chiffon", "Turkish Lawn", "Crinkle Silk", "Silk & satin", "Jersey", "Georgette", "Other"] as const;
export type Fabric = (typeof fabrics)[number];
export const shades = [
  { name: "Green", hex: "#99a285" }, { name: "Pink", hex: "#c39e95" },
  { name: "Ivory", hex: "#eee5d3" }, { name: "Blue", hex: "#283047" },
  { name: "Brown", hex: "#896951" }, { name: "Black", hex: "#282724" },
  { name: "Grey", hex: "#787173" }, { name: "Purple", hex: "#79547e" },
  { name: "Red", hex: "#982638" }, { name: "Orange", hex: "#c06739" },
  { name: "Yellow", hex: "#e6cb82" },
  { name: "Printed", hex: "#b77b61" },
] as const;
export type Shade = (typeof shades)[number]["name"];
export type CollectionProduct = CatalogProduct & { fabric: Fabric; shade: string; taxonomySlugs?: string[]; categoryIds?: number[]; onSale?: boolean };
export type CatalogCategory = { id: number; slug: string; name: string; description: string };
export type Collection = {
  slug: string; title: string; description: string; fabric?: Fabric; tab?: ProductTabId; shade?: string;
  taxonomy?: string[]; saleOnly?: boolean; emptyMessage?: string;
};

const accessoryCollections: Collection[] = [
  { slug: "hijab-pins", title: "Hijab pins", description: "Shop hijab pins by pack size. For a choice of colours, see the 12-piece bulb pin set and check the assortment in the product photo.", taxonomy: ["hijab-pins", "needle-pins", "bulb-pins"] },
  { slug: "hijab-magnets", title: "Hijab magnets", description: "A pin-free way to hold a drape in place. Check the product details for the clasp size and finish.", taxonomy: ["hijab-magnets", "magnetic-pins"] },
  { slug: "brooches-clips", title: "Brooches & clips", description: "Choose a decorative brooch or a pearl clip for your scarf.", taxonomy: ["brooches-clips", "brooches", "hijab-clips"] },
  { slug: "undercaps", title: "Undercaps", description: "An extra layer under your scarf. Look for a fit that feels secure without pulling around the hairline.", taxonomy: ["undercaps"] },
  { slug: "hijab-tape", title: "Hijab tape", description: "Find tape for securing the edges and folds of your scarf.", taxonomy: ["hijab-tape"] },
  { slug: "gift-sets", title: "Gift sets & boxes", description: "Compare hijab bouquets, gift sets and packaging. Check what each set includes before choosing a gift. The gift box is sold separately.", taxonomy: ["gift-sets", "gift-boxes", "hijab-bouquets"] },
];

export const collections: Collection[] = [
  { slug: "all", title: "Hijabs & accessories in Pakistan", description: "Compare chiffon, Turkish lawn and crinkle silk hijabs by shade and price. Explore hijab pins, gift sets and bouquets from HS by Saman." },
  { slug: "new-in", title: "New hijabs & accessories", description: "Meet the newest shades in your everyday rotation.", tab: "new-in" },
  { slug: "modal", title: "Modal hijabs", description: "Soft shades and easy drapes for all the moments in between.", fabric: "Modal" },
  { slug: "chiffon", title: "Chiffon hijabs", description: "Choose a plain chiffon hijab for a light, fluid drape. Compare soft pinks, earthy browns and jewel tones with styling ideas for each shade.", fabric: "Chiffon" },
  { slug: "turkish-lawn", title: "Turkish lawn hijabs", description: "Find a fringed Turkish Lawn hijab to pair with prints or plain outfits. Compare colours from Camel to Forest Green and check listed sizes on each style.", fabric: "Turkish Lawn" },
  { slug: "crinkle-silk", title: "Crinkle silk hijabs", description: "Explore textured crinkle silk hijabs in soft neutrals and rich colours. Compare similar shades and see how to style the folds for day or evening.", fabric: "Crinkle Silk" },
  { slug: "silk", title: "Silk and satin hijabs", description: "Explore silk and satin styles in soft tones and expressive prints.", fabric: "Silk & satin" },
  { slug: "jersey", title: "Jersey hijabs", description: "Discover the jersey edit, made for a relaxed look.", fabric: "Jersey" },
  { slug: "georgette", title: "Georgette hijabs", description: "Add a little personality to your layers with the georgette edit.", fabric: "Georgette" },
  { slug: "occasion", title: "Occasion hijabs", description: "Discover an elegant finishing touch for the moments you dress up for.", tab: "occasion" },
  { slug: "best-sellers", title: "Best-selling hijabs", description: "Explore familiar favourites from our scarf collection.", tab: "best-sellers" },
  { slug: "sale", title: "Hijab & accessory sale", description: "Scarves and accessories with an active sale price.", saleOnly: true, emptyMessage: "There are no items on sale at the moment. You can still browse all available scarves." },
  { slug: "accessories", title: "Hijab accessories", description: "Shop hijab accessories and gifts. Compare pin packs for everyday styling or browse complete hijab sets, bouquets and gift boxes.", taxonomy: ["accessories", ...accessoryCollections.flatMap((item) => item.taxonomy ?? [])], emptyMessage: "There are no accessories listed right now. If you need help choosing what to wear with a scarf, get in touch." },
  ...accessoryCollections,
];

export function productMatchesCollection(product: CollectionProduct, collection: Collection) {
  return (!collection.fabric || product.fabric === collection.fabric) &&
    (!collection.tab || product.tabs.includes(collection.tab)) &&
    (!collection.taxonomy || collection.taxonomy.some((slug) => product.taxonomySlugs?.includes(slug))) &&
    (!collection.saleOnly || product.onSale === true);
}

export const collectionLinks = [
  { slug: "all", label: "Shop all" }, { slug: "chiffon", label: "Chiffon" },
  { slug: "turkish-lawn", label: "Turkish lawn" }, { slug: "crinkle-silk", label: "Crinkle silk" },
  { slug: "hijab-pins", label: "Hijab pins" }, { slug: "gift-sets", label: "Gift sets" },
  { slug: "accessories", label: "Accessories" },
];

export function primaryCollection(product: CollectionProduct) {
  return accessoryCollections.find(item => productMatchesCollection(product, item))
    ?? collections.find(item => item.fabric === product.fabric)
    ?? collections.find(item => item.slug === "accessories" && productMatchesCollection(product, item))
    ?? collections[0];
}

export function catalogCollections(products: CollectionProduct[], categories: CatalogCategory[]) {
  const result = [...collections];
  for (const category of categories) {
    const { slug, name, description } = category;
    if (!slug || /^category-\d+-/.test(slug) || slug === "uncategorized" || result.some(item => item.slug === slug)) continue;
    result.push({ slug, title: name, description: description || "Browse " + name + " from HS by Saman. Compare the available styles, photos and prices.", taxonomy: [slug] });
  }
  return result.map(collection => {
    const category = categories.find(item => item.slug === collection.slug);
    const items = products.filter(product => productMatchesCollection(product, collection)
      || (!collection.fabric && !!category && product.categoryIds?.includes(category.id)));
    const label = collectionLinks.find(link => link.slug === collection.slug)?.label ?? collection.title;
    return { collection, products: items, label };
  });
}

// Home and the destination pages use the same membership and order.
export function homepageSelection(sections: ReturnType<typeof catalogCollections>) {
  const eligible = (p: CollectionProduct) =>
    p.stockStatus === "in-stock" && p.commerce?.purchasable !== false && p.images.length > 0;
  const groups = sections.flatMap(({ collection, products, label }) => {
    if (!collection.fabric && !accessoryCollections.some(item => item.slug === collection.slug)) return [];
    const items = products.filter(eligible);
    return items.length ? [{ id: collection.slug, label: collection.fabric ?? label, products: items }] : [];
  });
  const tabs = groups.map(group => ({ ...group, products: group.products.slice(0, 6) }));
  const best = sections.find(s => s.collection.slug === "best-sellers")?.products.filter(eligible) ?? [];
  const featured = best.slice(0, 8);
  if (!featured.length) {
    // Show a mix even when WooCommerce groups identical fabrics together.
    for (let i = 0; featured.length < 8 && groups.some(g => g.products.length > i); i++) {
      for (const group of groups) {
        const item = group.products[i];
        if (item && !featured.includes(item)) featured.push(item);
        if (featured.length === 8) break;
      }
    }
  }
  const looks = groups.flatMap(group => {
    if (!collections.some(c => c.fabric && c.slug === group.id)) return [];
    const item = group.products.find(p => p.fabric !== "Other" && !featured.includes(p))
      ?? group.products.find(p => p.fabric !== "Other");
    return item ? [item] : [];
  }).slice(0, 3);
  return { tabs, featured, bestSellers: best.length > 0, looks };
}

export function collectionAlias(slug: string, categories: CatalogCategory[], products: CollectionProduct[]) {
  const legacy = categories.find(item => "category-" + item.id + "-" + item.slug === slug);
  if (legacy && legacy.slug !== "uncategorized") return legacy.slug;
  // Preserve a separate silk hub if genuine non-crinkle silk products are added.
  if (slug === "silk" && products.some(p => p.fabric === "Crinkle Silk")
      && !products.some(p => p.fabric === "Silk & satin")) return "crinkle-silk";
}

export type ShopFilters = { fabrics: string[]; shades: string[]; stock: boolean; price: string; sort: string; query: string };
export const sortOptions = [{ value: "featured", label: "Featured" }, { value: "price-asc", label: "Price: low to high" }, { value: "price-desc", label: "Price: high to low" }, { value: "name-asc", label: "Name: A–Z" }];
export const priceOptions = [
  { value: "any", label: "Any price" },
  { value: "under-600", label: "Under Rs. 600" },
  { value: "600-999", label: "Rs. 600 to 999" },
  { value: "1000-plus", label: "Rs. 1,000 & above" },
  { value: "under-3000", label: "Under Rs. 3,000", legacy: true },
  { value: "3000-plus", label: "Rs. 3,000 & above", legacy: true },
];

export function parseShopFilters(params: URLSearchParams): ShopFilters {
  return {
    fabrics: [...new Set(params.getAll("fabric"))].filter((value) => fabrics.some((fabric) => fabric === value)),
    shades: [...new Set(params.getAll("shade"))].filter((value) => shades.some((shade) => shade.name === value)),
    stock: params.get("stock") === "1",
    price: priceOptions.some((option) => option.value === params.get("price")) ? params.get("price")! : "any",
    sort: sortOptions.some((option) => option.value === params.get("sort")) ? params.get("sort")! : "featured",
    query: (params.get("q") ?? "").slice(0, 100),
  };
}

export function filterCollectionProducts(products: CollectionProduct[], filters: ShopFilters) {
  const terms = filters.query.toLowerCase().split(/[\s-]+/).filter(Boolean);
  const result = products.filter((p) =>
    (!filters.fabrics.length || filters.fabrics.includes(p.fabric) || (p.fabric === "Crinkle Silk" && filters.fabrics.includes("Silk & satin"))) &&
    (!filters.shades.length || filters.shades.includes(p.shade)) &&
    (!filters.stock || p.stockStatus === "in-stock") &&
    (filters.price !== "under-600" || p.price < 600) &&
    (filters.price !== "600-999" || (p.price >= 600 && p.price < 1000)) &&
    (filters.price !== "1000-plus" || p.price >= 1000) &&
    (filters.price !== "under-3000" || p.price < 3000) &&
    (filters.price !== "3000-plus" || p.price >= 3000) &&
    (!terms.length || terms.every(term => {
      const category = p.taxonomySlugs?.join(" ").replaceAll("-", " ") ?? "";
      const text = [p.name, p.color === "Original" ? "" : p.color, p.fabric, p.shade, category].join(" ").toLowerCase();
      return text.includes(term) || (term === "scarves" || term === "scarf" || term === "hijabs") && p.fabric !== "Other";
    })),
  );
  if (filters.sort === "price-asc") result.sort((a, b) => a.price - b.price);
  if (filters.sort === "price-desc") result.sort((a, b) => b.price - a.price);
  if (filters.sort === "name-asc") result.sort((a, b) => a.name.localeCompare(b.name));
  return result;
}
