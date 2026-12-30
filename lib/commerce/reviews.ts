export type ReviewSubmission = {
  product: number;
  rating: number;
  author: string;
  email: string;
  comment: string;
  publicFirstName?: string;
};

export function firstName(value: string) {
  const first = value.trim().split(/\s+/)[0];
  return first.length <= 50 && /^\p{L}[\p{L}\p{M}'’-]*$/u.test(first) ? first : undefined;
}

export function parseReview(input: unknown): ReviewSubmission | null {
  if (!input || typeof input !== "object" || Array.isArray(input)) return null;
  const data = input as Record<string, unknown>;
  const field = (name: string) => typeof data[name] === "string" ? data[name].trim() : "";
  const author = field("author");
  const email = field("email");
  const comment = field("comment");
  const { product, rating } = data;
  if (data.website || typeof product !== "number" || !Number.isSafeInteger(product) || product <= 0 ||
      typeof rating !== "number" || !Number.isInteger(rating) || rating < 1 || rating > 5 ||
      !author || author.length > 80 || /[<>\r\n]/.test(author) ||
      email.length > 100 || !/^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(email) ||
      !comment || comment.length > 2000 || /<[^>]+>/.test(comment) || /\0/.test(comment + author + email)) {
    return null;
  }
  const publicFirstName = data.showFirstName === true ? firstName(author) : undefined;
  if (data.showFirstName === true && !publicFirstName) return null;
  return { product, rating, author, email, comment, ...(publicFirstName && { publicFirstName }) };
}

// Send only fields from the public product review form. WordPress controls
// duplicate detection, purchase requirements, moderation and spam checks.
export function reviewForm(review: ReviewSubmission) {
  return new URLSearchParams({
    comment_post_ID: String(review.product),
    comment_parent: "0",
    rating: String(review.rating),
    // WordPress exposes the comment author through its public Store API.
    author: review.publicFirstName || "Customer",
    email: review.email,
    comment: review.comment,
  });
}

export function submittedReviewId(status: number, location: string | null, store: string) {
  if (!location || ![302, 303].includes(status)) return null;
  try {
    const target = new URL(location, store);
    const id = Number(/^#(?:comment|review)-([1-9]\d*)$/.exec(target.hash)?.[1]);
    return target.origin === new URL(store).origin && Number.isSafeInteger(id) ? id : null;
  } catch {
    return null;
  }
}

export function reviewAccepted(status: number, location: string | null, store: string) {
  return submittedReviewId(status, location, store) !== null;
}

export type VisibleReview = { id: number; rating: number; text: string; verified: boolean; firstName?: string };
export type ProductFeedback = { recent: VisibleReview[]; count: number; average: number };
export type StoreReview = { id: number; product_id: number; rating: number; review: string; verified: boolean };

// Input is the public, moderated WooCommerce feed. Never average a three-review preview.
export function summarizeReviews(productId: number, rows: StoreReview[], toText: (html: string) => string) {
  const ratings = new Map<number, VisibleReview>();
  for (const item of rows) {
    if (item?.product_id !== productId || !Number.isSafeInteger(item.id) || item.id <= 0 ||
        !Number.isInteger(item.rating) || item.rating < 1 || item.rating > 5 || ratings.has(item.id)) continue;
    const text = typeof item.review === "string" ? toText(item.review) : "";
    ratings.set(item.id, { id: item.id, verified: item.verified === true, rating: item.rating, text });
  }
  const all = [...ratings.values()];
  const average = all.length ? Math.round(all.reduce((sum, r) => sum + r.rating, 0) * 100 / all.length) / 100 : 0;
  return { recent: all.filter(r => r.text).slice(0, 3), count: all.length, average };
}
