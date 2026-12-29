import test from "node:test";
import assert from "node:assert/strict";
import { cartChange, cartView, productView, purchaseEvent } from "../lib/shop-events.ts";
import { analyticsContext, createPageTracker } from "../lib/store-analytics.ts";

const origin = "https://hsbysaman.com";
const line = { key: "privateKey", id: 17, name: "Butter Yellow", quantity: 2, lineValue: 1198 };
const cart = {
  ready: true, items: [line], errors: [], coupons: [{ code: "privateCoupon" }],
  amounts: { currency: "PKR", shipping: 250, tax: 0 },
};
const order = { orderId: 999, status: "processing", redirectUrl: "/account/orders/999?private", email: "private@example.org" };

test("product impressions and confirmed cart quantity changes use Woo IDs and only the affected units", () => {
  const view = productView(17, line.name, 599);
  assert.equal(view.event, "view_item");
  assert.deepEqual(view.ecommerce, { currency: "PKR", value: 599,
    items: [{ item_id: "17", item_name: line.name, item_brand: "HS by Saman", quantity: 1, price: 599 }] });
  assert.equal(productView(null, line.name, 599), null);
  assert.deepEqual(cartChange(cart, { id: 17, added: 1 }), { ...view, event: "add_to_cart" });
  assert.equal(cartChange(cart, { id: 18, added: 1 }), null);
  assert.equal(cartChange(cart, { before: line }), null);
  const one = { ...line, quantity: 1, lineValue: 599 };
  assert.deepEqual(cartChange(cart, { before: one }), { ...view, event: "add_to_cart" });
  assert.deepEqual(cartChange({ ...cart, items: [one] }, { before: line }), { ...view, event: "remove_from_cart" });
  const removed = cartChange({ ...cart, items: [] }, { before: line });
  assert.equal(removed.ecommerce.value, 1198);
  assert.equal(removed.ecommerce.items[0].quantity, 2);
  assert.equal(removed.event, "remove_from_cart");
});

test("empty, invalid and failed carts are never counted as checkout starts", () => {
  assert.equal(cartView("view_cart", cart).ecommerce.value, 1198);
  assert.equal(cartView("begin_checkout", cart).event, "begin_checkout");
  for (const bad of [null, { items: [] }, { amounts: undefined }, { errors: ["failed"] },
    { items: [{ ...line, lineValue: NaN }] }, { items: [{ ...line, quantity: 0 }] }]) {
    assert.equal(cartView("begin_checkout", bad && { ...cart, ...bad }), null);
  }
});

test("confirmed revenue excludes delivery and taxes and uses discounted line totals", () => {
  const confirmed = purchaseEvent({ ...cart, amounts: { ...cart.amounts, tax: 45 },
    items: [{ ...line, lineValue: 998.50 }, { id: 28, name: "Pins", quantity: 1, lineValue: 150 }] }, order, "cod");
  assert.equal(confirmed.event, "purchase");
  assert.deepEqual(confirmed.ecommerce, {
    currency: "PKR", transaction_id: "999", shipping: 250, tax: 45, value: 1148.5,
    items: [
      { item_id: "17", item_name: "Butter Yellow", item_brand: "HS by Saman", price: 499.25, quantity: 2 },
      { item_id: "28", item_name: "Pins", item_brand: "HS by Saman", price: 150, quantity: 1 },
    ],
  });
  for (const status of ["failed", "cancelled", "refunded", "pending", "checkout-draft", ""]) {
    assert.equal(purchaseEvent(cart, { ...order, status }, "cod"), null);
  }
  assert.equal(purchaseEvent(cart, { updatedQuote: cart }, "cod"), null);
  assert.equal(purchaseEvent(cart, { ...order, status: "on-hold" }, "bacs"), null);
  assert.equal(purchaseEvent(cart, { ...order, status: "on-hold" }, "cod").event, "purchase");
});

test("shop events require consent and an allowed route, never send private fields or duplicate the sale", () => {
  const win = { location: { origin, pathname: "/cart", search: "?private", hash: "#private" },
    document: { referrer: "https://example.org/private" } };
  const track = createPageTracker();
  const view = cartView("view_cart", cart);
  assert.equal(track.send(win, view), false);
  assert.equal(win.dataLayer, undefined);
  for (const path of ["/account/reset", "/order-confirmation/999", "/checkout?private", "/account/orders/999"]) {
    assert.equal(analyticsContext(origin, path), null);
  }
  assert.equal(analyticsContext("https://preview.example.org", "/cart"), null);
  track(win, analyticsContext(origin, "/cart"));
  assert.ok(track.send(win, view));
  win.location.pathname = "/checkout";
  assert.equal(track.send(win, view), false);
  track(win, analyticsContext(origin, "/checkout"));
  assert.ok(track.send(win, cartView("begin_checkout", cart)));
  const sale = purchaseEvent(cart, order, "cod");
  let finished = false;
  assert.ok(track.send(win, sale, () => { finished = true; }));
  win.dataLayer.at(-1).eventCallback("container");
  assert.ok(finished);
  assert.equal(track.send(win, sale), false);
  assert.deepEqual(win.dataLayer.filter(row => row.event).map(row => row.event), ["view_cart", "begin_checkout", "purchase"]);
  for (const [i, row] of win.dataLayer.entries()) {
    if (row.event) assert.deepEqual(win.dataLayer[i - 1], { ecommerce: null });
  }
  assert.doesNotMatch(JSON.stringify(win.dataLayer), /private|@|redirectUrl|coupon|email/i);
  track(win, null);
  assert.equal(track.send(win, view), false);
  track(win, analyticsContext(origin, "/checkout"));
  win.dataLayer.push = () => { throw new Error("blocked"); };
  assert.equal(track.send(win, view), false);
});
