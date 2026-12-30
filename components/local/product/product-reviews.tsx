"use client";

import { useRef, useState, type FormEvent } from "react";
import { CheckCircle, Star } from "lucide-react";
import type { ProductFeedback, VisibleReview } from "@/lib/commerce/reviews";

const scores = [1, 2, 3, 4, 5];

function ReviewForm({ id, name, onSubmitted }: { id: number; name: string; onSubmitted: () => void }) {
  const [rating, setRating] = useState(0);
  const [hover, setHover] = useState(0);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const [thanks, setThanks] = useState("");
  const locked = useRef(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (locked.current) return;
    const form = new FormData(event.currentTarget);
    if (!rating) {
      setError("Choose a star rating first.");
      return;
    }
    locked.current = true;
    setSending(true);
    setError("");
    try {
      const response = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          product: id, rating, author: form.get("author"), email: form.get("email"),
          showFirstName: form.get("showFirstName") === "on",
          comment: form.get("comment"), website: form.get("website"),
        }),
      });
      const data = await response.json();
      if (typeof data.message !== "string" || !data.message) throw new Error();
      if (response.status === 201) {
        setThanks(data.message);
        onSubmitted();
        return;
      }
      setError(data.message);
    } catch {
      setError("We couldn’t confirm your review. Check recent reviews before trying again.");
    }
    locked.current = false;
    setSending(false);
  }

  if (thanks) return <div role="status" className="flex items-start gap-3 rounded-xl bg-brand-gold-soft p-5 text-sm leading-6">
    <CheckCircle aria-hidden="true" className="size-5 shrink-0 text-brand-gold-ink" />
    <p>{thanks}</p>
  </div>;

  const field = "mt-2 block w-full min-w-0 rounded-md border border-[#b9a98c] bg-white px-3 py-3 text-base outline-offset-2 focus:outline-2 focus:outline-brand-gold-ink";
  return <form onSubmit={submit} aria-labelledby="write-review" className="grid min-w-0 gap-5 text-sm">
    <div>
      <h3 id="write-review" className="font-heading text-xl">Write a review</h3>
      <p className="mt-1 leading-6 text-[#625549]">{name}</p>
    </div>
    <fieldset className="min-w-0">
      <legend className="font-medium">Your rating</legend>
      <div onMouseLeave={() => setHover(0)} className="mt-1 flex flex-wrap items-center text-brand-gold-ink">
        {scores.map(score => <label key={score} className="relative flex size-11 cursor-pointer items-center justify-center">
          <input type="radio" name="rating" value={score} checked={rating === score} required
            className="peer sr-only" onChange={() => setRating(score)} disabled={sending}
            aria-label={score + (score === 1 ? " star" : " stars")} />
          <span className="flex size-10 items-center justify-center rounded-md peer-focus-visible:outline-2 peer-focus-visible:outline-brand-gold-ink"
            onMouseEnter={() => setHover(score)}>
            <Star className="size-7" strokeWidth={1.5} aria-hidden="true" fill={score <= (hover || rating) ? "currentColor" : "none"} />
          </span>
        </label>)}
        {rating > 0 && <span className="ml-2 text-xs">{rating} out of 5</span>}
      </div>
    </fieldset>
    <label className="font-medium">Your review
      <textarea name="comment" required rows={4} maxLength={2000} disabled={sending}
        placeholder="What did you like? What would you change?" className={field + " resize-y font-normal"} />
    </label>
    <div className="grid gap-4 sm:grid-cols-2">
      <label className="min-w-0 font-medium">First name
        <input name="author" required maxLength={80} autoComplete="name" disabled={sending} className={field + " font-normal"} />
      </label>
      <label className="min-w-0 font-medium">Email
        <input type="email" name="email" required maxLength={100} autoComplete="email" disabled={sending}
          aria-describedby="review-privacy" className={field + " font-normal"} />
      </label>
    </div>
    <div hidden aria-hidden="true"><input name="website" tabIndex={-1} autoComplete="off" /></div>
    <label className="flex items-start gap-3 leading-5">
      <input type="checkbox" name="showFirstName" disabled={sending} className="mt-0.5 size-4 shrink-0 accent-brand-gold-ink" />
      <span>Show my first name publicly with this review, including in search results (optional).</span>
    </label>
    <p id="review-privacy" className="text-xs leading-5 text-[#625549]">Approved ratings and reviews are public. Your email stays private. Please leave personal details out of your review.</p>
    {error && <p role="alert" className="text-[#8a3527]">{error}</p>}
    <button type="submit" disabled={sending}
      className="min-h-12 rounded-md bg-brand-gold-ink px-7 font-medium text-white hover:bg-[#5f4c23] disabled:opacity-65 sm:justify-self-start">
      {sending ? "Submitting…" : "Submit review"}
    </button>
  </form>;
}

export function ProductReviews({ id, name, feedback }: { id: number; name: string; feedback: ProductFeedback | null }) {
  const [reviews, setReviews] = useState<VisibleReview[] | null>(feedback?.recent ?? null);
  const [state, setState] = useState<"idle" | "loading" | "failed">("idle");
  const requestId = useRef(0);

  async function loadReviews() {
    const current = ++requestId.current;
    setState("loading");
    try {
      const response = await fetch("/api/reviews?product=" + id, { cache: "no-store" });
      if (!response.ok) throw new Error();
      const data = await response.json();
      if (!Array.isArray(data)) throw new Error();
      if (current !== requestId.current) return;
      setReviews(data);
      setState("idle");
    } catch {
      if (current === requestId.current) setState("failed");
    }
  }

  return <section id="reviews" aria-labelledby="reviews-heading" className="mb-12 grid scroll-mt-36 items-start gap-7 border-t border-brand-gold-line pt-8 lg:grid-cols-[2fr_3fr] lg:gap-16">
    <div className="min-w-0">
      <h2 id="reviews-heading" className="font-heading text-2xl font-light md:text-3xl">Customer reviews</h2>
      {feedback && feedback.count > 0 && <p className="mt-2 text-base font-medium">
        {feedback.average} out of 5 · {feedback.count} {feedback.count === 1 ? "rating" : "ratings"}
      </p>}
      <div className="mt-3 space-y-5 text-[0.95rem] leading-7 text-[#625549]" aria-live="polite">
        {state === "failed" && <p>Couldn’t load reviews. Please try again.</p>}
        {reviews === null ? (
          <button type="button" onClick={loadReviews} disabled={state === "loading"} className="min-h-11 text-sm text-brand-gold-ink underline underline-offset-4">
            {state === "loading" ? "Loading reviews…" : state === "failed" ? "Try again" : "Read recent reviews"}
          </button>
        ) : reviews.length === 0 ? <p>No written reviews yet for this product.</p>
          : reviews.map(item => <figure key={item.id}>
            <figcaption className="font-medium">{item.firstName && <>{item.firstName} · </>}{item.rating} out of 5{item.verified && " · Verified purchase"}</figcaption>
            <blockquote className="wrap-anywhere">{item.text}</blockquote>
          </figure>)}
      </div>
    </div>
    <ReviewForm id={id} name={name} onSubmitted={() => {
      requestId.current++;
      setReviews(null);
      setState("idle");
    }} />
  </section>;
}
