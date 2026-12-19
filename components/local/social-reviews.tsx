"use client";

import {
  ExternalLink,
  Play,
  X,
} from "lucide-react";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
} from "react";

import { SiteContainer } from "@/components/local/site-container";
import { SliderControls } from "@/components/local/slider-controls";
import { useSliderRail } from "@/components/local/use-slider-rail";
import type { SocialReview } from "@/lib/social-reviews";

type SocialReviewsProps = {
  reviews: SocialReview[];
};

type ReviewFrameProps = {
  review: SocialReview;
  interactive?: boolean;
  titlePrefix?: string;
};

function TikTokMark({ className = "size-4" }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      className={className}
      fill="currentColor"
    >
      <path d="M15.6 3c.23 1.94 1.31 3.1 3.4 3.23v2.82a8.1 8.1 0 0 1-3.37-.78v5.45a5.7 5.7 0 1 1-4.93-5.65v2.87a2.87 2.87 0 1 0 2.07 2.76V3h2.83Z" />
    </svg>
  );
}

function InstagramMark({ className = "size-4" }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
    >
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.4" cy="6.7" r="1" fill="currentColor" stroke="none" />
    </svg>
  );
}

function PlatformMark({ platform }: Pick<SocialReview, "platform">) {
  return platform === "Instagram" ? (
    <InstagramMark />
  ) : (
    <TikTokMark />
  );
}

function ReviewFrame({
  review,
  interactive = false,
  titlePrefix = "Preview",
}: ReviewFrameProps) {
  const [readyReviewId, setReadyReviewId] = useState<string | null>(null);
  const revealTimerRef = useRef<number | null>(null);
  const isReady = readyReviewId === review.id;

  useEffect(() => {
    return () => {
      if (revealTimerRef.current !== null) {
        window.clearTimeout(revealTimerRef.current);
      }
    };
  }, [review.id]);

  const revealFrame = () => {
    if (revealTimerRef.current !== null) {
      window.clearTimeout(revealTimerRef.current);
    }

    revealTimerRef.current = window.setTimeout(
      () => setReadyReviewId(review.id),
      review.platform === "Instagram" ? 900 : 200,
    );
  };

  return (
    <div className="absolute inset-0 overflow-hidden bg-[#171513]">
      <div
        aria-hidden="true"
        className={`absolute inset-0 flex items-center justify-center bg-[#171513] text-white/55 transition-opacity duration-200 ${
          isReady ? "pointer-events-none opacity-0" : "opacity-100"
        }`}
      >
        <span className="flex size-14 animate-pulse items-center justify-center rounded-full border border-white/10 bg-white/5">
          <PlatformMark platform={review.platform} />
        </span>
      </div>
      <iframe
        src={review.embedUrl}
        title={`${titlePrefix}: ${review.title} by ${review.creator}`}
        loading="lazy"
        onLoad={revealFrame}
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
        allowFullScreen
        referrerPolicy="strict-origin-when-cross-origin"
        tabIndex={interactive && isReady ? 0 : -1}
        aria-hidden={interactive ? undefined : true}
        className={`absolute left-0 top-0 border-0 bg-[#171513] transition-opacity duration-200 ${
          review.platform === "Instagram"
            ? "h-[135%] w-[135%] origin-top-left scale-[0.741]"
            : "size-full"
        } ${
          isReady ? "opacity-100" : "pointer-events-none opacity-0"
        } ${interactive && isReady ? "pointer-events-auto" : "pointer-events-none"}`}
      />
    </div>
  );
}

