"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Check, Plus } from "lucide-react";
import { useState, type CSSProperties } from "react";

import { SliderControls } from "@/components/local/slider-controls";
import type { CatalogProduct } from "@/lib/catalog/products";

type ShopTheLookProps = {
  products: CatalogProduct[];
};

const hotspotPositions = [
  { left: "62%", top: "34%", mobileTop: "48%" },
  { left: "72%", top: "54%", mobileTop: "63%" },
  { left: "52%", top: "72%", mobileTop: "72%" },
];

export function ShopTheLook({ products }: ShopTheLookProps) {
  const [activeProductIndex, setActiveProductIndex] = useState(0);
  const activeProduct = products[activeProductIndex] ?? products[0];

  if (!activeProduct) return null;

  const move = (direction: -1 | 1) => {
    setActiveProductIndex((current) => Math.max(0, Math.min(current + direction, products.length - 1)));
  };

  return (
    <section
      className="grid justify-items-center bg-[#f5f5f3] px-[var(--site-gutter)] py-(--site-section-space) text-[#26251f] lg:min-h-[clamp(36rem,45vw,44rem)] lg:grid-cols-2 lg:grid-rows-[1fr_auto_auto_1fr] lg:px-0 lg:py-0"
      aria-labelledby="shop-the-look-title"
    >
      <header className="mb-(--site-block-space) text-center lg:col-start-1 lg:row-start-2">
        <h2 id="shop-the-look-title" className="font-heading text-(length:--site-title-section) font-medium uppercase leading-tight tracking-[0.1em]">
          Shop the look
        </h2>
        <span aria-hidden="true" className="mx-auto mt-2.5 block h-0.5 w-8 bg-brand-gold" />
      </header>

      <div className="relative aspect-[4/3] w-full max-w-[44rem] overflow-hidden rounded-xl bg-[#392719] sm:aspect-[16/9] lg:col-start-2 lg:row-span-4 lg:row-start-1 lg:aspect-auto lg:max-w-none lg:rounded-none">
        <Image
          src="/images/shop-the-look-cocoa-modal.png"
          alt="Woman wearing the Cocoa Cloud Modal Hijab in a warm walnut interior"
          fill
          sizes="(max-width: 767px) 94vw, (max-width: 1023px) 704px, 50vw"
          className="object-cover object-[56%_center]"
        />

        {hotspotPositions.slice(0, products.length).map((position, index) => {
          const product = products[index];
          const isActive = index === activeProductIndex;

          return (
            <button
              key={product.id}
              type="button"
              aria-label={`Show ${product.name}`}
              aria-pressed={isActive}
              aria-controls="shop-the-look-product"
              onClick={() => setActiveProductIndex(index)}
              style={{ left: position.left, "--hotspot-top": position.mobileTop, "--desktop-hotspot-top": position.top } as CSSProperties}
              className={`site-icon-control absolute top-(--hotspot-top) z-10 size-9 -translate-x-1/2 -translate-y-1/2 cursor-pointer border shadow-sm focus-visible:outline-white lg:top-(--desktop-hotspot-top) lg:size-10 ${
                isActive
                  ? "border-brand-gold-line bg-brand-gold-soft text-brand-gold-ink"
                  : "border-white/60 bg-white/95 text-[#34261d] hover:bg-brand-gold-soft hover:text-brand-gold-ink"
              }`}
            >
              {isActive ? <Check aria-hidden="true" className="size-4" strokeWidth={1.8} /> : <Plus aria-hidden="true" className="size-4" strokeWidth={1.8} />}
            </button>
          );
        })}
      </div>

      <div className="mt-3 w-full max-w-[44rem] lg:col-start-1 lg:row-start-3 lg:mt-0 lg:max-w-[500px] lg:px-3">
        <div id="shop-the-look-product" className="relative">
          <Link
            key={activeProduct.id}
            href={`/products/${activeProduct.slug}`}
            className="image-hover-trigger grid grid-cols-[clamp(3.5rem,19vw,6rem)_minmax(0,1fr)_auto] items-center gap-3 rounded-xl border border-[#e7e0d3] bg-white p-2.5 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-gold-ink motion-safe:animate-in motion-safe:fade-in motion-safe:duration-300 lg:mx-auto lg:block lg:w-[calc(100%-5rem)] lg:max-w-[350px] lg:rounded-none lg:border-0 lg:p-5"
          >
            <div className="relative aspect-[9/10] overflow-hidden rounded-lg bg-[#f1f0ed] lg:rounded-none">
              <Image
                src={activeProduct.images[0].src}
                alt={activeProduct.images[0].alt}
                fill
                sizes="(max-width: 1023px) 96px, 310px"
                className="image-hover-zoom object-cover [--image-hover-scale:1.015]"
              />
            </div>
            <div className="min-w-0 lg:px-2 lg:pb-1 lg:pt-5 lg:text-center">
              <h3 className="font-heading text-(length:--site-text-copy) font-medium leading-snug break-words">
                {activeProduct.name}
              </h3>
              <p className="mt-1 font-paragraph text-(length:--site-text-control) text-[#3e3c37]">
                {activeProduct.color} <span aria-hidden="true">·</span>{" "}
                <span className="whitespace-nowrap">Rs. {activeProduct.price.toLocaleString("en-PK")}</span>
              </p>
            </div>
            <ArrowUpRight aria-hidden="true" className="size-4 text-brand-gold-ink lg:hidden" strokeWidth={1.6} />
          </Link>

          {products.length > 1 ? (
            <SliderControls
              canPrevious={activeProductIndex > 0}
              canNext={activeProductIndex < products.length - 1}
              previousLabel="Show previous look product"
              nextLabel="Show next look product"
              onMove={move}
              sideFrom="lg"
              className="mt-3 lg:absolute lg:inset-x-1 lg:top-1/2 lg:z-10 lg:mt-0 lg:-translate-y-1/2"
            >
              <span aria-hidden="true" className="min-w-8 text-center text-(length:--site-text-label) text-[#625a50] tabular-nums lg:hidden">
                {activeProductIndex + 1} / {products.length}
              </span>
            </SliderControls>
          ) : null}
        </div>

        {products.length > 1 ? (
          <div className="mx-auto mt-(--site-block-space) hidden w-fit items-center rounded-full bg-white px-2 lg:flex" role="group" aria-label="Choose a look product">
            {products.map((product, index) => (
              <button
                key={product.id}
                type="button"
                aria-pressed={index === activeProductIndex}
                aria-controls="shop-the-look-product"
                aria-label={`Select ${product.name}`}
                onClick={() => setActiveProductIndex(index)}
                className="site-icon-control size-8 cursor-pointer hover:bg-brand-gold-soft"
              >
                <span aria-hidden="true" className={`rounded-full ${index === activeProductIndex ? "size-1.5 bg-brand-gold-ink" : "size-1 bg-[#bdbab3]"}`} />
              </button>
            ))}
          </div>
        ) : null}
        <p className="sr-only" aria-live="polite">{activeProduct.name}, {activeProductIndex + 1} of {products.length}</p>
      </div>
    </section>
  );
}
