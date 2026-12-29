import assert from "node:assert/strict";
import test from "node:test";
import { analyticsPage, createPageTracker, storefrontContainer } from "../lib/store-analytics.ts";

const origin = "https://hsbysaman.com";

test("only a web container ID is accepted, with an explicit off switch", () => {
  assert.equal(storefrontContainer(), "GTM-NFCFNKLD");
  assert.equal(storefrontContainer(" GTM-ABCDE12 "), "GTM-ABCDE12");
  for (const value of ["off", "", "G-ABCDE12", "GTM-ABCDE12&other=value"]) {
    assert.equal(storefrontContainer(value), null);
  }
});

test("only canonical public pages are eligible", () => {
  for (const path of ["/", "/products/black", "/collections/all", "/pages/privacy-policy", "/blog", "/blog/example", "/style-finder"]) {
    assert.equal(analyticsPage(origin, path), origin + path);
  }
  for (const path of ["/account/reset", "/cart", "/checkout", "/order-confirmation/1", "/account/orders/3", "/api/cart", "/collections/all?q=private", "/#token"]) {
    assert.equal(analyticsPage(origin, path), null);
  }
  for (const host of ["https://wp.hsbysaman.com", "http://localhost:3000", "http://hsbysaman.com", origin + ".example"]) {
    assert.equal(analyticsPage(host, "/"), null);
  }
});

test("GTM initializes once and each public navigation emits one sanitized page view", () => {
  const track = createPageTracker();
  const layer = [{ event: "existing" }];
  const win = { dataLayer: layer, document: { referrer: "https://example.com/path?q=private#token" } };
  track(win, null);
  assert.equal(win.gtag, undefined);
  assert.equal(layer.length, 1);
  const first = origin + "/";
  const second = origin + "/products/black";
  track(win, first);
  track(win, first);
  track(win, second);
  assert.equal(win.dataLayer, layer);
  assert.equal(typeof win.gtag, "function");
  assert.deepEqual([...layer[1]], ["consent", "default", {
    analytics_storage: "granted", ad_storage: "denied", ad_user_data: "denied", ad_personalization: "denied",
  }]);
  assert.equal(layer[2][1].send_page_view, false);
  assert.equal(layer[3][0], "js");
  assert.ok(layer[3][1] instanceof Date);
  assert.equal(layer.some(row => row[0] === "config" || row[0] === "event"), false);
  assert.deepEqual(layer.filter(row => row.event === "hs_page_view"), [
    { event: "hs_page_view", page_location: first, page_referrer: "https://example.com" },
    { event: "hs_page_view", page_location: second, page_referrer: first },
  ]);
  assert.doesNotMatch(JSON.stringify(layer), /private|token/);
});

test("decline or private navigation stops events until consent and a public page return", () => {
  const track = createPageTracker();
  const win = { document: { referrer: "" } };
  track(win, null);
  assert.equal(win.dataLayer, undefined);
  track(win, origin + "/");
  track(win, null);
  track(win, null);
  assert.deepEqual([...win.dataLayer.at(-1)], ["consent", "update", { analytics_storage: "denied" }]);
  track(win, origin + "/");
  const layer = win.dataLayer;
  assert.deepEqual([...layer.at(-3)], ["consent", "update", { analytics_storage: "granted" }]);
  assert.equal(layer.filter(row => row[0] === "js").length, 1);
  assert.equal(layer.filter(row => row.event === "hs_page_view").length, 2);
  assert.equal(layer.at(-1).page_referrer, "");
});
