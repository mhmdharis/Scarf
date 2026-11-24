export type NavigationLink = { label: string; href: string };

export type NavigationPromo = NavigationLink & {
  image: string;
  imageAlt: string;
  eyebrow?: string;
};

export type NavigationMenu = {
  id: "shop";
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
          { label: "New in", href: "/collections/new-in" },
          { label: "Best sellers", href: "/collections/best-sellers" },
        ],
      },
      {
        label: "Shop by fabric",
        links: [
          { label: "Chiffon", href: "/collections/chiffon" },
          { label: "Modal", href: "/collections/modal" },
          { label: "Silk", href: "/collections/silk" },
          { label: "Jersey", href: "/collections/jersey" },
        ],
      },
    ],
    promos: [
      {
        label: "New arrivals",
        href: "/collections/new-in",
        image: "/images/products/rose-satin-hijab.png",
        imageAlt: "Woman wearing a muted rose satin hijab",
        eyebrow: "Freshly added",
      },
      {
        label: "Best sellers",
        href: "/collections/best-sellers",
        image: "/images/products/pistachio-modal-hijab.png",
        imageAlt: "Woman wearing a pistachio modal hijab",
        eyebrow: "Most loved",
      },
      {
        label: "Occasion edit",
        href: "/collections/occasion",
        image: "/images/products/terracotta-botanical-silk.png",
        imageAlt: "Woman wearing a terracotta botanical silk hijab",
        eyebrow: "Dress-up moments",
      },
    ],
  },
];

export const primaryNavigation: PrimaryNavigationItem[] = [
  { label: "Shop", href: "/collections/all", menuId: "shop" },
  { label: "Our story", href: "/pages/our-story" },
  { label: "Contact", href: "/pages/contact" },
];
