"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { ChevronDown, ChevronUp, Expand } from "lucide-react";
import type { CatalogProduct } from "@/lib/catalog/products";
import { ShopDialog } from "@/components/local/shop/shop-dialog";
import { SliderControls } from "@/components/local/slider-controls";

export function ProductGallery({ product }: { product: Pick<CatalogProduct, "name" | "images"> }) {
  const [index, setIndex] = useState(0);
  const [zoom, setZoom] = useState(false);
  const touch = useRef<{ x: number; y: number } | null>(null);
  const multiple = product.images.length > 1;
  const canPrevious = index > 0;
  const canNext = index < product.images.length - 1;
  const move = (step: -1 | 1) => setIndex((current) => Math.max(0, Math.min(current + step, product.images.length - 1)));
  const current = product.images[index];
  const controls = (className: string) => product.images.length > 1 ? (
    <SliderControls canPrevious={canPrevious} canNext={canNext} previousLabel="Previous image" nextLabel="Next image" onMove={move} className={className}>
      <span aria-live="polite" className="rounded-full bg-white/95 px-3 py-1.5 text-xs tabular-nums">{index + 1} / {product.images.length}</span>
    </SliderControls>
  ) : null;
  const railArrowClass = "site-icon-control size-9 border border-brand-gold-line bg-white text-brand-gold-ink enabled:cursor-pointer enabled:hover:border-brand-gold-ink enabled:hover:bg-brand-gold-ink enabled:hover:text-white disabled:invisible";
  return <div className="relative h-full w-full min-w-0 max-w-full [overflow-anchor:none]">
    <div className="relative md:sticky md:top-[calc(var(--site-header-height)+0.75rem)] md:z-10">
      {multiple && <div aria-label="Product image thumbnails" className="absolute inset-y-0 left-0 hidden w-20 flex-col items-center md:flex">
        <button type="button" disabled={!canPrevious} onClick={() => move(-1)} aria-label="Previous product image" className={`mb-2 ${railArrowClass}`}><ChevronUp aria-hidden="true" className="size-4" /></button>
        <div className="flex min-h-0 w-full flex-1 snap-y flex-col gap-3 overflow-y-auto overscroll-contain px-1 py-1 scrollbar-none [&::-webkit-scrollbar]:hidden">
          {product.images.map((image, imageIndex) => (
            <button
              key={image.src}
              type="button"
              onClick={() => setIndex(imageIndex)}
              aria-label={`Show image ${imageIndex + 1}`}
              aria-pressed={imageIndex === index}
              className={`relative aspect-4/5 w-full shrink-0 snap-start overflow-hidden rounded-sm border bg-[#eee9df] transition-[border-color,opacity] ${imageIndex === index ? "border-brand-gold-ink opacity-100" : "image-hover-trigger border-[#e4ded3] opacity-70 hover:opacity-100"}`}
            >
              <Image src={image.src} alt="" fill sizes="80px" className="image-hover-zoom pointer-events-none object-cover [--image-hover-scale:1.02]" />
            </button>
          ))}
        </div>
        <button type="button" disabled={!canNext} onClick={() => move(1)} aria-label="Next product image" className={`mt-2 ${railArrowClass}`}><ChevronDown aria-hidden="true" className="size-4" /></button>
      </div>}
      <div className={multiple ? "relative md:ml-(--gallery-rail-space)" : "relative mx-auto max-w-(--gallery-frame-max)"}>
      <div data-product-gallery-frame className="relative isolate aspect-4/5 w-full shrink-0 overflow-hidden rounded-t-[1.5rem] bg-[#eee9df] contain-[layout_paint] sm:rounded-t-[3rem]" onTouchStart={(event) => { touch.current = { x: event.touches[0].clientX, y: event.touches[0].clientY }; }} onTouchEnd={(event) => { if (!touch.current) return; const dx = event.changedTouches[0].clientX - touch.current.x; const dy = event.changedTouches[0].clientY - touch.current.y; if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy)) move(dx < 0 ? 1 : -1); touch.current = null; }}>
        <button type="button" onClick={() => setZoom(true)} aria-label={`Zoom image ${index + 1} of ${product.name}`} className="absolute inset-0 cursor-zoom-in">
          {product.images.map((image, imageIndex) => <Image key={image.src} src={image.src} alt={imageIndex === index ? image.alt : ""} fill loading={imageIndex === 0 ? "eager" : "lazy"} fetchPriority={imageIndex === 0 ? "high" : "auto"} sizes="(min-width: 1440px) 620px, (min-width: 1024px) 45vw, (min-width: 768px) 42vw, 100vw" className={`object-cover transition-opacity duration-300 motion-reduce:transition-none ${imageIndex === index ? "opacity-100" : "opacity-0"}`} />)}
          <span className="absolute right-5 top-7 flex size-10 items-center justify-center rounded-full bg-white/90"><Expand aria-hidden="true" className="size-4" /></span>
        </button>
        <span className="pointer-events-none absolute left-4 top-7 rounded-full bg-white/90 px-3 py-1.5 text-(length:--site-text-label) uppercase tracking-[0.08em] sm:left-6">A closer look</span>
      </div>
      {controls("mt-3 md:absolute md:inset-x-4 md:bottom-4 md:mt-0")}
      </div>
    </div>
    {multiple && <div className="mt-4 flex snap-x gap-3 overflow-x-auto pb-2 scrollbar-none [&::-webkit-scrollbar]:hidden md:hidden">{product.images.map((image, imageIndex) => <button key={image.src} type="button" onClick={() => setIndex(imageIndex)} aria-label={`Show image ${imageIndex + 1}`} aria-pressed={imageIndex === index} className={`relative aspect-4/5 w-16 shrink-0 snap-start overflow-hidden rounded-sm border bg-[#eee9df] transition-opacity sm:w-20 ${imageIndex === index ? "border-brand-gold-ink opacity-100" : "border-[#e4ded3] opacity-65"}`}><Image src={image.src} alt="" fill sizes="80px" className="object-cover" /></button>)}</div>}
    {zoom ? <ShopDialog title="Explore the details" onClose={() => setZoom(false)}><div className="relative h-[65dvh] bg-[#eee9df]"><Image src={current.src} alt={current.alt} fill sizes="800px" className="object-contain" /></div>{controls("px-5 py-3")}</ShopDialog> : null}
  </div>;
}
