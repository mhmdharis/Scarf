import { primaryCollection, type CollectionProduct } from "@/lib/catalog/collections";
import { productCare, productStory } from "@/lib/catalog/product-details";
import type { ColorLink } from "@/lib/catalog/product-colors";
import type { CatalogVariant } from "@/lib/catalog/products";
import { ProductGallery } from "@/components/local/product/product-gallery";
import { ProductInformation } from "@/components/local/product/product-information";

export function ProductDetails({ product, colors, variant, ready }: { product: CollectionProduct; colors: ColorLink[]; variant: CatalogVariant; ready: boolean }) {
  const collection = primaryCollection(product);
  // The guide below already renders the long description. Only hydrate the
  // text shown next to the buy button and the data needed by the controls.
  const details = {
    ...product,
    shortDescription: product.shortDescription || productStory(product),
    description: undefined,
    variants: product.variants && product.variants.length > 1 ? product.variants : undefined,
  };
  return <section aria-label="Product details" className="grid items-start gap-(--site-block-space) pb-(--site-section-space) md:[--gallery-rail-space:6rem] md:[--gallery-frame-max:max(12rem,calc((100dvh-var(--site-header-height)-1.5rem)*0.8))] md:grid-cols-[min(53%,calc(var(--gallery-rail-space)+var(--gallery-frame-max)))_minmax(0,1fr)] lg:gap-(--site-section-space)">
    <div className="min-w-0 self-stretch">
      <ProductGallery key={variant.id} product={{ name: product.name, images: variant.images }} />
    </div>
    <div className="min-w-0">
      <ProductInformation product={details} variant={variant} colors={colors} ready={ready}
        collection={{ title: collection.title, slug: collection.slug, accessory: Boolean(collection.taxonomy) }}
        care={productCare(product)} />
    </div>
  </section>;
}
