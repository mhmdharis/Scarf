import Link from "next/link";
import { Plus } from "lucide-react";
import { SiteContainer } from "@/components/local/site-container";
import { collectionGuide, guidePath, type Question } from "@/lib/catalog/buying-guides";

export function Questions({ items }: { items: Question[] }) {
  return (
    <div className="divide-y divide-brand-gold-line border-y border-brand-gold-line">
      {items.map(({ question, answer }) => (
        <details key={question} className="group">
          <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-5 py-4 font-heading text-base focus-visible:outline-2 focus-visible:outline-brand-gold-ink [&::-webkit-details-marker]:hidden">
            {question}
            <Plus aria-hidden="true" className="size-4 shrink-0 text-brand-gold-ink transition-transform group-open:rotate-45 motion-reduce:transition-none" />
          </summary>
          <p className="max-w-prose pb-5 pr-5 text-[0.95rem] leading-7 text-[#625549]">{answer}</p>
        </details>
      ))}
    </div>
  );
}

export function BuyingGuide({ slug, links }: { slug: string; links: { slug: string; label: string }[] }) {
  const guide = collectionGuide(slug);
  if (!guide) return null;
  return (
    <section id="buying-guide" aria-labelledby="guide-title" className="scroll-mt-28 border-t border-brand-gold-line py-(--site-section-space)">
      <SiteContainer className="grid items-start gap-9 lg:grid-cols-2 lg:gap-16">
        <div className="max-w-prose">
          <h2 id="guide-title" className="font-heading text-3xl font-light tracking-tight">{guide.title}</h2>
          {guide.tips.map(tip => (
            <div key={tip.title} className="mt-6">
              <h3 className="font-heading text-lg">{tip.title}</h3>
              <p className="mt-2 leading-7 text-[#625549]">{tip.text}</p>
            </div>
          ))}
          <nav aria-label="Related collections and guides" className="mt-4 flex flex-wrap gap-x-5 text-sm text-brand-gold-ink underline-offset-4 [&_a]:inline-flex [&_a]:min-h-11 [&_a]:items-center [&_a]:underline">
            {links.filter(item => guide.related.includes(item.slug)).map(item =>
              <Link prefetch={false} key={item.slug} href={"/collections/" + item.slug}>{item.label}</Link>)}
            <Link prefetch={false} href={guidePath}>Compare hijab fabrics</Link>
          </nav>
        </div>
        <div>
          <h2 className="mb-5 font-heading text-2xl font-light">Frequently asked questions</h2>
          <Questions items={guide.questions} />
        </div>
      </SiteContainer>
    </section>
  );
}
