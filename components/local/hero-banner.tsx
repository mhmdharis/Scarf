import { getImageProps } from "next/image";
import { ArrowUpRight } from "lucide-react";
import Link from "next/link";

import { SiteContainer } from "@/components/local/site-container";

const heroAlt =
  "Woman wearing an ivory and soft pistachio printed scarf in a sunlit stone courtyard";
const actionClass = "inline-flex min-h-11 items-center justify-center gap-1.5 rounded-md border px-2.5 text-center font-heading text-(length:--site-text-control) font-medium leading-tight whitespace-nowrap transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-gold-ink motion-reduce:transition-none sm:px-3 lg:min-h-10 lg:px-3.5";

export function HeroBanner({ featured }: { featured?: { id: string; label: string } }) {
  const common = { alt: heroAlt, sizes: "100vw", loading: "eager" as const, fetchPriority: "high" as const };
  const { props: desktop } = getImageProps({
    ...common, src: "/images/scarf-hero-desktop.png", width: 1810, height: 869,
  });
  const { props: mobile } = getImageProps({
    ...common, src: "/images/scarf-hero-mobile.png", width: 864, height: 1821,
  });
  return (
    <section
      className="relative isolate h-[calc(100svh-var(--site-header-height))] min-h-[29rem] max-h-[42rem] overflow-hidden bg-[#d8d4c7] sm:min-h-[34rem] sm:max-h-[56rem]"
      aria-labelledby="hero-title"
    >
      <picture className="absolute inset-0 block size-full">
        <source media="(min-width: 640px)" srcSet={desktop.srcSet ?? desktop.src} sizes={desktop.sizes} width={1810} height={869} />
        {/* The phone crop is the fallback so the browser only requests one artwork. */}
        <img
          {...mobile}
          alt={heroAlt}
          className="size-full object-cover object-[52%_center] sm:object-center"
        />
      </picture>

      <div className="absolute inset-0 bg-[linear-gradient(to_top,rgba(249,247,242,0.99)_0%,rgba(249,247,242,0.94)_32%,rgba(249,247,242,0.76)_52%,rgba(249,247,242,0.08)_78%)] sm:bg-[linear-gradient(90deg,rgba(246,243,237,0.92)_0%,rgba(246,243,237,0.72)_28%,rgba(246,243,237,0.12)_56%,transparent_72%)]" />

      <SiteContainer width="full" className="relative flex h-full items-end py-(--site-section-space) sm:items-center">
        <div className="w-full max-w-[25rem] text-left text-[#24231f] sm:max-w-[min(54%,42rem)]">
          <p className="font-heading text-(length:--site-text-label) font-medium uppercase tracking-[0.12em] text-brand-gold-ink">
            HS by Saman · Pakistan
          </p>
          <h1
            id="hero-title"
            className="mt-3 text-[clamp(1.875rem,8vw,3.125rem)] font-light leading-[1.02] tracking-[-0.04em] sm:mt-4 sm:text-[clamp(2.25rem,5.3vw,4.75rem)]"
          >
            <span className="block">Hijabs & scarves</span>
            <span className="block">for every day</span>
          </h1>
          <p className="mt-3 max-w-[44ch] font-paragraph text-(length:--site-text-copy) leading-relaxed text-[#55534d]">
            Find your shade in chiffon, Turkish lawn and crinkle silk.
          </p>
          <div className="mt-4 flex flex-wrap items-center gap-2 sm:mt-5">
            <Link prefetch={false}
              href="/collections/all"
              className={`${actionClass} border-brand-gold-ink bg-brand-gold-ink text-white hover:border-[#604c22] hover:bg-[#604c22]`}
            >
              Shop all products
              <ArrowUpRight
                aria-hidden="true"
                className="size-3.5 shrink-0"
                strokeWidth={1.5}
              />
            </Link>
            <Link prefetch={false}
              href={featured ? "/collections/" + featured.id : "/style-finder"}
              className={`${actionClass} border-brand-gold-ink/55 bg-white/60 text-[#292822] hover:border-brand-gold-ink hover:bg-white`}
            >
              {featured ? "Explore " + featured.label : "Find your style"}
            </Link>
          </div>
        </div>
      </SiteContainer>
    </section>
  );
}
