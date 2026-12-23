import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { primaryCollection, type CollectionProduct } from "@/lib/catalog/collections";
import { collectionGuide, guidePath } from "@/lib/catalog/buying-guides";
import { Questions } from "@/components/local/shop/buying-guide";
import { productGuide } from "@/lib/catalog/product-details";
import { productPath } from "@/lib/seo/storefront";
import { SiteContainer } from "@/components/local/site-container";

export function ProductGuide({ product, catalog }: { product: CollectionProduct; catalog: CollectionProduct[] }) {
  const guide = productGuide(product, catalog);
  if (!guide) return null;
  const { paragraphs, alternative, comparison, questions } = guide;
  const category = primaryCollection(product);
  const shade = product.color !== "Original" ? product.color : null;
  const photo = alternative?.images[0];
  return (
    <>
    <section aria-labelledby="product-guide" className="my-12 border-y border-brand-gold-line bg-[#f6f1e9] py-10 md:my-16 md:py-14">
      <SiteContainer>
        <div className="grid gap-8 lg:grid-cols-2 lg:gap-16">
          <div className="max-w-prose">
            <h2 id="product-guide" className="font-heading text-2xl font-light tracking-tight md:text-3xl">
              {shade ? "How to style " + shade : "A closer look at " + product.name}
            </h2>
            {paragraphs.map((paragraph, i) => (
              <p key={i} className="mt-3 text-[0.95rem] leading-7 text-[#625549]">{paragraph}</p>
            ))}
          </div>
          {alternative && comparison && (
            <div className="max-w-prose border-t border-brand-gold-line pt-7 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-12">
              <h3 className="font-heading text-xl font-light md:text-2xl">
                {shade ? shade + " or " + alternative.color + "?" : "Another option"}
              </h3>
              <p className="mt-3 text-[0.95rem] leading-7 text-[#625549]">{comparison}</p>
              <Link prefetch={false} href={productPath(alternative)}
                className="mt-4 inline-flex min-h-11 items-center gap-3 text-sm font-medium text-brand-gold-ink underline underline-offset-4">
                {photo && <Image src={photo.src} width={48} height={60} className="h-[60px] w-12 rounded-sm object-cover" alt="" />}
                <span>View {alternative.name}</span><ArrowUpRight aria-hidden="true" className="size-4 shrink-0" />
              </Link>
            </div>
          )}
        </div>
      </SiteContainer>
    </section>
    {questions.length > 0 && <section aria-labelledby="product-questions" className="mb-12 [content-visibility:auto] [contain-intrinsic-block-size:auto_15rem]">
      <SiteContainer className="grid items-start gap-5 lg:grid-cols-[2fr_3fr] lg:gap-16">
        <div>
          <h2 id="product-questions" className="font-heading text-2xl font-light tracking-tight md:text-3xl">Before you order</h2>
          <div className="mt-2 flex flex-wrap gap-x-6 text-sm text-brand-gold-ink underline-offset-4 [&_a]:inline-flex [&_a]:min-h-11 [&_a]:items-center [&_a]:underline">
            {collectionGuide(category.slug) && <Link prefetch={false} href={"/collections/" + category.slug + "#buying-guide"}>{category.title} guide</Link>}
            {shade && <Link prefetch={false} href={guidePath}>Compare fabrics</Link>}
            <Link prefetch={false} href="/pages/contact#contact-message">Ask about this item</Link>
          </div>
        </div>
        <Questions items={questions} />
      </SiteContainer>
    </section>}
    </>
  );
}
