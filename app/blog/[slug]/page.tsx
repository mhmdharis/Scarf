import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { StructuredData } from "@/components/local/structured-data";
import { getCatalogProducts } from "@/lib/catalog/get-collection-catalog";
import { articles, articlePath, journal } from "@/lib/journal";
import { brand, breadcrumbs, pageMetadata, productPath, publicImage, siteUrl } from "@/lib/seo/storefront";
import { guidePath } from "@/lib/catalog/buying-guides";

async function readArticle({ params }: PageProps<"/blog/[slug]">) {
  const { slug } = await params;
  const article = articles.find(item => item.slug === slug);
  if (!article) notFound();
  const catalog = await getCatalogProducts();
  const picks = article.products.flatMap(key =>
    catalog.filter(p => p.slug === key && p.stockStatus === "in-stock" && p.commerce?.purchasable !== false));
  return { article, picks, cover: picks[0]?.images[0], path: articlePath(article) };
}

export async function generateMetadata(props: PageProps<"/blog/[slug]">) {
  const { article, cover, path } = await readArticle(props);
  return pageMetadata({ ...article, path, image: cover, article: true });
}

export default async function ArticlePage(props: PageProps<"/blog/[slug]">) {
  const { article, picks, cover, path } = await readArticle(props);
  return <>
    <StructuredData data={breadcrumbs({ name: journal.title, path: journal.path }, { name: article.title, path })} />
    <StructuredData data={{
      "@context": "https://schema.org", "@type": "BlogPosting",
      headline: article.title, description: article.description, mainEntityOfPage: siteUrl(path),
      author: { "@type": "Organization", name: brand, url: siteUrl("/") },
      image: cover ? publicImage(cover.src) : undefined, inLanguage: "en-PK",
    }} />
    <article className="mx-auto max-w-5xl">
      <header className="mb-9 max-w-3xl">
        <Link href={journal.path} className="text-sm text-brand-gold-ink underline underline-offset-4">All styling guides</Link>
        <h1 className="mt-5 font-heading text-4xl font-light tracking-tight sm:text-5xl">{article.title}</h1>
        <p className="mt-5 text-lg leading-8 text-[#60584e]">{article.description}</p>
        <p className="mt-3 text-sm text-brand-gold-ink">By {brand}</p>
      </header>
      <div className="grid items-start gap-10 border-t border-brand-gold-line pt-8 md:grid-cols-[2fr_1fr] md:gap-14">
        <div className="space-y-8">
          {article.sections.map(({ heading, text }) => <section key={heading}>
            <h2 className="font-heading text-2xl">{heading}</h2>
            <p className="mt-3 leading-8 text-[#564e44]">{text}</p>
          </section>)}
          <nav aria-label="More help" className="flex flex-wrap gap-x-6 text-brand-gold-ink underline underline-offset-4 [&_a]:inline-flex [&_a]:min-h-11 [&_a]:items-center">
            <Link href={guidePath}>Hijab buying guide</Link>
            <Link href="/style-finder">Find your style</Link>
          </nav>
        </div>
        {picks.length > 0 && <aside aria-label="Featured products" className="grid grid-cols-2 gap-6 md:grid-cols-1">
          {picks.map(product => <Link key={product.slug} href={productPath(product)} prefetch={false} className="group">
            {product.images[0] && <div className="relative aspect-square overflow-hidden rounded-xl">
              <Image src={product.images[0].src} alt={product.images[0].alt} fill sizes="(min-width: 768px) 300px, 42vw" className="object-cover" />
            </div>}
            <p className="mt-3 font-heading text-lg leading-6 group-hover:underline">{product.name}</p>
          </Link>)}
        </aside>}
      </div>
    </article>
  </>;
}