export function SocialReviews({ reviews }: SocialReviewsProps) {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const isModalOpen = activeIndex !== null;
  const { railRef, scroll, canPrevious, canNext } = useSliderRail(reviews.length);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const lastTriggerRef = useRef<HTMLButtonElement | null>(null);

  const closeModal = useCallback(() => {
    setActiveIndex(null);
    window.requestAnimationFrame(() => lastTriggerRef.current?.focus());
  }, []);

  const moveReview = useCallback((direction: -1 | 1) => {
    setActiveIndex((current) => {
      if (current === null) return current;
      return Math.max(0, Math.min(current + direction, reviews.length - 1));
    });
  }, [reviews.length]);

  useEffect(() => {
    if (!isModalOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeButtonRef.current?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") closeModal();
      if (event.key === "ArrowLeft") moveReview(-1);
      if (event.key === "ArrowRight") moveReview(1);
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [closeModal, isModalOpen, moveReview]);

  if (!reviews.length) return null;

  const activeReview = activeIndex === null ? null : reviews[activeIndex];
  const previousReview = activeIndex === null ? undefined : reviews[activeIndex - 1];
  const nextReview = activeIndex === null ? undefined : reviews[activeIndex + 1];

  const handleModalKeyDown = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    if (event.key !== "Tab") return;
    const focusable = Array.from(
      event.currentTarget.querySelectorAll<HTMLElement>(
        'button:not([disabled]), a[href], iframe[tabindex="0"]',
      ),
    ).filter((element) => element.getClientRects().length > 0);
    if (!focusable.length) return;

    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  };

  return (
    <section
      className="overflow-hidden border-t border-[#e7e0d4] bg-[#fbfaf8] py-(--site-section-space) text-[#26251f]"
      aria-labelledby="social-reviews-title"
    >
      <SiteContainer>
        <header className="text-center">
          <p className="font-paragraph text-(length:--site-text-label) uppercase tracking-[0.12em] text-[#77736b]">
            Real people. Real styling.
          </p>
          <h2
            id="social-reviews-title"
            className="mt-2 font-heading text-(length:--site-title-section) font-medium uppercase leading-tight tracking-[0.1em]"
          >
            Styled by our #ScarfFam
          </h2>
          <span
            aria-hidden="true"
            className="mx-auto mt-2.5 block h-0.5 w-8 bg-brand-gold"
          />
        </header>

        <div className="relative mt-(--site-block-space)">
          <div
            ref={railRef}
            className="flex snap-x snap-mandatory gap-3 overflow-x-auto pb-3 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:gap-4 lg:gap-5"
          >
            {reviews.map((review, index) => (
              <article
                key={review.id}
                className="group relative aspect-[9/16] w-[76vw] max-w-[255px] shrink-0 snap-start overflow-hidden rounded-[3px] bg-[#eeeae4] shadow-[0_8px_25px_rgba(43,37,29,0.08)] sm:w-[42vw] md:w-[29vw] lg:w-[calc((100%-4rem)/5)] lg:max-w-none"
              >
                <ReviewFrame review={review} />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/5" />
                <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-end gap-3 p-4 text-white">
                  <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-white/15 backdrop-blur-sm">
                    <PlatformMark platform={review.platform} />
                  </span>
                  <div className="min-w-0">
                    <p className="truncate font-heading text-sm font-medium">
                      {review.title}
                    </p>
                    <p className="mt-0.5 truncate font-paragraph text-(length:--site-text-label) text-white/80">
                      {review.creator} · {review.platform}
                    </p>
                  </div>
                </div>
                <span className="pointer-events-none absolute left-1/2 top-1/2 flex size-12 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-white/88 text-[#272620] opacity-100 shadow-lg transition-opacity duration-200 motion-reduce:transition-none sm:opacity-0 sm:group-hover:opacity-100 sm:group-focus-within:opacity-100">
                  <Play aria-hidden="true" className="ml-0.5 size-4" fill="currentColor" />
                </span>
                <button
                  type="button"
                  ref={(node) => {
                    if (activeIndex === index && node) lastTriggerRef.current = node;
                  }}
                  aria-label={`Open ${review.title} by ${review.creator}`}
                  onClick={(event) => {
                    lastTriggerRef.current = event.currentTarget;
                    setActiveIndex(index);
                  }}
                  className="absolute inset-0 z-10 focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-white"
                />
              </article>
            ))}
          </div>

          {reviews.length > 1 ? (
            <SliderControls canPrevious={canPrevious} canNext={canNext} previousLabel="Scroll reviews left" nextLabel="Scroll reviews right" onMove={scroll} sideFrom="lg" className="mt-3 lg:absolute lg:inset-x-3 lg:top-1/2 lg:z-20 lg:mt-0 lg:-translate-y-1/2" />
          ) : null}
        </div>

        <p className="mt-5 text-center font-paragraph text-xs text-[#77736b]">
          Videos shared publicly by the HS by Saman community on Instagram and TikTok.
        </p>
      </SiteContainer>

      {activeReview ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="review-modal-title"
          onKeyDown={handleModalKeyDown}
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) closeModal();
          }}
          className="fixed inset-0 z-[100] flex flex-col items-center justify-center gap-3 overflow-hidden bg-[#171513]/95 px-3 py-5 text-white backdrop-blur-sm sm:px-6 md:gap-0"
        >
          <h2 id="review-modal-title" className="sr-only">
            Customer review video slider
          </h2>

          <button
            ref={closeButtonRef}
            type="button"
            aria-label="Close review slider"
            onClick={closeModal}
            className="site-icon-control absolute right-4 top-4 z-30 bg-white/12 text-white hover:bg-white/22 focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-white sm:right-8 sm:top-7"
          >
            <X aria-hidden="true" className="size-6" strokeWidth={1.4} />
          </button>

          {previousReview ? <button
            type="button"
            aria-label={`Show previous review: ${previousReview.title}`}
            onClick={() => moveReview(-1)}
            className="absolute left-[9%] top-1/2 hidden aspect-[9/16] h-[43vh] -translate-y-1/2 overflow-hidden rounded-lg bg-black/30 opacity-55 shadow-2xl transition hover:opacity-80 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white xl:block"
          >
            <ReviewFrame review={previousReview} />
            <span className="absolute inset-0 bg-black/10" />
          </button> : null}

          <div className="relative flex w-[min(87vw,430px,calc((100dvh-10rem)*9/16))] flex-col overflow-hidden rounded-xl bg-black shadow-[0_24px_90px_rgba(0,0,0,0.5)] md:w-[min(87vw,430px,calc((100dvh-7rem)*9/16))]">
            <div className="relative aspect-[9/16] w-full shrink-0 overflow-hidden bg-black">
              <ReviewFrame
                key={activeReview.id}
                review={activeReview}
                interactive
                titlePrefix="Playing"
              />
            </div>
            <div className="flex shrink-0 items-center gap-3 bg-white p-3 text-[#272620]">
              <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-[#efede9]">
                <PlatformMark platform={activeReview.platform} />
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate font-heading text-sm font-medium">
                  {activeReview.title}
                </p>
                <p className="truncate font-paragraph text-xs text-[#77736b]">
                  {activeReview.creator} · {activeReview.platform}
                </p>
              </div>
              <a
                href={activeReview.postUrl}
                target="_blank"
                rel="noreferrer"
                className="flex size-10 shrink-0 items-center justify-center border border-[#d8d5ce] transition hover:bg-brand-gold-ink hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-gold-ink"
                aria-label={`View original post on ${activeReview.platform}`}
              >
                <ExternalLink aria-hidden="true" className="size-4" strokeWidth={1.5} />
              </a>
            </div>
          </div>

          {nextReview ? <button
            type="button"
            aria-label={`Show next review: ${nextReview.title}`}
            onClick={() => moveReview(1)}
            className="absolute right-[9%] top-1/2 hidden aspect-[9/16] h-[43vh] -translate-y-1/2 overflow-hidden rounded-lg bg-black/30 opacity-55 shadow-2xl transition hover:opacity-80 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white xl:block"
          >
            <ReviewFrame review={nextReview} />
            <span className="absolute inset-0 bg-black/10" />
          </button> : null}

          {reviews.length > 1 ? (
            <SliderControls canPrevious={Boolean(previousReview)} canNext={Boolean(nextReview)} previousLabel="Show previous review" nextLabel="Show next review" onMove={moveReview} className="md:absolute md:inset-x-7 md:top-1/2 md:z-30 md:-translate-y-1/2" />
          ) : null}

          <p aria-live="polite" className="sr-only md:not-sr-only md:absolute md:bottom-6 md:left-1/2 md:-translate-x-1/2 md:font-paragraph md:text-xs md:text-white/55">
            {(activeIndex ?? 0) + 1} / {reviews.length}
          </p>
        </div>
      ) : null}
    </section>
  );
}
