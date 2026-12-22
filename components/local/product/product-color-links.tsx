"use client";

import Image from "next/image";
import { useState } from "react";
import Link from "next/link";
import { Check } from "lucide-react";
import type { CatalogProduct } from "@/lib/catalog/products";
import type { ColorLink } from "@/lib/catalog/product-colors";

export function ProductColorLinks({ product, products, disabled = false }: { product: CatalogProduct; products: ColorLink[]; disabled?: boolean }) {
  const [expanded, setExpanded] = useState(false);
  const limit = 6;
  const selected = products.find(item => item.id === product.id);
  const preview = products.slice(0, limit);
  if (selected && !preview.includes(selected)) preview[limit - 1] = selected;
  if (products.length <= 1) return <p className="my-5 text-sm">Colour · {product.color}</p>;
  return <nav aria-label="Product colours" className="my-6 border-y border-[#e6e0d6] py-5">
    <div className="flex items-baseline justify-between gap-4">
      <p className="font-heading text-sm font-medium">Choose a colour</p>
      <p className="text-xs text-[#71695d]">Selected: <span className="font-medium text-[#302a23]">{product.color}</span></p>
    </div>
    <div className="mt-4 flex flex-wrap gap-2 [&_a]:relative [&_a]:inline-flex [&_a]:min-h-10 [&_a]:items-center [&_a]:gap-2 [&_a]:rounded-full [&_a]:border [&_a]:px-2.5 [&_a]:pr-3.5 [&_a]:text-(length:--site-text-control) [&_a]:transition-colors">
      {(expanded ? products : preview).map((item) => {
        const selected = item.id === product.id;
        const hex = item.hex;
        const soldOut = item.stockStatus === "sold-out";
        return <Link key={item.id} href={item.href} prefetch={false}
          aria-current={selected ? "page" : undefined} aria-disabled={disabled || undefined}
          aria-label={`${item.color}${soldOut ? ", sold out" : ""} — ${item.name}`}
          title={`${item.color}${soldOut ? " — sold out" : ""}`}
          onNavigate={(event) => { if (disabled) event.preventDefault(); }}
          className={selected ? "border-brand-gold-ink bg-brand-gold-soft text-[#302a23]" : "border-[#ded6c8] bg-white text-[#625b51] hover:border-brand-gold-line hover:bg-[#faf7f1]"}>
          <span aria-hidden="true" className="relative block size-6 shrink-0 overflow-hidden rounded-full border border-black/10 bg-[#e6dfd2]" style={{ backgroundColor: hex }}>
            {item.thumbnail ? <Image src={item.thumbnail} alt="" fill sizes="24px" className="object-cover" /> : null}
            {soldOut ? <span className="absolute inset-x-0 top-1/2 h-px -rotate-45 bg-[#302a23]" /> : null}
            {selected ? <span className="absolute inset-0 flex items-center justify-center bg-black/15"><Check className="size-3.5 text-white drop-shadow" strokeWidth={2.25} /></span> : null}
          </span>
          <span>{item.color}</span>
        </Link>;
      })}
    </div>
    {products.length > limit && (
      <button type="button" aria-expanded={expanded} onClick={() => setExpanded(value => !value)}
        className="mt-2 min-h-11 text-sm font-medium text-brand-gold-ink underline underline-offset-4">
        {expanded ? "Show fewer colours" : "Show all " + products.length + " colours"}
      </button>
    )}
  </nav>;
}
