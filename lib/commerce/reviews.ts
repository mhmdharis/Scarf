export type ReviewSubmission = {
  product: number;
  rating: number;
  author: string;
  email: string;
  comment: string;
};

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
  return { product, rating, author, email, comment };
}

// Send only fields from the public product review form. WordPress controls
// duplicate detection, purchase requirements, moderation and spam checks.
export function reviewForm(review: ReviewSubmission) {
  return new URLSearchParams({
    comment_post_ID: String(review.product),
    comment_parent: "0",
    rating: String(review.rating),
    author: review.author,
    email: review.email,
    comment: review.comment,
  });
}

export function reviewAccepted(status: number, location: string | null, store: string) {
  if (!location || ![302, 303].includes(status)) return false;
  try {
    const target = new URL(location, store);
    return target.origin === new URL(store).origin && /^#(?:comment|review)-[1-9]\d*$/.test(target.hash);
  } catch {
    return false;
  }
}
