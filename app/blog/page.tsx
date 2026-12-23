import Link from "next/link";
import Image from "next/image";
import { StructuredData } from "@/components/local/structured-data";
import { getCatalogProducts } from "@/lib/catalog/get-collection-catalog";
import { articles, articlePath, journal } from "@/lib/journal";
import { breadcrumbs, pageMetadata } from "@/lib/seo/storefront";

export const metadata = pageMetadata(journal);

export default async function JournalPage() {
  const catalog = await getCatalogProducts();
  return <>
    <StructuredData data={breadcrumbs({ name: journal.title, path: journal.path })} />
    <header className="mx-auto mb-12 max-w-2xl text-center">
      <h1 className="font-heading text-4xl font-light tracking-tight sm:text-6xl">{journal.title}</h1>
      <p className="mt-4 leading-7 text-[#686057]">{journal.description}</p>
    </header>
    <div className="grid gap-x-10 gap-y-7 md:grid-cols-2">
      {articles.map(article => {
        const photo = catalog.find(p => p.slug === article.products[0])?.images[0];
        return <Link prefetch={false} href={articlePath(article)} key={article.slug}
          className="group flex items-start gap-5 border-t border-brand-gold-line pt-6 sm:gap-7">
          {photo && <div className="relative aspect-4/5 w-[30%] shrink-0 overflow-hidden rounded-lg">
            <Image src={photo.src} alt={photo.alt} fill sizes="(min-width: 768px) 14vw, 28vw" className="object-cover" />
          </div>}
          <div>
            <h2 className="font-heading text-xl font-medium leading-tight group-hover:underline sm:text-2xl">{article.title}</h2>
            <p className="mt-3 text-sm leading-6 text-[#686057]">{article.description}</p>
          </div>
        </Link>;
      })}
    </div>
  </>;
}
