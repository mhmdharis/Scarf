import type { CatalogProduct, CatalogVariant, ProductTabId } from "../catalog/products";
import type { CollectionProduct, Fabric, Shade } from "../catalog/collections";

type WooImage = { src: string; alt?: string };
type Attribute = { name: string; option?: string; options?: string[] };
export type WooProduct = {
  sku?: string;
  id: number; name: string; slug: string; type: string; status: string;
  description?: string; short_description?: string;
  catalog_visibility?: string; price: string; stock_status: string; purchasable?: boolean; on_sale?: boolean;
  images: WooImage[]; attributes: Attribute[]; categories: { id?: number; slug: string }[];
  tags: { slug: string }[]; date_modified_gmt: string;
  meta_data?: { key: string; value: unknown }[];
};
export type WooVariation = {
  sku?: string;
  id: number; status: string; price: string; stock_status: string; purchasable?: boolean;
  image?: WooImage; attributes: { name: string; option: string }[];
};
export function plainText(value: string) {
  return value.replace(/<\/(?:p|li|div|h[2-4])>|<br\s*\/?>/gi, "\n").replace(/<[^>]*>/g, "")
    .replace(/&amp;/g, "&").replace(/&#0*39;|&apos;/g, "'").replace(/&quot;/g, '"')
    .replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&nbsp;/g, " ")
    .replace(/&times;|&#215;/g, "×").replace(/&ndash;|&#8211;/g, "–").replace(/&#8217;|&rsquo;/g, "’")
    .replace(/\s*\n\s*/g, "\n").trim();
}
function images(entries: WooImage[], name: string): CatalogProduct["images"] {
  return entries.filter((image) => {
    try {
      const url = new URL(image.src);
      return url.protocol === "https:" && !url.username && !url.password;
    } catch { return false; }
  })
    .map((image) => ({ src: image.src, alt: plainText(image.alt || name) }));
}
export const isColorAttribute = (name: string) => /^(pa[_-])?(colou?r|shade)$/i.test(name);
// Prefer the exact shade, then fall back to familiar colour words for other Woo names.
const swatches = new Map<string, { family: Shade; hex: string }>([
  ["black", { family: "Black", hex: "#282724" }],
  ["ivory", { family: "Ivory", hex: "#eee5d3" }],
  ["white", { family: "Ivory", hex: "#f7f4ed" }],
  ["navy", { family: "Blue", hex: "#283047" }],
  ["blue", { family: "Blue", hex: "#637994" }],
  ["pink", { family: "Pink", hex: "#c39e95" }],
  ["rose", { family: "Pink", hex: "#c39e95" }],
  ["green", { family: "Green", hex: "#99a285" }],
  ["sage", { family: "Green", hex: "#99a285" }],
  ["pistachio", { family: "Green", hex: "#99a285" }],
  ["brown", { family: "Brown", hex: "#896951" }],
  ["cocoa", { family: "Brown", hex: "#896951" }],
  ["beige", { family: "Brown", hex: "#c7b397" }],
  ["grey", { family: "Grey", hex: "#787173" }],
  ["gray", { family: "Grey", hex: "#787173" }],
  ["purple", { family: "Purple", hex: "#79547e" }],
  ["plum", { family: "Purple", hex: "#5d4553" }],
  ["red", { family: "Red", hex: "#982638" }],
  ["rose brown", { family: "Brown", hex: "#764f52" }],
  ["blush pink", { family: "Pink", hex: "#d7a8a2" }],
  ["coral pink", { family: "Pink", hex: "#b9575e" }],
  ["dusty rose", { family: "Pink", hex: "#d0808d" }],
  ["deep rose", { family: "Pink", hex: "#844552" }],
  ["sand beige", { family: "Brown", hex: "#c4a47b" }],
  ["peach beige", { family: "Brown", hex: "#b98772" }],
  ["caramel brown", { family: "Brown", hex: "#8e5f2d" }],
  ["almond beige", { family: "Brown", hex: "#b4957f" }],
  ["midnight navy", { family: "Blue", hex: "#18203d" }],
  ["stone grey", { family: "Grey", hex: "#787173" }],
  ["powder blue", { family: "Blue", hex: "#87afca" }],
  ["royal blue", { family: "Blue", hex: "#1f2877" }],
  ["sky blue", { family: "Blue", hex: "#7fb7e7" }],
  ["soft black", { family: "Black", hex: "#1e2b2f" }],
  ["emerald green", { family: "Green", hex: "#3c7a6e" }],
  ["slate green", { family: "Green", hex: "#6e7b7b" }],
  ["taupe brown", { family: "Brown", hex: "#917b66" }],
  ["pale sage", { family: "Green", hex: "#a0b4ad" }],
  ["smoky plum", { family: "Purple", hex: "#5d4553" }],
  ["deep plum", { family: "Purple", hex: "#543345" }],
  ["olive green", { family: "Green", hex: "#4e503b" }],
  ["mulberry", { family: "Purple", hex: "#734654" }],
  ["aubergine", { family: "Purple", hex: "#301821" }],
  ["berry red", { family: "Red", hex: "#5a162d" }],
  ["lilac", { family: "Purple", hex: "#a774e1" }],
  ["ruby red", { family: "Red", hex: "#982638" }],
  ["yellow", { family: "Yellow", hex: "#e6cb82" }],
  ["camel", { family: "Brown", hex: "#c2a279" }],
  ["orange", { family: "Orange", hex: "#c06739" }],
  ["shocking pink", { family: "Pink", hex: "#d00864" }],
  ["zinc", { family: "Blue", hex: "#197a94" }],
  ["petal pink", { family: "Pink", hex: "#df9f99" }],
  ["denim blue", { family: "Blue", hex: "#2b6899" }],
  ["peach pink", { family: "Pink", hex: "#eab8a4" }],
  ["pistachio green", { family: "Green", hex: "#91b88c" }],
  ["ice blue", { family: "Blue", hex: "#a4bdd2" }],
  ["clay brown", { family: "Brown", hex: "#a66352" }],
  ["indigo blue", { family: "Blue", hex: "#414b71" }],
  ["garnet red", { family: "Red", hex: "#7c1026" }],
  ["mauve purple", { family: "Purple", hex: "#976f90" }],
  ["teal green", { family: "Green", hex: "#3a7378" }],
  ["graphite grey", { family: "Grey", hex: "#77746f" }],
  ["cocoa brown", { family: "Brown", hex: "#765337" }],
  ["cream ivory", { family: "Ivory", hex: "#e5d8c1" }],
  ["chartreuse green", { family: "Green", hex: "#848023" }],
  ["forest green", { family: "Green", hex: "#15352f" }],
  ["mustard yellow", { family: "Yellow", hex: "#af780e" }],
  ["khaki beige", { family: "Brown", hex: "#aba17f" }],
  ["honey beige", { family: "Brown", hex: "#c09a69" }],
  ["rose taupe", { family: "Brown", hex: "#ac8174" }],
  ["dusty mauve", { family: "Purple", hex: "#936b89" }],
  ["raspberry red", { family: "Red", hex: "#87083f" }],
  ["ink blue", { family: "Blue", hex: "#0d365c" }],
  ["chestnut brown", { family: "Brown", hex: "#774947" }],
  ["moss green", { family: "Green", hex: "#85934e" }],
  ["lagoon blue", { family: "Blue", hex: "#177887" }],
  ["mint green", { family: "Green", hex: "#91c7b5" }],
  ["jade green", { family: "Green", hex: "#258876" }],
  ["pearl grey", { family: "Grey", hex: "#c4c8c2" }],
  ["cobalt blue", { family: "Blue", hex: "#1d3891" }],
  ["oyster ivory", { family: "Ivory", hex: "#cfc7ae" }],
  ["stone beige", { family: "Brown", hex: "#99907c" }],
  ["espresso brown", { family: "Brown", hex: "#50463e" }],
  ["oat beige", { family: "Brown", hex: "#b4a588" }],
  ["smoked mauve", { family: "Purple", hex: "#785963" }],
  ["apricot pink", { family: "Pink", hex: "#d89a7c" }],
  ["petrol blue", { family: "Blue", hex: "#12353d" }],
  ["steel grey", { family: "Grey", hex: "#707881" }],
  ["apple green", { family: "Green", hex: "#7faa80" }],
  ["orchid purple", { family: "Purple", hex: "#a567c1" }],
  ["black plum", { family: "Purple", hex: "#371725" }],
  ["silver lilac", { family: "Purple", hex: "#b3a4ab" }],
  ["butter yellow", { family: "Yellow", hex: "#e6cb82" }],
  ["toffee brown", { family: "Brown", hex: "#997648" }],
  ["mocha brown", { family: "Brown", hex: "#886451" }],
  ["champagne beige", { family: "Brown", hex: "#cec49d" }],
]);

function matchSwatch(color: string) {
  const name = color.trim().toLowerCase();
  const exact = swatches.get(name);
  if (exact) return exact;
  // Match whole words so e.g. "textured" doesn't select Red.
  for (const word of name.split(/[^a-z]+/)) {
    const match = swatches.get(word);
    if (match) return match;
  }
}

export function swatchFor(color: string) {
  return matchSwatch(color)?.hex;
}

function fabricFor(slugs: string[], fallback: Fabric = "Other"): Fabric {
  if (slugs.includes("crinkle-silk")) return "Crinkle Silk";
  if (slugs.includes("turkish-lawn")) return "Turkish Lawn";
  const entries: Partial<Record<string, Fabric>> = {
    modal: "Modal", chiffon: "Chiffon", silk: "Silk & satin", satin: "Silk & satin",
    jersey: "Jersey", georgette: "Georgette",
  };
  return slugs.map(slug => Object.hasOwn(entries, slug) ? entries[slug] : undefined).find(Boolean) ?? fallback;
}

// Older catalogue entries stay published in WordPress only. New products can still sync normally.
const wordpressOnlyIds = new Set([19, 20, 21, 22, 25, 26, 32, 35, 42, 43, 62]);
export const isStorefrontProduct = (id: number) => !wordpressOnlyIds.has(id);

// Previously synced JSON may predate the fabric and colour mappings.
export function refreshClassification(product: CollectionProduct): CollectionProduct {
  return {
    ...product,
    fabric: fabricFor(product.taxonomySlugs ?? [], product.fabric),
    shade: product.color === "Original" ? "" : matchSwatch(product.color)?.family ?? product.shade,
  };
}

export function normalizeProduct(product: WooProduct, variations: WooVariation[]): CollectionProduct | null {
  if (product.status !== "publish" || product.catalog_visibility === "hidden" || !["simple", "variable"].includes(product.type)) return null;
  const name = plainText(product.name);
  const placeholder = [{ src: "/images/product-placeholder.svg", alt: `Photo not yet available for ${name}` }];
  const parentImages = images(product.images || [], name);
  const colors = [...(product.attributes || []).filter((a) => isColorAttribute(a.name)).flatMap((a) => a.options || []),
    ...variations.filter((v) => v.status === "publish").flatMap((v) => v.attributes.filter((a) => isColorAttribute(a.name)).map((a) => a.option))]
    .map(plainText).filter(Boolean);
  if (new Set(colors.map((color) => color.toLowerCase())).size > 1) {
    throw new Error(`Product ${product.id}: create a separate WooCommerce product for each colour and link them with _hs_color_group.`);
  }
  const parentColor = colors[0] || "Original";
  const groupValue = product.meta_data?.find((entry) => entry.key === "_hs_color_group")?.value;
  const colorGroup = typeof groupValue === "string" && /^[a-z0-9][a-z0-9_-]{0,79}$/i.test(groupValue.trim()) ? groupValue.trim().toLowerCase() : undefined;
  const metaText = (key: string) => {
    const value = product.meta_data?.find((entry) => entry.key === key)?.value;
    return typeof value === "string" ? plainText(value) || undefined : undefined;
  };
  const accordions = {
    details: metaText("_hs_accordion_details"),
    care: metaText("_hs_accordion_care"),
    delivery: metaText("_hs_accordion_delivery"),
  };
  const variant = (source: WooVariation): CatalogVariant => {
    const attributes = source.attributes.map((a) => ({ name: plainText(a.name), option: plainText(a.option) }));
    const color = parentColor;
    // Every parent is one colour; size options can safely share its full gallery.
    const ownImages = source.image ? images([source.image], name) : [];
    const validPrice = source.price !== "" && Number.isFinite(Number(source.price)) && Number(source.price) >= 0;
    return {
      id: `woo-variant-${source.id}`, wooId: source.id, sku: source.sku?.trim() || undefined, color,
      label: attributes.filter((a) => !isColorAttribute(a.name)).map((a) => a.option).join(" / ") || color,
      swatch: swatchFor(color), attributes, price: validPrice ? Number(source.price) : 0,
      images: ownImages.length ? [...ownImages, ...parentImages.filter((image) => image.src !== ownImages[0].src)] : parentImages.length ? parentImages : placeholder,
      stockStatus: source.stock_status === "outofstock" ? "sold-out" : "in-stock",
      backorder: source.stock_status === "onbackorder",
      purchasable: source.purchasable !== false && validPrice && source.stock_status !== "outofstock" && attributes.every((a) => a.option !== ""),
    };
  };
  const simpleColor = product.attributes?.find((a) => isColorAttribute(a.name))?.options?.[0] || "Original";
  const variants = product.type === "variable" ? variations.filter((v) => v.status === "publish").map(variant) : [variant({ id: product.id, status: product.status, price: product.price, stock_status: product.stock_status, purchasable: product.purchasable, attributes: [{ name: "Color", option: simpleColor }] })];
  if (!variants.length) return null;
  const selected = variants.find((v) => v.purchasable) || variants[0];
  const categories = product.categories || [];
  const categoryIds = categories.flatMap(({ id }) => typeof id === "number" && Number.isSafeInteger(id) && id > 0 ? [id] : []);
  const slugs = [...categories, ...(product.tags || [])].map((c) => c.slug);
  const fabric = fabricFor(slugs);
  const tabs = (["new-in", "best-sellers", "occasion"] as ProductTabId[]).filter((tab) => slugs.includes(tab));
  const shade = matchSwatch(selected.color)?.family ?? "Printed";
  return { id: `woo-${product.id}`, source: { provider: "woocommerce", externalId: product.id },
    sku: product.sku?.trim() || undefined, size: metaText("_hs_size"), compareSku: metaText("_hs_compare_sku"),
    slug: product.slug, name, description: plainText(product.description || ""), shortDescription: plainText(product.short_description || ""),
    accordions: accordions.details || accordions.care || accordions.delivery ? accordions : undefined, colorGroup, color: selected.color, price: selected.price, currency: "PKR", images: parentImages.length ? parentImages : selected.images, stockStatus: variants.some((v) => v.purchasable) ? "in-stock" : "sold-out", colorCount: new Set(variants.map((v) => v.color)).size, tabs, fabric, shade, taxonomySlugs: [...new Set(slugs)], categoryIds, onSale: product.on_sale === true, variants, commerce: { synced: true, purchasable: variants.some((v) => v.purchasable), type: product.type as "simple" | "variable" } };
}
