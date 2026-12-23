import { revalidateTag } from "next/cache";
import { sameOrigin } from "@/lib/commerce/security";
import { parseReview, reviewAccepted, reviewForm } from "@/lib/commerce/reviews";
import { getCatalogProducts } from "@/lib/catalog/get-collection-catalog";
import { wooBaseUrl } from "@/lib/commerce/config";
import { plainText } from "@/lib/commerce/normalize-product";

type Review = { id: number; product_id: number; review: string; rating: number; verified: boolean };

const reviewTag = (id: number) => "product-reviews-" + id;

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
      next: { revalidate: 300, tags: [reviewTag(id)] }, redirect: "error", signal: AbortSignal.timeout(9000),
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

const reply = (message: string, status: number) =>
  Response.json({ message }, { status, headers: { "Cache-Control": "private, no-store" } });

const invalid = "Check your name, email, rating and review. Use plain text only.";
const uncertain = "We couldn’t confirm your review. Please check recent reviews before trying again.";

export async function POST(request: Request) {
  if (!sameOrigin(request)) return reply("Invalid request origin.", 403);
  if (request.headers.get("content-type")?.split(";")[0].trim().toLowerCase() !== "application/json") {
    return reply("Expected a JSON review.", 415);
  }
  const reader = request.body?.getReader();
  if (!reader) return reply(invalid, 400);
  let input: unknown;
  try {
    const decoder = new TextDecoder();
    let text = "";
    let bytes = 0;
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      bytes += value.byteLength;
      if (bytes > 16384) {
        await reader.cancel();
        return reply("Please shorten your review.", 413);
      }
      text += decoder.decode(value, { stream: true });
    }
    input = JSON.parse(text + decoder.decode());
  } catch {
    return reply(invalid, 400);
  }
  const review = parseReview(input);
  if (!review) return reply(invalid, 422);

  try {
    const products = await getCatalogProducts();
    if (!products.some(item => item.source.externalId === review.product)) return reply("Unknown product.", 404);

    const store = wooBaseUrl();
    // Do not follow the WordPress redirect or expose its private moderation URL.
    const response = await fetch(store + "/wp-comments-post.php", {
      method: "POST", body: reviewForm(review), cache: "no-store",
      redirect: "manual", signal: AbortSignal.timeout(15000),
    });
    if (response.status === 409) return reply("This review has already been submitted.", 409);
    if (response.status === 429) return reply("Please wait a minute before sending another review.", 429);
    if (response.status === 403) return reply("Reviews are unavailable for this product right now.", 403);
    if (response.status === 400) return reply(invalid, 422);
    if (!reviewAccepted(response.status, response.headers.get("location"), store)) return reply(uncertain, 502);

    revalidateTag(reviewTag(review.product), { expire: 0 });
    return reply("Thank you for your review. It may take a little time to appear.", 201);
  } catch {
    return reply(uncertain, 502);
  }
}
