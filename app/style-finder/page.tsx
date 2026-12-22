import { getCatalogProducts } from "@/lib/catalog/get-collection-catalog";
import { pageMetadata } from "@/lib/seo/storefront";

import { SiteContainer } from "@/components/local/site-container";
import { SiteFooter } from "@/components/local/site-footer";
import { SiteHeader } from "@/components/local/site-header";
import { StyleFinder } from "@/components/local/style-finder";
import { styleMatches, readStyleAnswers, styleResultPath } from "@/lib/style-finder";

const intro = "Answer three questions for a hijab suggestion, a colour palette and a tip for styling your look.";

export async function generateMetadata({ searchParams }: PageProps<"/style-finder">) {
  return pageMetadata({
    path: "/style-finder", title: "Hijab Style Finder", description: intro,
    noindex: !!readStyleAnswers(await searchParams),
  });
}

export default async function StyleFinderPage({ searchParams }: PageProps<"/style-finder">) {
  const answers = readStyleAnswers(await searchParams);

  return (
    <div className="min-h-screen bg-[#f8f4ee] text-[#332820]">
      <SiteHeader />
      <main className="py-9 sm:py-12 lg:pb-16">
        <SiteContainer className="max-w-6xl">
          <header className="mx-auto mb-6 max-w-xl text-center sm:mb-9">
            <h1 className="font-heading text-[clamp(2.35rem,6vw,4rem)] font-light leading-none tracking-tight">Hijab Style Finder</h1>
            <p className="mx-auto mt-3 max-w-[43ch] leading-relaxed text-[#6a5b50] sm:text-lg">{intro}</p>
          </header>
          <StyleFinder key={answers ? styleResultPath(answers) : "quiz"} matches={styleMatches(await getCatalogProducts())} initialAnswers={answers} />
        </SiteContainer>
      </main>
      <SiteFooter />
    </div>
  );
}
