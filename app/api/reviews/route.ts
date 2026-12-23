import { getCatalogProducts } from "@/lib/catalog/get-collection-catalog";
import { wooBaseUrl } from "@/lib/commerce/config";
import { plainText } from "@/lib/commerce/normalize-product";

type Review = { id: number; product_id: number; review: string; rating: number; verified: boolean };

export async function GET(request: Request) {
  const id = Number(new URL(request.url).searchParams.get("product"));
  if (!Number.isSafeInteger(id) || id <= 0 ||
      !(await getCatalogProducts()).some(p => p.source.externalId === id)) {
    return Response.json({ error: "Unknown product" }, { status: 404 });
  }
  try {
    const url = new URL("/wp-json/wc/store/v1/products/reviews", wooBaseUrl());
    url.searchParams.set("product_id", String(id));
    url.searchParams.set("per_page", "3");
    url.searchParams.set("_fields", "id,product_id,review,rating,verified");
    const response = await fetch(url, {
      next: { revalidate: 1800 }, redirect: "error", signal: AbortSignal.timeout(9000),
    });
    if (!response.ok) throw new Error();
    const data: Review[] = await response.json();
    // Do not forward WooCommerce reviewer names, profiles or markup.
    const reviews = data.filter(item => item?.product_id === id && typeof item.review === "string" &&
      Number.isInteger(item.rating) && item.rating >= 1 && item.rating <= 5);
    return Response.json(reviews.map(item => ({
      id: item.id, rating: item.rating, verified: item.verified === true, text: plainText(item.review),
    })));
  } catch {
    return Response.json({ error: "Reviews unavailable" }, { status: 502 });
  }
}
