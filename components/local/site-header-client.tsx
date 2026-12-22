"use client";

import Link from "next/link";
import { Menu, Search, UserRound, X } from "lucide-react";
import { CartBagLink } from "@/components/local/cart/cart-bag-link";
import { useCallback, useEffect, useRef, useState } from "react";

import { BrandLogo } from "@/components/local/brand-logo";
import { DesktopNavigation } from "@/components/local/desktop-navigation";
import { MobileNavigation } from "@/components/local/mobile-navigation";
import { SiteContainer } from "@/components/local/site-container";
import { StorePreferences } from "@/components/local/store-preferences";
import type { NavigationMenu } from "@/lib/navigation";

const iconButtonClass =
  "site-icon-control text-[#262521] hover:bg-brand-gold-soft hover:text-brand-gold-ink";

export function SiteHeaderClient({ available, account }: { available: string[]; account: boolean }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [desktopMenu, setDesktopMenu] = useState<NavigationMenu["id"] | null>(null);

  const searchTrigger = useRef<HTMLButtonElement>(null);
  const menuTrigger = useRef<HTMLButtonElement>(null);
  const closeMobileMenu = useCallback(() => {
    setMenuOpen(false);
    menuTrigger.current?.focus();
  }, []);

  useEffect(() => {
    if (!desktopMenu && !searchOpen) return;

    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      if (searchOpen) searchTrigger.current?.focus();
      if (desktopMenu) document.querySelector<HTMLElement>(`[aria-controls="desktop-menu-${desktopMenu}"]`)?.focus();
      setDesktopMenu(null);
      setSearchOpen(false);
    };

    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [desktopMenu, searchOpen]);

  return (
    <header
      className="sticky top-0 z-50 w-full bg-white font-heading text-[#262521] shadow-[0_1px_0_rgba(35,33,29,0.09)] [&_a]:focus-visible:outline-none [&_a]:focus-visible:ring-1 [&_a]:focus-visible:ring-brand-gold-ink [&_a]:focus-visible:ring-offset-2 [&_button]:cursor-pointer"
      onMouseLeave={() => setDesktopMenu(null)}
    >
      <div className="border-b border-brand-gold-line bg-brand-gold-soft text-(length:--site-text-label) font-medium tracking-[0.08em] text-[#4d4a44]">
        <SiteContainer width="full" className="flex min-h-(--site-announcement-row) items-center justify-center sm:justify-between">
          <StorePreferences />
          <p className="font-paragraph text-(length:--site-text-label) tracking-[0.035em]">
            Cash on delivery available in Pakistan
          </p>
        </SiteContainer>
      </div>

      <SiteContainer width="full" className="grid min-h-(--site-header-row) grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center">
        <div className="flex items-center justify-start lg:hidden">
          <button
            type="button"
            className={iconButtonClass}
            onClick={() => {
              setSearchOpen(false);
              setMenuOpen(true);
            }}
            ref={menuTrigger}
            aria-label="Open navigation menu"
            aria-expanded={menuOpen}
          >
            <Menu aria-hidden="true" className="size-[1.3rem]" strokeWidth={1.45} />
          </button>
        </div>

        <div className="hidden min-w-0 justify-self-start lg:block"><BrandLogo /></div>
        <div className="min-w-0 justify-self-center lg:hidden"><BrandLogo /></div>

        <DesktopNavigation available={available} activeMenu={desktopMenu} onActiveMenuChange={menu => { if (menu) setSearchOpen(false); setDesktopMenu(menu); }} />

        <div className="flex items-center justify-end lg:gap-0.5" onFocus={() => setDesktopMenu(null)}>
          <span className="hidden lg:block">
            <button
              type="button"
              className={iconButtonClass}
              onClick={() => {
                setDesktopMenu(null);
                setSearchOpen((open) => !open);
              }}
              ref={searchTrigger}
              aria-label={searchOpen ? "Close search" : "Open search"}
              aria-expanded={searchOpen}
            >
              {searchOpen ? <X aria-hidden="true" className="size-[1.15rem]" strokeWidth={1.45} /> : <Search aria-hidden="true" className="size-[1.15rem]" strokeWidth={1.45} />}
            </button>
          </span>
          {account && <span className="hidden lg:block">
            <Link href="/account" prefetch={false} className={iconButtonClass} aria-label="My Account"><UserRound aria-hidden="true" className="size-4" /></Link>
          </span>}
          <CartBagLink className={iconButtonClass} />
        </div>
      </SiteContainer>

      {searchOpen && <div className="absolute inset-x-0 top-full border-t border-[#ece9e4] bg-white shadow-lg">
        <SiteContainer>
          <form action="/collections/all" className="flex min-h-16 items-center gap-3 py-2" role="search">
            <label htmlFor="site-search" className="sr-only">Search scarves and accessories</label>
            <input id="site-search" name="q" type="search" autoFocus maxLength={100} autoComplete="off"
              placeholder="Search scarves and accessories" className="h-11 min-w-0 flex-1 border-b border-[#817d75] bg-transparent text-base" />
            <button className="min-h-11 rounded bg-brand-gold-ink px-5 text-sm text-white" type="submit">Search</button>
          </form>
        </SiteContainer>
      </div>}

      {menuOpen ? <MobileNavigation account={account} available={available} onClose={closeMobileMenu} /> : null}
    </header>
  );
}
