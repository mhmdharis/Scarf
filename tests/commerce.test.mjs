import test from "node:test";
import assert from "node:assert/strict";
import { createHmac } from "node:crypto";
import { isStorefrontProduct, normalizeProduct, isColorAttribute } from "../lib/commerce/normalize-product.ts";
import { sameOrigin, validQuantity, verifyWebhook } from "../lib/commerce/security.ts";
import { money } from "../lib/commerce/cart-types.ts";
import { estimatePakistanDelivery, hasPakistanDelivery, pakistanRegions } from "../lib/commerce/delivery.ts";

const product = { id: 101, name: "Everyday &amp; Occasion", slug: "everyday", type: "variable", status: "publish", price: "2000", stock_status: "instock", images: [{ src: "https://shop.example.com/parent.jpg" }], attributes: [{ name: "Color", options: ["Sage"] }], meta_data: [{ key: "_hs_color_group", value: "everyday-modal" }], categories: [{ slug: "modal" }], tags: [{ slug: "new-in" }], date_modified_gmt: "2026-09-08T00:00:00" };
const variants = [
  { id: 201, status: "publish", price: "2200", stock_status: "instock", attributes: [{ name: "Size", option: "S" }], image: { src: "https://shop.example.com/sage.jpg" } },
  { id: 202, status: "publish", price: "2300", stock_status: "outofstock", attributes: [{ name: "Size", option: "M" }], image: { src: "https://shop.example.com/sage-medium.jpg" } },
];
test("Single-colour MySQL snapshot preserves size IDs, images, prices and stock", () => {
  const result = normalizeProduct(product, variants);
  assert.equal(result.name, "Everyday & Occasion");
  assert.equal(result.fabric, "Modal");
  assert.equal(result.colorGroup, "everyday-modal");
  assert.equal(result.color, "Sage");
  assert.equal(result.variants[1].label, "M");
  assert.deepEqual(result.tabs, ["new-in"]);
  assert.equal(result.variants[0].wooId, 201);
  assert.equal(result.variants[1].price, 2300);
  assert.equal(result.variants[1].purchasable, false);
  assert.deepEqual(result.variants[1].images.map((i) => i.src), ["https://shop.example.com/sage-medium.jpg", product.images[0].src]);
});
test("size options without an image inherit their own colour product gallery", () => {
  const result = normalizeProduct(product, [{ ...variants[0], image: undefined }]);
  assert.equal(result.variants[0].images[0].src, product.images[0].src);
});
test("simple products keep their full gallery and use their real Woo product ID", () => {
  const result = normalizeProduct({ ...product, type: "simple" }, []);
  assert.equal(result.variants[0].wooId, 101);
  assert.equal(result.variants[0].images[0].src, product.images[0].src);
});
test("draft, hidden and unsupported products are not listed", () => {
  for (const overrides of [{ status: "draft" }, { catalog_visibility: "hidden" }, { type: "external" }]) assert.equal(normalizeProduct({ ...product, ...overrides }, variants), null);
});
test("WordPress-only products stay off the storefront without disabling new arrivals", () => {
  for (const id of [19, 20, 21, 22, 25, 26, 32, 35, 42, 43, 62]) {
    assert.equal(isStorefrontProduct(id), false);
  }
  assert.ok(isStorefrontProduct(71));
  assert.ok(isStorefrontProduct(240));
});
test("PKR delivery is charged once, even after an address check or discount", () => {
  const initial = { currency_code: "PKR", currency_minor_unit: 2, total_price: "119800", total_shipping: null };
  assert.deepEqual(estimatePakistanDelivery(initial), { shipping: 25000, total: 144800 });
  const quoted = { ...initial, total_price: "144800", total_shipping: "25000" };
  assert.deepEqual(estimatePakistanDelivery(quoted), { shipping: 25000, total: 144800 });
  assert.equal(hasPakistanDelivery(quoted), true);
  assert.equal(estimatePakistanDelivery({ ...quoted, total_price: "134800" }).total, 134800);
  assert.equal(estimatePakistanDelivery({ ...initial, currency_minor_unit: 0, total_price: "599" }).total, 849);
  assert.equal(hasPakistanDelivery(initial), false);
  assert.equal(hasPakistanDelivery({ ...quoted, total_shipping: "50000" }), false);
  assert.equal(hasPakistanDelivery({ ...quoted, currency_code: "USD" }), false);
  assert.deepEqual(pakistanRegions.map(([code]) => code).sort(), ["BA", "GB", "IS", "JK", "KP", "PB", "SD", "TA"]);
});
test("unpriced, wildcard and draft variants cannot be purchased", () => {
  for (const overrides of [{ price: "" }, { attributes: [{ name: "Size", option: "" }] }]) assert.equal(normalizeProduct(product, [{ ...variants[0], ...overrides }]).variants[0].purchasable, false);
  assert.equal(normalizeProduct(product, [{ ...variants[0], status: "private" }]), null);
});
test("Woo colour attributes and minor-unit amounts are handled correctly", () => {
  assert.ok(isColorAttribute("pa_color")); assert.ok(isColorAttribute("Colour")); assert.ok(!isColorAttribute("Size"));
  assert.ok(money("285000", "PKR", 2).includes("2,850"));
});
test("webhook signatures reject tampering and missing or short secrets", () => {
  const secret = "test-secret-".repeat(4), body = JSON.stringify({ id: 101 });
  const signature = createHmac("sha256", secret).update(body).digest("base64");
  assert.ok(verifyWebhook(body, signature, secret));
  assert.ok(!verifyWebhook(body + " ", signature, secret));
  assert.ok(!verifyWebhook(body, signature, ""));
});
test("cart requests require same origin and bounded integer quantities", () => {
  assert.ok(sameOrigin(new Request("https://store.example.com/api/cart", { headers: { origin: "https://store.example.com" } })));
  assert.ok(!sameOrigin(new Request("https://store.example.com/api/cart", { headers: { origin: "https://evil.example.com" } })));
  assert.ok(!sameOrigin(new Request("https://store.example.com/api/cart")));
  for (const value of [0, -1, 1.2, "2", 100, null]) assert.ok(!validQuantity(value));
  for (const value of [1, 2, 99]) assert.ok(validQuantity(value));
});

test("proxied cart writes use the public HTTPS host instead of the Next.js listener", () => {
  const origin = "https://store.example.com";
  for (const method of ["POST", "PATCH", "DELETE"]) {
    for (const host of ["store.example.com", "STORE.EXAMPLE.COM:443"]) {
      assert.ok(sameOrigin(new Request("http://0.0.0.0:3000/api/cart", { method, headers: { host, origin } })));
    }
  }
  assert.ok(sameOrigin(new Request("https://localhost:3000/api/cart", {
    method: "POST", headers: { host: "store.example.com:8443", origin: "https://store.example.com:8443" },
  })));
});

test("proxy handling rejects foreign, missing and internal origins even with forwarded headers", () => {
  for (const origin of [undefined, "null", "http://0.0.0.0:3000", "http://store.example.com",
    "https://store.example.com:8443", "https://store.example.com.other.test", "https://other.test"]) {
    const headers = new Headers({ host: "store.example.com", "x-forwarded-host": "other.test", "x-forwarded-proto": "https" });
    if (origin) headers.set("origin", origin);
    assert.equal(sameOrigin(new Request("http://0.0.0.0:3000/api/cart", { method: "POST", headers })), false, origin);
  }
});
