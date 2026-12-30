import "server-only";
import { reviewAttributions } from "@/lib/db/catalog";
import { wooBaseUrl } from "./config";
import { plainText } from "./normalize-product";
import { firstName, summarizeReviews, type ProductFeedback, type StoreReview } from "./reviews";

export const publicReviewTag = "approved-product-reviews";

async function page(signal: AbortSignal, productId?: number, index = 1) {
  const url = new URL("/wp-json/wc/store/v1/products/reviews", wooBaseUrl());
  url.searchParams.set("per_page", "100");
  url.searchParams.set("_fields", "id,product_id,review,rating,verified");
  if (productId) url.searchParams.set("product_id", String(productId));
  if (index > 1) url.searchParams.set("page", String(index));
  const response = await fetch(url, {
    next: { revalidate: 300, tags: [publicReviewTag] }, redirect: "error", signal,
  });
  if (!response.ok) throw Error("Public reviews unavailable");
  const rows: StoreReview[] = await response.json();
  const total = Number(response.headers.get("x-wp-totalpages") ?? (rows.length < 100 ? 1 : NaN));
  if (!Array.isArray(rows) || !Number.isSafeInteger(total) || total < 0) throw Error("Incomplete review feed");
  return { rows, total };
}

export async function productFeedback(productId: number): Promise<ProductFeedback | null> {
  if (!process.env.WOOCOMMERCE_URL || !Number.isSafeInteger(productId) || productId < 1) return null;
  try {
    // Share one cached feed across the catalogue while it fits on a single page.
    const signal = AbortSignal.timeout(2500);
    let feed = await page(signal);
    if (feed.total > 1) feed = await page(signal, productId);
    const rows = [...feed.rows];
    for (let i = 2; i <= feed.total; i++) {
      const more = await page(signal, productId, i);
      if (more.total !== feed.total || !more.rows.length) return null;
      rows.push(...more.rows);
    }
    const summary = summarizeReviews(productId, rows, plainText);
    // Only match names to currently approved reviews on this exact product.
    const names = await reviewAttributions(productId, summary.recent.map(item => item.id))
      .catch(() => new Map<number, string>());
    for (const item of summary.recent) {
      const name = names.get(item.id);
      if (name && firstName(name) === name) item.firstName = name;
    }
    return summary;
  } catch {
    // Product information and checkout must still work during a WooCommerce outage.
    return null;
  }
}
