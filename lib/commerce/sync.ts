import "server-only";
import { approveCatalogProductRemoval, requestCatalogProductRemoval, saveCatalogProduct } from "@/lib/db/catalog";
import { wooBaseUrl } from "@/lib/commerce/config";
import { normalizeProduct, type WooProduct, type WooVariation } from "@/lib/commerce/normalize-product";

async function wooRead(path: string) {
  const key = process.env.WOOCOMMERCE_CONSUMER_KEY;
  const secret = process.env.WOOCOMMERCE_CONSUMER_SECRET;
  if (!key || !secret) throw new Error("WooCommerce sync credentials are missing.");
  const endpoint = new URL(`${wooBaseUrl()}/wp-json/wc/v3/${path}`);
  const headers = { Authorization: `Basic ${Buffer.from(`${key}:${secret}`).toString("base64")}` };
  let response: Response;
  try {
    response = await fetch(endpoint, { headers, cache: "no-store", redirect: "error", signal: AbortSignal.timeout(15000) });
  } catch {
    throw new Error("WooCommerce request failed.");
  }
  if (response.status === 401 || response.status === 403) {
    throw new Error(`WooCommerce refused catalog access (HTTP ${response.status}). Check that the configured REST API key has read access to the configured store.`);
  }
  return response;
}
export async function syncProduct(id: number) {
  const fetchedAt = new Date();
  const response = await wooRead(`products/${id}`);
  if (response.status === 404) {
    try {
      return await requestCatalogProductRemoval(id, fetchedAt);
    } catch {
      throw new Error("MySQL deletion request write failed.");
    }
  }
  if (!response.ok) throw new Error("WooCommerce product sync failed.");
  const product = await response.json() as WooProduct;
  const variations: WooVariation[] = [];
  if (product.type === "variable") {
    for (let page = 1; page <= 10; page++) {
      const result = await wooRead(`products/${id}/variations?per_page=100&page=${page}`);
      if (!result.ok) throw new Error("WooCommerce variation sync failed.");
      const batch = await result.json() as WooVariation[];
      variations.push(...batch);
      if (batch.length < 100) break;
      if (page === 10) throw new Error("Product exceeds the supported variation batch size.");
    }
  }
  const catalog = normalizeProduct(product, variations);
  try {
    await saveCatalogProduct(id, catalog, fetchedAt);
  } catch {
    throw new Error("MySQL snapshot write failed.");
  }
  return { id, published: catalog !== null };
}

export async function approveProductRemoval(id: number) {
  const removedAt = new Date();
  try {
    return await approveCatalogProductRemoval(id, removedAt);
  } catch {
    throw new Error("MySQL removal approval failed.");
  }
}
export async function syncPage(page: number) {
  const currency = await wooRead("settings/general/woocommerce_currency");
  if (!currency.ok) throw new Error(`WooCommerce currency read failed (HTTP ${currency.status}).`);
  if ((await currency.json()).value !== "PKR") throw new Error("This storefront requires the WooCommerce currency to be PKR.");
  const response = await wooRead(`products?per_page=10&page=${page}&orderby=id&order=asc`);
  if (!response.ok) throw new Error(`WooCommerce catalog sync failed (HTTP ${response.status}).`);
  const products = await response.json() as WooProduct[];
  const results = [];
  for (const product of products) results.push(await syncProduct(product.id));
  return { results, nextPage: page < Number(response.headers.get("X-WP-TotalPages") || 1) ? page + 1 : null };
}
