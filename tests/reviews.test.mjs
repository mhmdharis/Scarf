import test from "node:test";
import assert from "node:assert/strict";
import { parseReview, reviewAccepted, reviewForm, submittedReviewId, summarizeReviews } from "../lib/commerce/reviews.ts";

const valid = { product: 212, rating: 4, author: "Test user", email: "test@example.test", comment: "A & B + C" };
const store = "https://shop.example.test";

test("a review requires a valid product, star rating, name, email and plain text", () => {
  for (const rating of [1, 2, 3, 4, 5]) assert.equal(parseReview({ ...valid, rating }).rating, rating);
  for (const patch of [
    { rating: 0 }, { rating: 6 }, { rating: "4" }, { rating: 2.5 }, { rating: null },
    { product: -2 }, { product: "212" }, { product: null }, { website: "filled" },
    { comment: "   " }, { comment: "<p>Markup</p>" }, { comment: "a".repeat(2001) },
    { author: " " }, { author: "a".repeat(81) }, { email: "a@b" }, { email: "a@b.com\nother" },
  ]) assert.equal(parseReview({ ...valid, ...patch }), null);
  assert.equal(parseReview(null), null);
});

test("only guest review fields are forwarded and the catalog product controls the post ID", () => {
  const review = parseReview({ ...valid, author: "  Test user  ", comment_post_ID: 33, comment_parent: 2,
    redirect_to: "https://elsewhere.example", status: "approved", verified: true });
  assert.deepEqual(review, valid);
  const form = new URLSearchParams(reviewForm(review).toString());
  assert.deepEqual(Object.fromEntries(form), {
    comment_post_ID: "212", comment_parent: "0", rating: "4", author: "Customer",
    email: "test@example.test", comment: "A & B + C",
  });
});

test("only an explicit opt-in uses a first name and only same-store comment IDs can link consent", () => {
  const publicReview = parseReview({ ...valid, showFirstName: true });
  assert.equal(publicReview.publicFirstName, "Test");
  assert.equal(reviewForm(publicReview).get("author"), "Test");
  for (const flag of [false, null, "true", 1]) {
    const hidden = parseReview({ ...valid, showFirstName: flag, publicFirstName: "Ignored" });
    assert.equal(hidden.publicFirstName, undefined);
    assert.equal(reviewForm(hidden).get("author"), "Customer");
  }
  assert.equal(parseReview({ ...valid, showFirstName: true, author: valid.email }), null);
  assert.equal(submittedReviewId(302, "/product/example/?unapproved=22#comment-22", store), 22);
  assert.equal(submittedReviewId(302, "https://other.example/#comment-22", store), null);
  assert.equal(submittedReviewId(302, "/#comment-99999999999999999999", store), null);
});

test("ratings include all valid public product ratings, never a duplicate, unrelated product or private details", () => {
  const rows = [5, 4, 5, 2].map((rating, i) => ({
    id: i + 1, product_id: 212, rating, review: "Text", verified: false,
    reviewer: "Private Name", email: valid.email,
  }));
  const summary = summarizeReviews(212, [...rows, rows[0], { ...rows[0], id: 9, product_id: 123 },
    { ...rows[0], id: 10, rating: 7 }], text => text);
  assert.equal(summary.count, 4);
  assert.equal(summary.average, 4);
  assert.equal(summary.recent.length, 3);
  assert.doesNotMatch(JSON.stringify(summary), /Private|email|reviewer|firstName|@/);
  assert.equal(summarizeReviews(111, rows, text => text).count, 0);
});

test("only a comment confirmation from the configured store counts as success", () => {
  assert.equal(reviewAccepted(302, store + "/product/example/#comment-21", store), true);
  assert.equal(reviewAccepted(302, "/product/example/?unapproved=22&moderation-hash=test#comment-22", store), true);
  for (const target of [null, "/wp-login.php", "/product/example/", "#reviews", "//other.example/#comment-21"]) {
    assert.equal(reviewAccepted(302, target, store), false);
  }
  assert.equal(reviewAccepted(200, "/product/example/#comment-21", store), false);
  assert.equal(reviewAccepted(409, "/product/example/#comment-21", store), false);
});
