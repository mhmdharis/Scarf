import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { getCatalogProducts } from "@/lib/catalog/get-collection-catalog";
import { breadcrumbs, pageMetadata, siteUrl } from "@/lib/seo/storefront";

import { SiteContainer } from "@/components/local/site-container";
import { SiteFooter } from "@/components/local/site-footer";
import { SiteHeader } from "@/components/local/site-header";
import { StructuredData } from "@/components/local/structured-data";
import { StyleFinder } from "@/components/local/style-finder";
import { styleMatches, readStyleAnswers, styleResultPath } from "@/lib/style-finder";

const finder = { name: "Hijab Style Finder", path: "/style-finder" };
const intro = "Answer three questions for a hijab suggestion, a colour palette and a tip for styling your look.";

export async function generateMetadata({ searchParams }: PageProps<"/style-finder">) {
  return pageMetadata({
    path: finder.path, title: finder.name, description: intro,
    noindex: !!readStyleAnswers(await searchParams),
  });
}

export default async function StyleFinderPage({ searchParams }: PageProps<"/style-finder">) {
  const answers = readStyleAnswers(await searchParams);

  return (
    <div className="min-h-screen bg-[#f8f4ee] text-[#332820]">
      <StructuredData data={breadcrumbs(finder)} />
      <StructuredData data={{
        "@context": "https://schema.org", "@type": "WebPage",
        name: finder.name, url: siteUrl(finder.path), description: intro,
      }} />
      <SiteHeader />
      <main className="pb-9 sm:pb-12 lg:pb-16">
        <SiteContainer className="max-w-6xl">
          <nav aria-label="Breadcrumb" className="flex items-center gap-2 py-3 text-sm text-[#695f53] sm:py-4">
            <Link href="/" className="inline-flex min-h-8 items-center hover:underline">Home</Link>
            <ChevronRight aria-hidden="true" className="size-3" />
            <span aria-current="page">{finder.name}</span>
          </nav>
          <header className="mx-auto mb-6 max-w-xl text-center sm:mb-9">
            <h1 className="font-heading text-[clamp(2.35rem,6vw,4rem)] font-light leading-none tracking-tight">{finder.name}</h1>
            <p className="mx-auto mt-3 max-w-[43ch] leading-relaxed text-[#6a5b50] sm:text-lg">{intro}</p>
          </header>
          <StyleFinder key={answers ? styleResultPath(answers) : "quiz"} matches={styleMatches(await getCatalogProducts())} initialAnswers={answers} />
        </SiteContainer>
      </main>
      <SiteFooter />
    </div>
  );
}
