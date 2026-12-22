import test from "node:test";
import assert from "node:assert/strict";
import { parseShopFilters, filterCollectionProducts, collectionLinks, collections, productMatchesCollection, sortOptions } from "../lib/catalog/collections.ts";

const products = [
  { id: "a", name: "Olive Modal", color: "Pistachio", fabric: "Modal", shade: "Green", price: 2850, stockStatus: "in-stock" },
  { id: "b", name: "Rose Satin", color: "Muted Rose", fabric: "Silk & satin", shade: "Pink", price: 3200, stockStatus: "in-stock" },
  { id: "c", name: "Black Chiffon", color: "Black", fabric: "Chiffon", shade: "Black", price: 3000, stockStatus: "sold-out" },
];
const filter = (query) => filterCollectionProducts(products, parseShopFilters(new URLSearchParams(query)));

test("default catalog preserves editorial order", () => assert.deepEqual(filter("").map((p) => p.id), ["a", "b", "c"]));
test("sale and accessory collections match synced WooCommerce fields", () => {
  const sale = collections.find(({ slug }) => slug === "sale");
  const accessories = collections.find(({ slug }) => slug === "accessories");
  const magnets = collections.find(({ slug }) => slug === "hijab-magnets");
  assert.equal(productMatchesCollection(products[0], sale), false);
  assert.equal(productMatchesCollection({ ...products[0], onSale: true }, sale), true);
  assert.equal(productMatchesCollection(products[0], accessories), false);
  assert.equal(productMatchesCollection({ ...products[0], taxonomySlugs: ["undercaps"] }, accessories), true);
  assert.equal(productMatchesCollection({ ...products[0], taxonomySlugs: ["undercaps"] }, magnets), false);
});
test("each accessory type appears in its own collection and the accessories page", () => {
  const matches = (term, slug) => productMatchesCollection(
    { ...products[0], taxonomySlugs: [term] }, collections.find((item) => item.slug === slug),
  );
  for (const [term, category] of [
    ["bulb-pins", "hijab-pins"], ["needle-pins", "hijab-pins"], ["magnetic-pins", "hijab-magnets"],
    ["brooches", "brooches-clips"], ["hijab-clips", "brooches-clips"], ["hijab-tape", "hijab-tape"],
    ["undercaps", "undercaps"], ["gift-boxes", "gift-sets"], ["hijab-bouquets", "gift-sets"],
  ]) {
    assert.equal(matches(term, category), true, term);
    assert.equal(matches(term, "accessories"), true, term);
    assert.equal(matches(category, "accessories"), true, category);
  }
  assert.equal(matches("magnetic-pins", "hijab-pins"), false);
  assert.equal(matches("chiffon", "accessories"), false);
});
test("invalid and duplicate URL values are normalized", () => {
  const parsed = parseShopFilters(new URLSearchParams("fabric=Modal&fabric=Modal&fabric=Invalid&shade=Unknown&sort=best-selling&price=-10"));
  assert.deepEqual(parsed.fabrics, ["Modal"]);
  assert.deepEqual(parsed.shades, []);
  assert.equal(parsed.sort, "featured");
  assert.equal(parsed.price, "any");
});
test("multiple fabrics use OR; different filters use AND", () => {
  assert.equal(filter("fabric=Modal&fabric=Chiffon").length, 2);
  assert.deepEqual(filter("fabric=Modal&fabric=Chiffon&stock=1").map((p) => p.id), ["a"]);
  assert.equal(filter("fabric=Modal&shade=Pink").length, 0);
});
test("price bands include the exact 3000 boundary only in upper band", () => {
  assert.deepEqual(filter("price=under-3000").map((p) => p.id), ["a"]);
  assert.deepEqual(filter("price=3000-plus").map((p) => p.id), ["b", "c"]);
});
test("sorting does not mutate source products", () => {
  assert.deepEqual(filter("sort=price-desc").map((p) => p.id), ["b", "c", "a"]);
  assert.deepEqual(filter("sort=name-asc").map((p) => p.id), ["c", "a", "b"]);
  assert.deepEqual(products.map((p) => p.id), ["a", "b", "c"]);
});
test("search matches shade and ignores surrounding whitespace and case", () => assert.deepEqual(filter("q=%20PISTACHIO%20").map((p) => p.id), ["a"]));
test("new category tabs and sort options exclude best selling", () => {
  assert.ok(collectionLinks.every((link) => !link.slug.includes("best")));
  assert.ok(sortOptions.every((option) => !option.value.includes("best")));
});
