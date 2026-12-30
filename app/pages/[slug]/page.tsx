import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { notFound } from "next/navigation";
import { SiteHeader } from "@/components/local/site-header";
import { SiteFooter } from "@/components/local/site-footer";
import { SiteContainer } from "@/components/local/site-container";
import { getCatalogProducts, navigationPaths } from "@/lib/catalog/get-collection-catalog";
import { breadcrumbs, pageMetadata, productPath } from "@/lib/seo/storefront";
import { StructuredData } from "@/components/local/structured-data";
import { helpPages, type HelpSection } from "@/lib/help-pages";
import { HijabFittingGuide } from "@/components/local/hijab-fitting-guide";
import { lookbooks } from "@/lib/lookbooks";
import { collections } from "@/lib/catalog/collections";
import { guidePath } from "@/lib/catalog/buying-guides";

const collectionSlug = "lookbooks";
const collectionTitle = "Hijab styling ideas & lookbooks";
const collectionIntro = "Explore three ways to style a hijab with clothes you already own. Try a print with a plain kurta, soft neutrals for work or a touch of sheen for dinner.";

export async function generateMetadata({ params }: PageProps<"/pages/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const edit = lookbooks.find((entry) => entry.slug === slug);
  const help = Object.hasOwn(helpPages, slug) ? helpPages[slug] : undefined;
  const title = slug === collectionSlug ? collectionTitle : edit?.title ?? help?.title;
  if (!title) notFound();
  return pageMetadata({
    path: "/pages/" + slug, title, article: !!edit || "/pages/" + slug === guidePath,
    description: edit?.description ?? help?.intro ?? collectionIntro,
    image: edit ? { src: edit.image, alt: edit.imageAlt } : undefined,
  });
}

function PageAction({ href, label }: { href: string; label: string }) {
  return <Link prefetch={false} href={href} className="inline-flex min-h-11 items-center gap-3 font-heading text-sm text-brand-gold-ink underline underline-offset-4">
    {label}<ArrowRight aria-hidden="true" className="size-4" />
  </Link>;
}

function ArticleSections({ sections, available }: { sections: HelpSection[]; available?: string[] }) {
  return <div className="divide-y divide-brand-gold-line [&_section]:py-6 [&_h2]:font-heading [&_h2]:text-xl [&_p]:mt-2 [&_p]:leading-7 [&_p]:text-[#686057]">
    {sections.map(({ title, text, slug, fittingGuide }) => {
      const collection = slug && collections.find(item => item.slug === slug);
      const href = "/collections/" + slug;
      return <section key={title} id={fittingGuide ? "measure" : undefined} className={fittingGuide ? "scroll-mt-[var(--site-header-height)]" : undefined}>
        <h2>{title}</h2><p>{text}</p>
        {fittingGuide && <HijabFittingGuide />}
        {collection && available?.includes(href) && <PageAction label={collection.title} href={href} />}
      </section>;
    })}
  </div>;
}

export default async function ContentPage({ params }: PageProps<"/pages/[slug]">) {
  const { slug } = await params;
  const edit = lookbooks.find((entry) => entry.slug === slug);
  const help = Object.hasOwn(helpPages, slug) ? helpPages[slug] : undefined;
  if (slug !== collectionSlug && !edit && !help) notFound();

  const topic = { name: edit?.title ?? help?.title ?? collectionTitle, path: "/pages/" + slug };
  const parents = edit ? [{ name: "Lookbooks", path: "/pages/lookbooks" }] : [];
  const canShop = edit && (await navigationPaths()).includes(edit.shop.href);
  const featured = edit ? (await getCatalogProducts()).find(p => p.slug === edit.shop.product && p.stockStatus === "in-stock") : undefined;

  return <div className="min-h-screen bg-[#fbfaf8] text-[#302a23]">
    <StructuredData data={breadcrumbs(...parents, topic)} />
    <SiteHeader />
    <main className="py-(--site-section-space)">
      <SiteContainer>
        {slug === collectionSlug ? <>
          <header className="mx-auto mb-(--site-block-space) max-w-2xl text-center">
            <h1 className="font-heading text-4xl tracking-tight sm:text-6xl">{collectionTitle}</h1>
            <p className="mt-4 leading-7 text-[#686057]">{collectionIntro}</p>
          </header>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {lookbooks.map((lookbook) => (
              <Link prefetch={false} key={lookbook.slug} href={`/pages/${lookbook.slug}`} className="image-hover-trigger overflow-hidden rounded-xl border border-brand-gold-line bg-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-gold-ink">
                <div className="relative aspect-[4/5] overflow-hidden bg-brand-gold-soft"><Image src={lookbook.image} alt={lookbook.imageAlt} fill sizes="(min-width: 1024px) 31vw, (min-width: 640px) 47vw, 94vw" className="image-hover-zoom object-cover" /></div>
                <div className="p-5"><h2 className="font-heading text-2xl">{lookbook.title}</h2><p className="mt-2 leading-6 text-[#686057]">{lookbook.description}</p></div>
              </Link>
            ))}
          </div>
          <div className="mt-6 text-center">
            <p className="text-[#686057]">Need help choosing a scarf for your outfit?</p>
            <PageAction href="/style-finder" label="Try the Hijab Style Finder" />
          </div>
        </> : edit ? <article className="grid items-start gap-7 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:gap-12">
          <div className="relative order-2 aspect-[4/5] overflow-hidden rounded-xl bg-brand-gold-soft lg:order-1">
            <Image src={edit.image} alt={edit.imageAlt} fill sizes="(min-width: 1024px) 47vw, 94vw" className="object-cover" />
          </div>
          <div className="lg:order-2">
            <Link prefetch={false} href="/pages/lookbooks" className="inline-flex min-h-11 items-center text-sm text-brand-gold-ink underline underline-offset-4">All lookbooks</Link>
            <h1 className="mt-2 font-heading text-4xl tracking-tight sm:text-6xl">{edit.title}</h1>
            <p className="mt-4 leading-7 text-[#686057]">{edit.description}</p>
            <ArticleSections sections={edit.sections} />
            <div className="flex flex-wrap gap-x-6">
              {canShop ? <PageAction {...edit.shop} /> : <PageAction href="/collections/all" label="Shop all hijabs" />}
              {featured && <PageAction href={productPath(featured)} label={featured.name} />}
            </div>
          </div>
        </article> : help ? <article className="mx-auto max-w-3xl">
          <header className="mb-4 border-b border-brand-gold-line pb-7">
            <h1 className="font-heading text-4xl tracking-tight sm:text-5xl">{help.title}</h1>
            <p className="mt-4 text-lg leading-7 text-[#686057]">{help.intro}</p>
            {topic.path === guidePath && <PageAction href="#measure" label="See measurements & printable worksheet" />}
          </header>
          <ArticleSections sections={help.sections} available={help.sections.some(section => section.slug) ? await navigationPaths() : undefined} />
          <div className="flex flex-wrap gap-x-6">
            <PageAction {...help.action} />
            {slug === "terms-of-service" && <>
              <PageAction href="/pages/shipping" label="Shipping information" />
              <PageAction href="/pages/returns" label="Returns & exchanges" />
            </>}
            {slug === "care-guide" && <PageAction href="/collections/all" label="Browse hijabs" />}
            {topic.path === guidePath && <>
              <PageAction href="/blog" label="Hijab styling guides" />
              <PageAction href="/pages/care-guide" label="Scarf care guide" />
              <PageAction href="/pages/contact#contact-message" label="Ask about a shade or size" />
            </>}
          </div>
        </article> : null}
      </SiteContainer>
    </main>
    <SiteFooter />
  </div>;
}
