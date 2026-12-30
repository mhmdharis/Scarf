import { test } from "node:test";
import assert from "node:assert/strict";
import { breadcrumbs, isStorefrontHost, pageMetadata, productSchema, productSearchCopy, serializeSchema, siteUrl } from "../lib/seo/storefront.ts";
import { productGuide } from "../lib/catalog/product-details.ts";
import { deliveryTime, exchangeWindow, pakistanDelivery } from "../lib/commerce/delivery.ts";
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

test("WooCommerce facts survive sync and support a real comparison without changing prices", () => {
  const item = normalizeProduct({
    id: 109, name: "Turkish Lawn Hijab – Camel", slug: "turkish-lawn-hijab-camel", sku: "HS-TL-CAMEL",
    status: "publish", stock_status: "instock", type: "simple", price: "650", purchasable: true,
    attributes: [{ name: "Color", options: ["Camel"] }], categories: [{ slug: "turkish-lawn" }],
    description: "<p>Style with ivory.</p><p>Compare with Clay Brown.</p>",
    short_description: "<p>Fringed Turkish Lawn, 72 &#215; 34 inches.</p>",
    meta_data: [{key: "_hs_color_group", value: "hs-turkish-lawn"}, {key: "_hs_compare_sku", value: "HS-TL-CLAY"},
      {key: "_hs_size", value: "72 × 34 inches"}], images: [],
  }, []);
  const other = { ...item, id: "woo-151", sku: "HS-TL-CLAY" };
  const guide = productGuide(item, [item, other]);
  assert.deepEqual(guide.paragraphs, ["Style with ivory."]);
  assert.equal(guide.comparison, "Compare with Clay Brown.");
  assert.equal(guide.alternative, other);
  for (const changed of [{ colorGroup: "different" }, { stockStatus: "sold-out" }, { sku: "unrelated" }]) {
    const fallback = productGuide(item, [item, { ...other, ...changed }]);
    assert.equal(fallback.alternative, undefined);
    assert.equal(fallback.paragraphs.length, 2);
  }
  const option = item.variants[0];
  const delivery = pakistanDelivery;
  const meta = productSearchCopy(item, option, delivery);
  assert.equal(meta.title, "Camel Turkish Lawn Hijab in Pakistan");
  assert.match(meta.description, /Rs\. 650/);
  assert.match(meta.description, /72 × 34 inches/);
  const data = productSchema(item, option, item.description, "Turkish lawn hijabs", delivery);
  assert.equal(data.sku, "HS-TL-CAMEL");
  assert.equal(data.material, "Turkish Lawn");
  assert.equal(data.size, "72 × 34 inches");
  assert.equal(data.offers.shippingDetails.shippingRate.value, 250);
  assert.equal(data.offers.shippingDetails.shippingDestination.addressCountry, "PK");
  assert.equal(data.offers.shippingDetails.deliveryTime.description, deliveryTime);
  assert.equal(data.offers.price, 650);
});

test("Pakistan offers match the public shipping and exchange terms", () => {
  const item = make("hijab-pins");
  const schema = (changes) => productSchema({ ...item, ...changes }, item.variants[0], "Pins", "Accessories", pakistanDelivery);
  const { offers, isVariantOf } = schema({});
  assert.equal(isVariantOf, undefined);
  const { handlingTime, transitTime } = offers.shippingDetails.deliveryTime;
  assert.deepEqual(handlingTime, { "@type": "QuantitativeValue", minValue: 1, maxValue: 2, unitCode: "DAY" });
  assert.deepEqual(transitTime, { "@type": "QuantitativeValue", minValue: 2, maxValue: 5, unitCode: "DAY" });
  assert.match(deliveryTime, /3–7 working days.*1–2 working days.*2–5 working days/);
  const policy = offers.hasMerchantReturnPolicy;
  assert.equal(policy["@type"], "MerchantReturnPolicy");
  assert.equal(policy.applicableCountry, "PK");
  assert.equal(policy.returnPolicyCategory, "https://schema.org/MerchantReturnFiniteReturnWindow");
  assert.equal(policy.merchantReturnDays, 7);
  assert.match(exchangeWindow, /7 days of delivery/);
  assert.equal(policy.merchantReturnLink, "https://hsbysaman.com/pages/returns");
  assert.equal(policy.refundType, "https://schema.org/ExchangeRefund");
  assert.equal(policy.returnMethod, "https://schema.org/ReturnByMail");
  assert.equal(policy.returnFees, "https://schema.org/ReturnFeesCustomerResponsibility");
  assert.equal(policy.itemDefectReturnFees, "https://schema.org/FreeReturn");
  assert.equal(schema({ currency: "USD" }).offers.hasMerchantReturnPolicy, undefined);
  assert.equal(schema({ currency: "USD" }).offers.shippingDetails, undefined);
  assert.equal(schema({ commerce: { synced: false } }).offers, undefined);
});

test("colour siblings share the group description without inheriting each other's shade", () => {
  const scarf = make("chiffon");
  const group = shade => productSchema({ ...scarf, name: "Chiffon Hijab – " + shade, size: "72 × 34 inches",
    colorGroup: "hs-chiffon" }, scarf.variants[0], shade, "Chiffon").isVariantOf;
  assert.deepEqual(group("Blue"), group("Pink"));
  assert.match(group("Blue").description, /Chiffon Hijab.*72 × 34 inches/);
});

test("products without measurements or reviews do not acquire invented product claims", () => {
  const item = { ...make("gift-sets"), name: "Black Elegance Hijab Set – 3 Pieces", description: "A gift set.", shortDescription: "" };
  const option = item.variants[0];
  assert.equal(productGuide(item, [item]), null);
  assert.equal(productSearchCopy(item, option, { fee: 250, estimate: "" }).title, item.name);
  const data = productSchema(item, option, item.description, "Gift sets");
  for (const key of ["size", "material", "aggregateRating", "review"]) assert.equal(data[key], undefined);
});

test("only public, attributed reviews can become Review markup with the same overall rating as the page", () => {
  const item = make("chiffon");
  const render = feedback => JSON.parse(serializeSchema(productSchema(item, item.variants[0], "Details", "Hijabs", pakistanDelivery, feedback)));
  const unnamed = { id: 1, text: "Public text", rating: 4, verified: true };
  const empty = render({ count: 0, average: 0, recent: [] });
  assert.ok(!("aggregateRating" in empty) && !("review" in empty));
  const hidden = render({ count: 1, average: 4, recent: [unnamed] });
  assert.equal(hidden.aggregateRating.ratingCount, 1);
  assert.equal(hidden.review, undefined);
  const named = { ...unnamed, id: 2, firstName: "Sana", rating: 5, text: "Approved text" };
  const result = render({ count: 2, average: 4.5, recent: [named, unnamed] });
  assert.equal(result.aggregateRating.ratingValue, 4.5);
  assert.equal(result.aggregateRating.ratingCount, 2);
  assert.equal(result.review.length, 1);
  assert.equal(result.review[0].reviewRating.ratingValue, 5);
  assert.equal(result.review[0].author.name, "Sana");
  assert.equal(result.review[0].reviewBody, named.text);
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
