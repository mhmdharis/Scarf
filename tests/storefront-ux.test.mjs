import { styleMatches, styleQuestions, getStyleResult } from "../lib/style-finder.ts";
import test from "node:test";
import assert from "node:assert/strict";
import { catalogCollections, homepageSelection, parseShopFilters, filterCollectionProducts } from "../lib/catalog/collections.ts";

const product = (id, fabric, taxonomySlugs = [], extra = {}) => ({
  id, name: id, fabric, taxonomySlugs, stockStatus: "in-stock", images: [{ src: "/" + id }],
  price: 600, color: "Original", tabs: [], ...extra,
});
const fixtures = [
  ...Array.from({ length: 9 }, (_, n) => product("chiffon-" + n, "Chiffon")),
  product("lawn", "Turkish Lawn"), product("silk", "Crinkle Silk"),
  product("pins", "Other", ["bulb-pins"]), product("box", "Other", ["gift-sets"]),
  product("sold", "Modal", [], { stockStatus: "sold-out", tabs: ["best-sellers"] }),
  product("hidden", "Jersey", [], { commerce: { purchasable: false } }),
];

test("each home tab contains only available items from the linked collection", () => {
  const sections = catalogCollections(fixtures, []);
  const { tabs, featured, looks, bestSellers } = homepageSelection(sections);
  assert.deepEqual(tabs.map(tab => tab.id), ["chiffon", "turkish-lawn", "crinkle-silk", "hijab-pins", "gift-sets"]);
  for (const tab of tabs) {
    const target = sections.find(s => s.collection.slug === tab.id);
    assert.deepEqual(tab.products, target.products.slice(0, 6));
  }
  assert.equal(bestSellers, false);
  assert.deepEqual(featured.slice(0, 5).map(p => p.id), ["chiffon-0", "lawn", "silk", "pins", "box"]);
  assert.equal(new Set(featured.map(p => p.id)).size, 8);
  assert.deepEqual(looks.map(p => p.fabric), ["Chiffon", "Turkish Lawn", "Crinkle Silk"]);
});

test("best sellers never get padded with unrelated products", () => {
  const top = product("top", "Chiffon", [], { tabs: ["best-sellers"] });
  const { bestSellers, featured } = homepageSelection(catalogCollections([top, ...fixtures], []));
  assert.equal(bestSellers, true);
  assert.deepEqual(featured, [top]);
  assert.deepEqual(homepageSelection([]).tabs, []);
});

test("store search understands category terms, fabric and colour in either order", () => {
  const items = [...fixtures, product("Champagne Beige", "Chiffon", [], { color: "Champagne Beige", shade: "Brown" })];
  const search = q => filterCollectionProducts(items, parseShopFilters(new URLSearchParams({ q }))).map(p => p.id);
  assert.deepEqual(search("Bulb pins"), ["pins"]);
  assert.deepEqual(search("gift sets"), ["box"]);
  assert.deepEqual(search("brown chiffon"), ["Champagne Beige"]);
  assert.deepEqual(search("chiffon champagne"), ["Champagne Beige"]);
  assert.deepEqual(search("scarves lawn"), ["lawn"]);
  assert.deepEqual(search("missing product"), []);
});

test("all 27 quiz results pair an in-stock product with its own photo and collection", () => {
  const outfits = ["Turkish Lawn", "Chiffon", "Crinkle Silk"].flatMap(fabric =>
    ["Ivory", "Blush", "Midnight"].map(color => product(fabric + color, fabric, [], {
      slug: fabric.replace(" ", "-") + color, color,
    })));
  const matches = styleMatches(outfits);
  for (const { id: occasion } of styleQuestions[0].options) {
    for (const [i, { id: palette }] of styleQuestions[1].options.entries()) {
      for (const [j, { id: feel }] of styleQuestions[2].options.entries()) {
        const item = outfits[3 * j + i];
        const result = getStyleResult({ occasion, palette, feel }, matches);
        assert.equal(result.href, "/products/" + item.slug);
        assert.equal(result.name, item.name);
        assert.equal(result.image, item.images[0].src);
        assert.equal(result.collection.href, "/collections/" + item.fabric.toLowerCase().replace(" ", "-"));
      }
    }
  }
  const unavailable = styleMatches(outfits.map(item => ({ ...item, stockStatus: "sold-out" })));
  assert.equal(getStyleResult({ occasion: "work", palette: "soft", feel: "soft" }, unavailable).href, null);
});
