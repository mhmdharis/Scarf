"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { useState } from "react";
import type { CollectionProduct } from "@/lib/catalog/collections";
import { SiteContainer } from "@/components/local/site-container";

export function ShopTheLook({ products }: { products: CollectionProduct[] }) {
  const [selected, setSelected] = useState(0);
  const product = products[selected] ?? products[0];
  if (!product) return null;
  const image = product.images[0];
  const href = "/products/" + encodeURIComponent(product.slug);

  return (
    <section aria-labelledby="shop-the-look-title" className="[content-visibility:auto] [contain-intrinsic-block-size:auto_36rem] bg-[#f5f5f3] py-(--site-section-space) text-[#302a23]">
      <SiteContainer className="grid items-center gap-6 md:grid-cols-2">
        <div className="text-center">
          <h2 id="shop-the-look-title" className="font-heading text-(length:--site-title-section) font-medium uppercase tracking-[0.1em]">
            Fabric spotlight
          </h2>
          {products.length > 1 && (
            <div className="mt-5 flex flex-wrap justify-center gap-2" role="group" aria-label="Choose a fabric">
              {products.map((item, i) => (
                <button key={item.id} type="button" aria-pressed={product.id === item.id}
                  onClick={() => setSelected(i)}
                  className="min-h-11 cursor-pointer rounded-full border border-brand-gold-line px-4 text-sm hover:bg-brand-gold-soft aria-pressed:bg-brand-gold-ink aria-pressed:text-white">
                  {item.fabric}
                </button>
              ))}
            </div>
          )}
          <div aria-live="polite" aria-atomic="true">
            <h3 className="mt-6 font-heading text-xl">{product.name}</h3>
            <p className="mt-2">Rs. {product.price.toLocaleString("en-PK")}</p>
          </div>
          <Link prefetch={false} href={href} className="mt-4 inline-flex min-h-11 items-center gap-2 border-b border-brand-gold-ink text-sm font-medium">
            Shop this {product.fabric.toLowerCase()} hijab <ArrowUpRight aria-hidden="true" className="size-4" />
          </Link>
        </div>
        <Link href={href} prefetch={false} aria-label={"View " + product.name}
          className="relative mx-auto block aspect-square w-full max-w-[32rem] overflow-hidden rounded-xl bg-[#eee8df]">
          <Image key={image.src} src={image.src} alt={image.alt} fill sizes="(min-width: 768px) 45vw, 94vw" className="object-contain" />
        </Link>
      </SiteContainer>
    </section>
  );
}
