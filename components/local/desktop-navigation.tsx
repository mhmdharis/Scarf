import Image from "next/image";
import Link from "next/link";
import { ChevronDown } from "lucide-react";

import { SiteContainer } from "@/components/local/site-container";
import { visibleNavigation, type NavigationMenu } from "@/lib/navigation";

type DesktopNavigationProps = { available: string[];
  activeMenu: NavigationMenu["id"] | null;
  onActiveMenuChange: (menu: NavigationMenu["id"] | null) => void;
};

export function DesktopNavigation({ available, activeMenu, onActiveMenuChange }: DesktopNavigationProps) {
  const { navigationMenus, primaryNavigation } = visibleNavigation(available);
  const selectedMenu = navigationMenus.find((menu) => menu.id === activeMenu);

  return (
    <>
      <nav aria-label="Main navigation" className="hidden h-full items-stretch justify-center lg:flex">
        <ul className="flex h-full items-stretch xl:gap-3">
          {primaryNavigation.map((item) => (
            <li
              key={item.label}
              className="relative flex h-full items-stretch"
              onPointerEnter={event => { if (event.pointerType === "mouse" && !item.menuId) onActiveMenuChange(null); }}
            >
              {item.menuId ? (
                <div className="flex items-stretch">
                  <Link prefetch={false} href={item.href} onMouseEnter={() => onActiveMenuChange(item.menuId ?? null)} onClick={() => onActiveMenuChange(null)}
                    onFocus={() => onActiveMenuChange(null)}
                    className="flex items-center pl-2 text-(length:--site-text-control) font-medium uppercase tracking-[0.09em] hover:text-brand-gold-ink">
                    {item.label}
                  </Link>
                  <button
                    type="button"
                    aria-expanded={activeMenu === item.menuId}
                    aria-controls={activeMenu === item.menuId ? `desktop-menu-${item.menuId}` : undefined}
                    aria-label={item.label + " menu"}
                    onClick={() => onActiveMenuChange(activeMenu === item.menuId ? null : item.menuId ?? null)}
                    onKeyDown={event => {
                      if (event.key === "ArrowDown") {
                        event.preventDefault();
                        onActiveMenuChange(item.menuId ?? null);
                        requestAnimationFrame(() => document.querySelector<HTMLElement>(`#desktop-menu-${item.menuId} a`)?.focus());
                      }
                    }}
                    className="flex min-w-8 items-center justify-center hover:text-brand-gold-ink">
                    <ChevronDown aria-hidden="true" className={`size-4 transition-transform ${activeMenu === item.menuId ? "rotate-180" : ""}`} strokeWidth={1.4} />
                  </button>
                </div>
              ) : (
                <Link prefetch={false}
                  href={item.href}
                  onFocus={() => onActiveMenuChange(null)}
                  className={`relative flex h-full items-center px-1.5 text-(length:--site-text-control) font-medium uppercase tracking-[0.09em] after:absolute after:inset-x-1.5 after:bottom-4 after:h-px after:origin-left after:scale-x-0 after:bg-brand-gold after:transition-transform hover:after:scale-x-100 xl:px-3.5 xl:after:inset-x-3.5 ${item.accent ? "text-[#b2332d]" : "text-[#37352f]"}`}
                >
                  {item.label}
                </Link>
              )}
            </li>
          ))}
        </ul>
      </nav>

      {selectedMenu ? (
        <div id={`desktop-menu-${selectedMenu.id}`} className="absolute inset-x-0 top-full hidden border-t border-[#e9e6e0] bg-white shadow-[0_18px_45px_rgba(38,37,33,0.1)] lg:block">
          <SiteContainer width="full" className="grid max-h-[calc(100dvh-7.25rem)] grid-cols-[minmax(250px,0.85fr)_minmax(0,2.15fr)] gap-9 overflow-y-auto py-7 xl:gap-14 xl:py-8">
            <div className="grid content-start gap-8 border-r border-[#ebe8e2] pr-8 xl:grid-cols-2 xl:gap-10 xl:pr-12">
              {selectedMenu.groups.map((group) => (
                <div key={group.label}>
                  <p className="text-(length:--site-text-label) font-medium uppercase tracking-[0.15em] text-[#655e52]">{group.label}</p>
                  <ul className="mt-4 space-y-2.5">
                    {group.links.map((link) => (
                      <li key={link.label}>
                        <Link prefetch={false} href={link.href} onClick={() => onActiveMenuChange(null)} className="inline-flex font-paragraph text-[0.95rem] text-[#2f2d28] transition-colors hover:text-brand-gold-ink">
                          {link.label}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-3 gap-3.5 xl:gap-5">
              {selectedMenu.promos.map((promo) => (
                <Link prefetch={false} key={promo.label} href={promo.href} onClick={() => onActiveMenuChange(null)} className="image-hover-trigger relative aspect-[6/5] max-h-96 overflow-hidden bg-[#e9e5df] text-white">
                  <Image src={promo.image} alt={promo.imageAlt} fill sizes="24vw" className="image-hover-zoom object-cover [--image-hover-scale:1.035]" />
                  <span className="absolute inset-0 bg-gradient-to-t from-black/55 via-black/5 to-transparent" />
                  <span className="absolute inset-x-0 bottom-0 p-4 xl:p-5">
                    {promo.eyebrow ? <span className="block text-(length:--site-text-label) font-medium uppercase tracking-[0.16em] text-white/80">{promo.eyebrow}</span> : null}
                    <span className="mt-1 block text-lg font-medium leading-tight xl:text-xl">{promo.label}</span>
                    <span className="mt-3 inline-block border-b border-white pb-0.5 text-(length:--site-text-label) font-medium uppercase tracking-[0.14em]">Explore</span>
                  </span>
                </Link>
              ))}
            </div>
          </SiteContainer>
        </div>
      ) : null}
    </>
  );
}
