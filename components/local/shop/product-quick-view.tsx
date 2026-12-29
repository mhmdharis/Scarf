"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { ShopDialog } from "@/components/local/shop/shop-dialog";
import { useShopView } from "@/components/local/store-analytics";
import { productView } from "@/lib/shop-events";
import { SliderControls } from "@/components/local/slider-controls";
import { primaryCollection, type CollectionProduct } from "@/lib/catalog/collections";

export function ProductQuickView({ product, onClose }: { product: CollectionProduct; onClose: () => void }) {
  const [index, setIndex] = useState(0);
  useShopView(productView(product.source.externalId, product.name, product.price));
  const image = product.images[index];
  const move = (direction: -1 | 1) => setIndex((current) => Math.max(0, Math.min(current + direction, product.images.length - 1)));

  return (
    <ShopDialog title="A closer look" onClose={onClose}>
      <div className="grid gap-6 p-5 sm:grid-cols-2 sm:items-center sm:gap-8 sm:p-7">
        <div className="relative">
          <div className="relative aspect-[4/5] overflow-hidden bg-[#eee8df]">
            <Image src={image.src} alt={image.alt} fill sizes="(min-width: 640px) 380px, 85vw" className="object-cover" />
          </div>
          {product.images.length > 1 ? (
            <SliderControls canPrevious={index > 0} canNext={index < product.images.length - 1} previousLabel="Previous product image" nextLabel="Next product image" onMove={move} className="mt-3 md:absolute md:inset-x-3 md:bottom-3 md:mt-0">
              <span aria-live="polite" className="rounded-full bg-white px-3 py-1 text-xs tabular-nums">{index + 1} / {product.images.length}</span>
            </SliderControls>
          ) : null}
        </div>
        <div>
          <p className="text-xs uppercase tracking-[0.14em] text-brand-gold-ink">{primaryCollection(product).title}</p>
          <h3 className="mt-3 text-3xl font-light leading-tight">{product.name}</h3>
          <p className="mt-4 text-lg">Rs. {product.price.toLocaleString("en-PK")}</p>
          <dl className="mt-6 grid grid-cols-2 gap-y-3 border-y border-brand-gold-line py-5 text-sm [&_dt]:text-[#71695d]">
            {product.color !== "Original" && <><dt>Shade</dt><dd>{product.color}</dd></>}
            <dt>Availability</dt><dd>{product.stockStatus === "in-stock" ? "In stock" : "Sold out"}</dd>
          </dl>
          <p className="mt-5 text-sm leading-6 text-[#71695d]">Open the product page for details and ordering.</p>
          <Link href={`/products/${product.slug}`} className="mt-5 inline-flex min-h-12 w-full items-center justify-center gap-3 rounded-md bg-brand-gold-ink px-4 font-heading text-sm text-white hover:bg-[#604c22]">View product<ArrowUpRight aria-hidden="true" className="size-4" /></Link>
        </div>
      </div>
    </ShopDialog>
  );
}
