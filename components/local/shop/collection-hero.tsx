import Image from "next/image";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { SiteContainer } from "@/components/local/site-container";
import type { Collection } from "@/lib/catalog/collections";

export function CollectionHero({ collection, links, hasGuide }: { collection: Collection; links: { slug: string; label: string }[]; hasGuide: boolean }) {
  const label = links.find((link) => link.slug === collection.slug)?.label ?? collection.title;
  return (
    <section aria-labelledby="collection-title" className="border-b border-brand-gold-line/60 bg-[#f4f0e8]">
      <SiteContainer width="full">
        <nav aria-label="Breadcrumb" className="flex items-center gap-2 pt-3 text-(length:--site-text-label) capitalize text-[#625849]"><Link prefetch={false} href="/" className="inline-flex min-h-8 items-center hover:underline">Home</Link><ChevronRight aria-hidden="true" className="size-3" /><span aria-current="page">{label}</span></nav>
        <div className="grid items-center gap-(--site-block-space) pb-(--site-block-space) pt-2 sm:grid-cols-[1fr_220px] sm:pb-(--site-section-space) lg:grid-cols-[1fr_320px]">
          <div className="min-w-0">
            <p className="text-(length:--site-text-label) uppercase tracking-[0.14em] text-brand-gold-ink">The HS by Saman collection</p>
            <h1 id="collection-title" className="mt-3 max-w-[19ch] text-[clamp(2.1rem,4.5vw,3.6rem)] font-light leading-[1.08] tracking-[-0.035em]">{collection.title}</h1>
            <p className="mt-3 max-w-lg text-(length:--site-text-copy) leading-relaxed text-[#71695d]">{collection.description}</p>
            {hasGuide && <a href="#buying-guide" className="inline-flex min-h-11 items-center text-sm text-brand-gold-ink underline underline-offset-4">Buying guide &amp; FAQs</a>}
          </div>
          <div className="relative hidden aspect-[8/5] overflow-hidden rounded-t-[5rem] rounded-b-lg bg-[#e9e0d5] sm:block"><Image src="/images/footer-scarf-still-life.png" alt="A palette of soft blush, ivory and cocoa scarves" fill sizes="(min-width: 1024px) 320px, 220px" className="object-cover" /></div>
        </div>
        <nav aria-label="Scarf collections" className="flex gap-6 overflow-x-auto [scrollbar-width:thin] sm:gap-8 [&_a]:inline-flex [&_a]:min-h-11 [&_a]:shrink-0 [&_a]:items-center [&_a]:border-b-2 [&_a]:font-heading [&_a]:text-(length:--site-text-control) [&_a]:font-medium [&_a]:uppercase [&_a]:tracking-[0.08em]">
          {links.map(({ slug, label }) => <Link prefetch={false} key={slug} href={`/collections/${encodeURIComponent(slug)}`} aria-current={slug === collection.slug ? "page" : undefined} className={slug === collection.slug ? "border-brand-gold-ink text-brand-gold-ink" : "border-transparent text-[#71695d] hover:border-brand-gold-line hover:text-brand-gold-ink"}>{label}</Link>)}
        </nav>
      </SiteContainer>
    </section>
  );
}
