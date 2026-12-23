"use client";

import { useState } from "react";

type Review = { id: number; text: string; rating: number; verified: boolean };

export function ProductReviews({ id, href, name }: { id: number; href: string; name: string }) {
  const [reviews, setReviews] = useState<Review[] | null>(null);
  const [state, setState] = useState<"idle" | "loading" | "failed">("idle");

  async function loadReviews() {
    setState("loading");
    try {
      const response = await fetch("/api/reviews?product=" + id);
      if (!response.ok) throw new Error();
      const data = await response.json();
      if (!Array.isArray(data)) throw new Error();
      setReviews(data);
      setState("idle");
    } catch {
      setState("failed");
    }
  }

  return <section aria-labelledby="reviews-heading" className="mb-12 grid items-start gap-5 border-t border-brand-gold-line pt-8 lg:grid-cols-[2fr_3fr] lg:gap-16">
    <div>
      <h2 id="reviews-heading" className="font-heading text-2xl font-light md:text-3xl">Customer reviews</h2>
      <a href={href} target="_blank" rel="noopener noreferrer" className="mt-2 inline-flex min-h-11 items-center text-sm text-brand-gold-ink underline underline-offset-4">
        Write a review on WooCommerce (new tab)
      </a>
    </div>
    <div className="space-y-5 text-[0.95rem] leading-7 text-[#625549]" aria-live="polite">
      {state === "failed" && <p>Couldn’t load reviews. You can also read them on WooCommerce.</p>}
      {reviews === null ? (
        <button type="button" onClick={loadReviews} disabled={state === "loading"} className="min-h-11 rounded-md border border-brand-gold-line px-5 text-brand-gold-ink">
          {state === "loading" ? "Loading reviews…" : state === "failed" ? "Try again" : "Read recent reviews"}
        </button>
      ) : reviews.length === 0 ? <p>No reviews yet for {name}. Have you tried it? Tell us what you liked and what you would change.</p>
        : reviews.map(item => <figure key={item.id}>
          <figcaption className="font-medium">{item.rating} out of 5{item.verified && " · Verified purchase"}</figcaption>
          <blockquote className="wrap-anywhere">{item.text}</blockquote>
        </figure>)}
    </div>
  </section>;
}
