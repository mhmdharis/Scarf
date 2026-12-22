import { lookbooks } from "./lookbooks";
import { styleFinderPath } from "./style-finder";

export type NavigationLink = { label: string; href: string };

export type NavigationPromo = NavigationLink & {
  image: string;
  imageAlt: string;
  eyebrow?: string;
};

export type NavigationMenu = {
  id: "shop" | "lookbooks";
  label: string;
  href: string;
  groups: Array<{ label: string; links: NavigationLink[] }>;
  promos: NavigationPromo[];
};

export type PrimaryNavigationItem = NavigationLink & {
  accent?: boolean;
  menuId?: NavigationMenu["id"];
};

export const navigationMenus: NavigationMenu[] = [
  {
    id: "shop",
    label: "Shop",
    href: "/collections/all",
    groups: [
      {
        label: "Discover",
        links: [
          { label: "Shop all", href: "/collections/all" },
          { label: "Find your style", href: styleFinderPath },
          { label: "New in", href: "/collections/new-in" },
          { label: "Best sellers", href: "/collections/best-sellers" },
          { label: "Sale", href: "/collections/sale" },
        ],
      },
      {
        label: "Shop by fabric",
        links: [
          { label: "Chiffon", href: "/collections/chiffon" },
          { label: "Modal", href: "/collections/modal" },
          { label: "Turkish lawn", href: "/collections/turkish-lawn" },
          { label: "Crinkle silk", href: "/collections/crinkle-silk" },
          { label: "Jersey", href: "/collections/jersey" },
        ],
      },
      {
        label: "Accessories",
        links: [
          { label: "Shop accessories", href: "/collections/accessories" },
          { label: "Hijab pins", href: "/collections/hijab-pins" },
          { label: "Hijab magnets", href: "/collections/hijab-magnets" },
          { label: "Brooches & clips", href: "/collections/brooches-clips" },
          { label: "Undercaps", href: "/collections/undercaps" },
          { label: "Hijab tape", href: "/collections/hijab-tape" },
          { label: "Gift sets & boxes", href: "/collections/gift-sets" },
        ],
      },
    ],
    promos: [
      {
        label: "Shop chiffon",
        href: "/collections/chiffon",
        image: "/images/products/ivory-chiffon-hijab.png",
        imageAlt: "An ivory chiffon hijab",
        eyebrow: "Everyday layers",
      },
      ...lookbooks.slice(1).map(({ slug, title, image, imageAlt }) => ({
        label: title, href: "/pages/" + slug, image, imageAlt, eyebrow: "Styling ideas",
      })),
    ],
  },
  {
    id: "lookbooks",
    label: "Lookbooks",
    href: "/pages/lookbooks",
    groups: [{
      label: "Curated edits",
      links: [
        { label: "All lookbooks", href: "/pages/lookbooks" },
        ...lookbooks.map(({ slug, title }) => ({ label: title, href: `/pages/${slug}` })),
      ],
    }],
    promos: lookbooks.map(({ slug, title, image, imageAlt }) => ({ label: title, href: `/pages/${slug}`, image, imageAlt })),
  },
];

export const primaryNavigation: PrimaryNavigationItem[] = [
  { label: "Shop", href: "/collections/all", menuId: "shop" },
  { label: "Lookbooks", href: "/pages/lookbooks", menuId: "lookbooks" },
  { label: "Style Finder", href: styleFinderPath },
  { label: "Our story", href: "/pages/our-story" },
  { label: "Contact", href: "/pages/contact" },
  { label: "Gifts", href: "/collections/gift-sets", accent: true },
];

export function visibleNavigation(available: string[]) {
  const visible = ({ href }: NavigationLink) => !href.startsWith("/collections/") || available.includes(href);
  return {
    primaryNavigation: primaryNavigation.filter(visible),
    navigationMenus: navigationMenus.map(menu => ({
      ...menu,
      groups: menu.groups.map(group => ({ ...group, links: group.links.filter(visible) })).filter(group => group.links.length),
      promos: menu.promos.filter(visible),
    })),
  };
}
