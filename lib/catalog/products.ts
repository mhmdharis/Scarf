export type ProductTabId = "new-in" | "best-sellers" | "occasion";

export type CatalogTab = {
  id: string;
  label: string;
  products: CatalogProduct[];
};

export type CatalogProduct = {
  sku?: string;
  /** Optional, product-specific WooCommerce fields. Never infer measurements from the collection. */
  size?: string;
  compareSku?: string;
  /** Explicit sibling-product family, never inferred from fabric or title. */
  colorGroup?: string;
  variants?: CatalogVariant[];
  commerce?: { synced: boolean; purchasable: boolean; type: "simple" | "variable" };
  id: string;
  source: {
    provider: "woocommerce";
    externalId: number;
  };
  slug: string;
  name: string;
  description?: string;
  shortDescription?: string;
  accordions?: {
    details?: string;
    care?: string;
    delivery?: string;
  };
  color: string;
  price: number;
  currency: "PKR";
  images: {
    src: string;
    alt: string;
  }[];
  stockStatus: "in-stock" | "sold-out";
  colorCount: number;
  tabs: ProductTabId[];
};

export type CatalogVariant = {
  sku?: string;
  backorder?: boolean;
  id: string;
  wooId: number | null;
  color: string;
  label: string;
  swatch?: string;
  price: number;
  images: CatalogProduct["images"];
  stockStatus: CatalogProduct["stockStatus"];
  purchasable: boolean;
  attributes: { name: string; option: string }[];
};
