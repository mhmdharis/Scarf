"use client";

import Link from "next/link";
import { useState } from "react";

import { CatalogProductCard } from "@/components/local/catalog-product-card";
import { SiteContainer } from "@/components/local/site-container";
import { SliderControls } from "@/components/local/slider-controls";
import { useSliderRail } from "@/components/local/use-slider-rail";

import type { CatalogTab } from "@/lib/catalog/products";

export function ProductTabs({ tabs }: { tabs: CatalogTab[] }) {
  const [activeTab, setActiveTab] = useState(tabs[0].id);
  const tab = tabs.find(item => item.id === activeTab) ?? tabs[0];
  const visibleProducts = tab.products;
  const { railRef, scroll, canPrevious, canNext } = useSliderRail(visibleProducts.length, activeTab);

  const moveTabFocus = (
    event: React.KeyboardEvent<HTMLButtonElement>,
    currentIndex: number,
  ) => {
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;

    event.preventDefault();
    const direction = event.key === "ArrowRight" ? 1 : -1;
    const nextIndex = (currentIndex + direction + tabs.length) % tabs.length;
    const nextTab = tabs[nextIndex];

    setActiveTab(nextTab.id);
    document.getElementById(`catalog-tab-${nextTab.id}`)?.focus();
  };

  return (
    <section
      className="overflow-hidden bg-white py-(--site-section-space) text-[#26251f]"
      aria-labelledby="signature-scarves-title"
    >
      <SiteContainer width="full">
        <header className="text-center">
          <h2
            id="signature-scarves-title"
            className="font-heading text-(length:--site-title-section) font-medium uppercase leading-tight tracking-[0.1em]"
          >
            Shop by collection
          </h2>
          <span
            aria-hidden="true"
            className="mx-auto mt-2.5 block h-0.5 w-8 bg-brand-gold"
          />
        </header>

        <div
          className="mt-3 flex flex-wrap items-center justify-center gap-x-1 sm:mt-4 sm:gap-x-1.5"
          role="tablist"
          aria-label="Shop by collection"
        >
          {tabs.map((tab, index) => (
            <button
              key={tab.id}
              id={`catalog-tab-${tab.id}`}
              type="button"
              role="tab"
              aria-selected={activeTab === tab.id}
              aria-controls="catalog-products-panel"
              tabIndex={activeTab === tab.id ? 0 : -1}
              className="group inline-flex min-h-11 cursor-pointer items-center rounded-full focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-brand-gold-ink lg:min-h-9"
              onClick={() => setActiveTab(tab.id)}
              onKeyDown={(event) => moveTabFocus(event, index)}
            >
              <span className="inline-flex min-h-8 items-center rounded-full border border-transparent px-2.5 text-(length:--site-text-control) font-medium leading-none whitespace-nowrap text-[#5e5b53] transition-colors duration-200 group-hover:bg-brand-gold-soft/65 group-hover:text-brand-gold-ink group-aria-selected:border-brand-gold-line group-aria-selected:bg-brand-gold-soft group-aria-selected:text-brand-gold-ink motion-reduce:transition-none sm:px-3">
                {tab.label}
              </span>
            </button>
          ))}
        </div>

        <div
          id="catalog-products-panel"
          role="tabpanel"
          aria-labelledby={`catalog-tab-${activeTab}`}
          className="relative mt-3 sm:mt-4"
        >
          <div
            key={activeTab}
            ref={railRef}
            className="grid snap-x snap-mandatory auto-cols-[84%] grid-flow-col gap-3 overflow-x-auto pb-1 scrollbar-none sm:auto-cols-[calc((100%-1rem)/2)] sm:gap-4 lg:auto-cols-[calc((100%-4.5rem)/4)] lg:gap-6 [&::-webkit-scrollbar]:hidden"
          >
            {visibleProducts.map((product) => (
              <div key={product.id} className="snap-start [content-visibility:auto] [contain-intrinsic-block-size:auto_28rem]">
                <CatalogProductCard
                  product={product}
                  imageSizes="(max-width: 639px) 84vw, (max-width: 1023px) 48vw, 24vw"
                />
              </div>
            ))}
          </div>

          <div className="mt-5 text-center">
            <Link prefetch={false} href={"/collections/" + tab.id} className="inline-flex min-h-11 items-center text-sm text-brand-gold-ink underline underline-offset-4">
              Shop {tab.label}
            </Link>
          </div>
          {visibleProducts.length > 1 ? (
            <SliderControls canPrevious={canPrevious} canNext={canNext} previousLabel="Show previous products" nextLabel="Show next products" onMove={scroll} sideFrom="lg" className={`mt-3 lg:absolute lg:inset-x-3 lg:top-[38%] lg:z-40 lg:mt-0 lg:-translate-y-1/2 ${!canPrevious && !canNext ? "invisible" : ""}`} />
          ) : null}
        </div>
      </SiteContainer>
    </section>
  );
}
