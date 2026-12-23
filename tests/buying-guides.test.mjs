import test from "node:test";
import assert from "node:assert/strict";
import { collectionLinks } from "../lib/catalog/collections.ts";
import { collectionGuide, fabricComparison } from "../lib/catalog/buying-guides.ts";
import { buyingQuestions, productGuide } from "../lib/catalog/product-details.ts";
import { plainText } from "../lib/commerce/normalize-product.ts";

test("each shop destination has an original guide and related links", () => {
  const slugs = collectionLinks.map(link => link.slug);
  const titles = new Set();
  for (const slug of slugs) {
    const guide = collectionGuide(slug);
    assert.equal(guide.tips.length, 2);
    assert.equal(new Set(guide.questions.map(q => q.question)).size, 4);
    assert.ok(guide.questions.every(q => q.question.endsWith("?") && q.answer.length > 35));
    assert.ok(guide.related.every(other => other !== slug && slugs.includes(other)));
    titles.add(guide.title);
  }
  assert.equal(titles.size, 7);
  assert.ok(fabricComparison.every(item => slugs.includes(item.slug)));
  assert.equal(collectionGuide("constructor"), undefined);
  assert.equal(collectionGuide("modal"), undefined);
});

test("only a SKU with a confirmed size gets its measurements", () => {
  const lawn = { sku: "HS-TL-CAMEL", colorGroup: "hs-turkish-lawn", color: "Camel" };
  assert.match(buyingQuestions({ ...lawn, size: "72 × 34 inches" })[0].answer, /72 × 34 inches/);
  for (const item of [lawn, { sku: "HS-CS-BLACK-PLUM", colorGroup: "hs-crinkle-silk", color: "Black Plum" }]) {
    assert.doesNotMatch(JSON.stringify(buyingQuestions(item)), /72|34|opaque|100%/);
  }
  assert.deepEqual(buyingQuestions({sku: "other"}), []);
  for (const sku of ["HS-GIFT-BOX", "HS-PIN-BULB-12", "HS-SET-BLACK", "HS-GIFT-BOUQUET-4"]) {
    assert.equal(buyingQuestions({ sku }).length, 2);
  }
});

test("WooCommerce answers stay separate from the shade comparison and preserve edits", () => {
  const item = { id: "a", sku: "HS-CHF-BLUSH-PINK", colorGroup: "hs-chiffon", color: "Blush Pink",
    compareSku: "b", shortDescription: "Chiffon", description: "Fold once.\nCompare shades." };
  const other = { id: "b", sku: "b", colorGroup: item.colorGroup, stockStatus: "in-stock" };
  const catalog = [item, other];
  assert.equal(productGuide(item, catalog).questions.length, 2);
  const description = plainText("<p>Fold once.</p><p>Compare shades.</p><h3>Before you order</h3><p><strong>How do I check?</strong> Ask about this piece.</p>");
  const result = productGuide({ ...item, description }, catalog);
  assert.deepEqual(result.paragraphs, ["Fold once."]);
  assert.equal(result.comparison, "Compare shades.");
  assert.equal(result.alternative, other);
  assert.deepEqual(result.questions, [{ question: "How do I check?", answer: "Ask about this piece." }]);
});
