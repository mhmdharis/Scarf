"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";

import type { CatalogProduct } from "@/lib/catalog/products";

type CatalogProductCardProps = {
  product: CatalogProduct;
  compact?: boolean;
  eager?: boolean;
  imageSizes?: string;
  onQuickView?: () => void;
};

function formatPrice(price: number) {
  return `Rs. ${new Intl.NumberFormat("en-PK").format(price)}`;
}

export function CatalogProductCard({
  product,
  compact = false,
  eager = false,
  onQuickView,
  imageSizes = "(max-width: 639px) 50vw, (max-width: 1023px) 33vw, 25vw",
}: CatalogProductCardProps) {
  const [isPreviewing, setIsPreviewing] = useState(false);
  const [currentImage, setCurrentImage] = useState(0);
  const router = useRouter();

  const stopPreview = () => {
    setIsPreviewing(false);
    setCurrentImage(0);
  };

  const handleQuickAdd = () => {
    router.push(`/products/${product.slug}`);
  };

  return (
    <article
      className="image-hover-trigger group min-w-0"
      onMouseEnter={() => setIsPreviewing(true)}
      onMouseLeave={stopPreview}
      onFocusCapture={() => setIsPreviewing(true)}
      onBlurCapture={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) stopPreview();
      }}
    >
      <div
        className={`relative overflow-hidden bg-[#f3f1ec] ${
          compact ? "aspect-[9/10]" : "aspect-[4/5]"
        }`}
      >
        <Link
          href={`/products/${product.slug}`}
          className="absolute inset-0 z-10 focus-visible:outline-2 focus-visible:outline-offset-[-3px] focus-visible:outline-brand-gold-ink"
          aria-label={`View ${product.name}`}
        >
          <span className="image-hover-zoom pointer-events-none absolute inset-0 [--image-hover-scale:1.015]">
            {product.images.map((image, index) => (
              <Image
                key={image.src}
                src={image.src}
                alt={index === currentImage ? image.alt : ""}
                fill
                sizes={imageSizes}
                loading={eager && index === 0 ? "eager" : "lazy"}
                fetchPriority={eager && index === 0 ? "high" : undefined}
                // Let the incoming photo cover the outgoing one before hiding it.
                className={`object-cover transition-opacity ease-out motion-reduce:transition-none ${
                  index === currentImage
                    ? "z-10 opacity-100 duration-500"
                    : "z-0 opacity-0 delay-500 duration-0"
                }`}
              />
            ))}
          </span>
        </Link>

        <div className="pointer-events-none absolute inset-x-3 top-3 z-20 flex gap-1 opacity-0 transition-opacity group-hover:opacity-100 group-focus-within:opacity-100 motion-reduce:hidden sm:inset-x-4 sm:top-4">
          {product.images.map((image, index) => (
            <span
              key={image.src}
              className="h-px flex-1 overflow-hidden bg-white/45 shadow-[0_1px_2px_rgba(0,0,0,0.12)]"
            >
              {isPreviewing && index === currentImage ? (
                <span
                  key={`${product.id}-${currentImage}`}
                  className="block size-full origin-left animate-[catalog-preview-progress_3200ms_linear_forwards] bg-white"
                  onAnimationEnd={() =>
                    setCurrentImage((current) =>
                      Math.min(current + 1, product.images.length - 1),
                    )
                  }
                />
              ) : index < currentImage ? (
                <span className="block size-full bg-white" />
              ) : null}
            </span>
          ))}
        </div>

        {product.stockStatus === "sold-out" ? (
          <span className="absolute right-3 top-3 z-30 bg-white px-2.5 py-1.5 font-heading text-(length:--site-text-label) font-medium leading-none text-[#292823] sm:right-4 sm:top-4">
            Sold out
          </span>
        ) : (
          <button
            type="button"
            onClick={onQuickView ?? handleQuickAdd}
            className={`absolute inset-x-3 bottom-3 z-30 flex translate-y-0 items-center justify-center bg-white px-1 text-center font-heading font-medium leading-tight text-[#292823] shadow-[0_6px_24px_rgba(35,32,25,0.12)] transition-[translate,opacity,background-color,color] duration-300 hover:bg-brand-gold-ink hover:text-white motion-reduce:transition-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-gold-ink md:translate-y-[calc(100%+0.75rem)] md:opacity-0 md:group-hover:translate-y-0 md:group-hover:opacity-100 md:group-focus-within:translate-y-0 md:group-focus-within:opacity-100 ${
              compact
                ? "min-h-10 text-(length:--site-text-label) sm:min-h-11"
                : "min-h-11 text-(length:--site-text-control)"
            }`}
            aria-label={onQuickView ? `Quick view ${product.name}` : `View product ${product.name}`}
          >
            {onQuickView ? "Quick view" : "View product"}
          </button>
        )}
      </div>

      <Link
        href={`/products/${product.slug}`}
        className={`block focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-gold-ink [&_p]:font-paragraph ${
          compact ? "pt-3 sm:pt-3.5" : "pt-4 sm:pt-[1.1rem]"
        }`}
      >
        <h3
          className={`font-heading font-medium leading-snug tracking-[-0.01em] ${
            compact
              ? "text-(length:--site-text-copy)"
              : "text-base sm:text-lg"
          }`}
        >
          {product.name}
        </h3>
        <p
          className={`mt-1 text-[#4d4b45] ${
            compact
              ? "text-(length:--site-text-control) leading-snug"
              : "text-(length:--site-text-copy) leading-snug"
          }`}
        >
          {product.color !== "Original" && <>{product.color} <span aria-hidden="true">|</span>{" "}</>}
          <span className="whitespace-nowrap">{formatPrice(product.price)}</span>
        </p>
        {product.stockStatus === "sold-out" ? (
          <p
            className={`mt-1 italic text-[#7a3430] ${
              compact ? "text-(length:--site-text-label)" : "text-sm"
            }`}
          >
            Sold out
          </p>
        ) : null}
        <p
          className="mt-1.5 text-(length:--site-text-label) font-medium leading-snug text-[#66635c]"
        >
          {product.colorCount > 1 ? product.colorCount + " colours available" : null}
        </p>
      </Link>
    </article>
  );
}
