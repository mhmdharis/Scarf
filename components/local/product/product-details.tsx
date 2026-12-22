"use client";

import type { CollectionProduct } from "@/lib/catalog/collections";
import type { ColorLink } from "@/lib/catalog/product-colors";
import type { CatalogVariant } from "@/lib/catalog/products";
import { ProductGallery } from "@/components/local/product/product-gallery";
import { ProductInformation } from "@/components/local/product/product-information";

export function ProductDetails({ product, colors, variant, ready }: { product: CollectionProduct; colors: ColorLink[]; variant: CatalogVariant; ready: boolean }) {
  const selectedProduct = { ...product, color: variant.color, price: variant.price, images: variant.images, stockStatus: variant.stockStatus };
  return <section aria-label="Product details" className="grid items-start gap-(--site-block-space) pb-(--site-section-space) md:[--gallery-rail-space:6rem] md:[--gallery-frame-max:max(12rem,calc((100dvh-var(--site-header-height)-1.5rem)*0.8))] md:grid-cols-[min(53%,calc(var(--gallery-rail-space)+var(--gallery-frame-max)))_minmax(0,1fr)] lg:gap-(--site-section-space)">
    <div className="min-w-0 self-stretch">
      <ProductGallery key={variant.id} product={selectedProduct} />
    </div>
    <div className="min-w-0">
      <ProductInformation product={product} variant={variant} colors={colors} ready={ready} />
    </div>
  </section>;
}
