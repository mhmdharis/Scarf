import test from "node:test";
import assert from "node:assert/strict";
import { placeOrder, reviewCheckout } from "../lib/commerce/cart-client.ts";
import { articles, articlePath } from "../lib/journal.ts";

test("a failed order response never encourages a second submission", async t => {
  const fetch = t.mock.method(globalThis, "fetch");
  for (const response of [() => { throw new Error("offline"); }, () => new Response("Bad gateway"), () => Response.json({})]) {
    fetch.mock.mockImplementation(response);
    await assert.rejects(placeOrder({}, "quote"), /contact us before ordering again/);
  }
  assert.equal(fetch.mock.callCount(), 3);
  await assert.rejects(reviewCheckout({}), /check your delivery total/);
});

test("changed checkout totals still require review before resubmission", async t => {
  const quote = { id: "new-total" };
  const fetch = t.mock.method(globalThis, "fetch", () => Response.json({ error: "Review your total", quote }, { status: 409 }));
  assert.deepEqual(await placeOrder({}, "old-total"), { updatedQuote: quote, message: "Review your total" });
  assert.equal(fetch.mock.callCount(), 1);
});

test("each styling article has one path, distinct sections and two product suggestions", () => {
  for (const key of ["title", "description", "slug"]) {
    assert.equal(new Set(articles.map(a => a[key])).size, articles.length);
  }
  for (const article of articles) {
    assert.match(articlePath(article), /^\/blog\/[a-z0-9-]+$/);
    assert.equal(new Set(article.products).size, 2);
    assert.equal(new Set(article.sections.map(s => s.heading)).size, article.sections.length);
  }
});
