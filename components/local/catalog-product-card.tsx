"use client";

import { getImageProps } from "next/image";
import Link from "next/link";
import { useState } from "react";
import type { CatalogProduct } from "@/lib/catalog/products";

type CatalogProductCardProps = {
  product: CatalogProduct;
  compact?: boolean;
  eager?: boolean;
  imageSizes?: string;
  onQuickView?: () => void;
};

const prices = new Intl.NumberFormat("en-PK");

function CardPhoto({ image, sizes, eager }: {
  image: CatalogProduct["images"][number]; sizes: string; eager: boolean;
}) {
  const { props } = getImageProps({
    src: image.src, alt: image.alt, fill: true, sizes,
    loading: eager ? "eager" : "lazy",
    fetchPriority: eager ? "high" : "low",
  });
  return (
    // Use the Next optimizer without a separate image state machine per grid cell.
    // eslint-disable-next-line @next/next/no-img-element
    <img {...props} alt={image.alt} className="image-hover-zoom object-cover [--image-hover-scale:1.015]" />
  );
}

function Preview({ product, sizes, eager }: {
  product: CatalogProduct; sizes: string; eager: boolean;
}) {
  const [index, setIndex] = useState(0);

  return (
    <span className="absolute inset-0" onMouseLeave={() => setIndex(0)}>
      <CardPhoto image={product.images[index]} sizes={sizes} eager={eager} />
      {index < product.images.length - 1 && (
        <span key={index} aria-hidden="true" onAnimationEnd={() => setIndex(index + 1)}
          className="absolute inset-x-3 top-3 h-px origin-left opacity-0 group-hover:opacity-100 group-hover:animate-[catalog-preview-progress_3200ms_linear_forwards] bg-white motion-reduce:hidden" />
      )}
    </span>
  );
}

export function CatalogProductCard({
  product, compact = false, eager = false, onQuickView,
  imageSizes = "(max-width: 639px) 50vw, (max-width: 1023px) 33vw, 25vw",
}: CatalogProductCardProps) {
  const href = "/products/" + encodeURIComponent(product.slug);
  const soldOut = product.stockStatus === "sold-out";
  const ratio = compact ? "aspect-[9/10]" : "aspect-[4/5]";
  const action = "absolute inset-x-3 bottom-3 z-20 flex min-h-11 items-center justify-center bg-white px-1 text-center font-heading text-sm font-medium text-[#292823] shadow-md transition-colors hover:bg-brand-gold-ink hover:text-white [@media(hover:hover)]:group-[:not(:hover):not(:focus-within)]:opacity-0";
  return (
    <article className="image-hover-trigger group relative min-w-0">
      <Link href={href} prefetch={false} aria-label={"View " + product.name}
        className="block focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-gold-ink">
        <div className={`relative overflow-hidden bg-[#f3f1ec] ${ratio}`}>
          {product.images.length === 1 ? (
            <CardPhoto image={product.images[0]} sizes={imageSizes} eager={eager} />
          ) : product.images.length > 1 ? (
            <Preview product={product} sizes={imageSizes} eager={eager} />
          ) : null}
          {soldOut && <span className="absolute right-3 top-3 bg-white px-3 py-2 text-xs font-medium text-[#7a3430]">Sold out</span>}
          {!soldOut && !onQuickView && <span className={action}>View product</span>}
        </div>
        <h3 className={compact ? "pt-3 font-heading text-base font-medium leading-snug" : "pt-4 font-heading text-base font-medium leading-snug sm:text-lg"}>
          {product.name}
        </h3>
        <p className="mt-1 text-sm leading-snug text-[#4d4b45]">
          {product.color !== "Original" && !product.name.includes(product.color) ? product.color + " · " : ""}
          Rs. {prices.format(product.price)}
        </p>
        {product.colorCount > 1 && <p className="mt-1.5 text-(length:--site-text-label) font-medium text-[#66635c]">{product.colorCount} colours</p>}
      </Link>
      {!soldOut && onQuickView && (
        <div className={"pointer-events-none absolute inset-x-0 top-0 " + ratio}>
          <button type="button" onClick={onQuickView} aria-haspopup="dialog" aria-label={"Quick view " + product.name} className={action + " pointer-events-auto"}>
            Quick view
          </button>
        </div>
      )}
    </article>
  );
}
