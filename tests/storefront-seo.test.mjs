import { test } from "node:test";
import assert from "node:assert/strict";
import { breadcrumbs, isStorefrontHost, pageMetadata, productSchema, serializeSchema, siteUrl } from "../lib/seo/storefront.ts";
import { catalogCollections, collectionAlias, filterCollectionProducts, parseShopFilters, primaryCollection } from "../lib/catalog/collections.ts";
import { colorLink } from "../lib/catalog/product-colors.ts";
import { normalizeProduct, refreshClassification } from "../lib/commerce/normalize-product.ts";

const make = (slug, price = 650) => normalizeProduct({
  id: 123, slug, name: "HS <Blue>", sku: "BLUE-123", type: "simple", status: "publish",
  price: String(price), stock_status: "instock", categories: [{ id: 5, slug }],
  attributes: [{ name: "Colour", options: ["Zinc"] }],
  images: [{ src: "https://example.com/blue.jpg", alt: "Blue scarf" }],
}, []);

test("only the chosen HTTPS storefront host is eligible for indexing", () => {
  for (const host of [null, "localhost:3000", "store.hostingersite.com", "scarf-delta.vercel.app", "hsbysaman.com.example", "www.hsbysaman.com"]) {
    assert.equal(isStorefrontHost(host), false);
  }
  assert.ok(isStorefrontHost("HSBYSAMAN.COM:443"));
  assert.throws(() => siteUrl("//example.com/product"));
  const meta = pageMetadata({ path: "/collections/all", title: "Shop", description: "Choose a scarf.", noindex: true });
  assert.equal(meta.alternates.canonical, "https://hsbysaman.com/collections/all");
  assert.equal(meta.robots.index, false);
  assert.equal(meta.openGraph.url, meta.alternates.canonical);
  assert.equal(meta.twitter.images[0].url, meta.openGraph.images[0].url);
});

test("schema follows the selected offer and a missing SKU is never invented", () => {
  const item = make("turkish-lawn");
  const option = item.variants[0];
  const offer = (changes) => productSchema(item, { ...option, ...changes }, "Details", "Hijabs");
  assert.equal(offer({}).sku, "BLUE-123");
  assert.equal(offer({}).isVariantOf, undefined);
  assert.equal(offer({}).offers.priceCurrency, "PKR");
  assert.equal(offer({ price: 750 }).offers.price, 750);
  assert.equal(offer({}).offers.availability, "https://schema.org/InStock");
  assert.equal(offer({ backorder: true }).offers.availability, "https://schema.org/BackOrder");
  assert.equal(offer({ purchasable: false }).offers.availability, "https://schema.org/OutOfStock");
  assert.equal(offer({ price: 0, purchasable: false }).offers, undefined);
  assert.equal(new URL(offer({}).image[0]).searchParams.get("url"), item.images[0].src);
  const changed = { ...item, sku: undefined, colorGroup: "lawn", commerce: { type: "variable", synced: true } };
  const result = productSchema(changed, option, "Details", "Hijabs");
  assert.equal(result.sku, undefined);
  assert.equal(result.isVariantOf.productGroupID, "lawn");
  assert.equal(result.offers.url, "https://hsbysaman.com/products/turkish-lawn?variant=123");
});

test("structured data escapes script delimiters and uses absolute breadcrumbs", () => {
  const input = { description: "</script><h1>Blue & green</h1>" };
  const encoded = serializeSchema(input);
  assert.ok(!encoded.includes("<"));
  assert.deepEqual(JSON.parse(encoded), input);
  const trail = breadcrumbs({ name: "Hijab pins", path: "/collections/hijab-pins" });
  assert.deepEqual(trail.itemListElement.map(c => c.position), [1, 2]);
  assert.equal(trail.itemListElement[1].item, "https://hsbysaman.com/collections/hijab-pins");
});

test("old Woo snapshots, clean collection routes and aliases agree", () => {
  const old = { ...make("turkish-lawn"), fabric: "Other", shade: "Printed" };
  const lawn = refreshClassification(old);
  assert.equal(old.fabric, "Other");
  assert.equal(lawn.fabric, "Turkish Lawn");
  assert.equal(lawn.shade, "Blue");
  const silk = make("crinkle-silk");
  const pins = make("hijab-pins", 150);
  const products = [lawn, silk, pins].map(item => ({ ...item, categoryIds: [] }));
  const categories = [{ id: 23, slug: "turkish-lawn" }, { id: 15, slug: "uncategorized" }];
  const lists = catalogCollections(products, categories).filter(section => section.products.length);
  assert.deepEqual(lists.map(x => x.collection.slug).sort(), ["accessories", "all", "crinkle-silk", "hijab-pins", "turkish-lawn"]);
  assert.equal(primaryCollection(pins).slug, "hijab-pins");
  assert.equal(collectionAlias("category-23-turkish-lawn", categories, products), "turkish-lawn");
  assert.equal(collectionAlias("category-42-turkish-lawn", categories, products), undefined);
  assert.equal(collectionAlias("silk", categories, products), "crinkle-silk");
  assert.equal(collectionAlias("silk", categories, [...products, make("satin")]), undefined);
});

test("price bands and fabric filters match the current range", () => {
  const items = [make("chiffon", 599), make("turkish-lawn", 600), make("crinkle-silk", 999), make("gift-sets", 1000)];
  const match = query => filterCollectionProducts(items, parseShopFilters(new URLSearchParams(query))).map(p => p.price);
  assert.deepEqual(match("price=under-600"), [599]);
  assert.deepEqual(match("price=600-999"), [600, 999]);
  assert.deepEqual(match("price=1000-plus"), [1000]);
  assert.deepEqual(match("fabric=Turkish+Lawn"), [600]);
  assert.deepEqual(match("fabric=Crinkle+Silk"), [999]);
  assert.deepEqual(match("fabric=Silk+%26+satin"), [999]);
});

test("swatches keep option links while avoiding duplicate option data", () => {
  const item = make("turkish-lawn");
  const link = colorLink(item, "#197a94");
  assert.equal(link.href, "/products/turkish-lawn");
  assert.equal(link.thumbnail, undefined);
  assert.equal("variants" in link, false);
  assert.equal("description" in link, false);
  const variable = { ...item, commerce: { type: "variable", synced: true } };
  assert.equal(colorLink(variable).href, "/products/turkish-lawn?variant=123");
  assert.equal(colorLink(variable).thumbnail, item.images[0].src);
});
