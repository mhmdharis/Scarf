import "server-only";
import { approveCatalogProductRemoval, requestCatalogProductRemoval, saveCatalogCategories, saveCatalogProduct } from "@/lib/db/catalog";
import { wooBaseUrl } from "@/lib/commerce/config";
import type { CatalogCategory } from "@/lib/catalog/collections";
import { isStorefrontProduct, normalizeProduct, plainText, type WooProduct, type WooVariation } from "@/lib/commerce/normalize-product";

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
  if (!isStorefrontProduct(id)) return { id, published: false, skipped: true };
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

export async function syncCategories() {
  const fetchedAt = new Date();
  const categories = new Map<number, CatalogCategory>();
  let page = 1;
  let totalPages = 1;
  do {
    const response = await wooRead(`products/categories?per_page=100&page=${page}&hide_empty=false&orderby=id&order=asc`);
    if (!response.ok) throw new Error(`WooCommerce category sync failed (HTTP ${response.status}).`);
    const batch = await response.json() as CatalogCategory[];
    totalPages = Number(response.headers.get("X-WP-TotalPages"));
    if (!Array.isArray(batch) || !Number.isSafeInteger(totalPages) || totalPages < 0 || (!totalPages && batch.length)) {
      throw new Error("WooCommerce category pagination is invalid.");
    }
    for (const entry of batch) {
      if (!Number.isSafeInteger(entry.id) || entry.id < 1 || typeof entry.slug !== "string" ||
          typeof entry.name !== "string" || typeof entry.description !== "string") {
        throw new Error("WooCommerce returned invalid category data.");
      }
      const slug = decodeURIComponent(entry.slug);
      if (!slug || /[/?#\\\s]/.test(slug)) throw new Error("WooCommerce returned an invalid category slug.");
      categories.set(entry.id, { id: entry.id, slug, name: plainText(entry.name), description: plainText(entry.description) });
    }
    page++;
  } while (page <= totalPages);

  try {
    await saveCatalogCategories([...categories.values()], fetchedAt);
  } catch {
    throw new Error("MySQL category snapshot write failed.");
  }
  return { categories: categories.size };
}
