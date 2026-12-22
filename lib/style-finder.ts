export const styleFinderPath = "/style-finder";

export const styleQuestions = [
  {
    id: "occasion",
    title: "What are you dressing for?",
    options: [
      { id: "everyday", label: "Everyday wear", detail: "Errands, classes and slow weekends" },
      { id: "work", label: "Work or meetings", detail: "A polished look for busy days" },
      { id: "occasion", label: "A special occasion", detail: "Dinners, weddings and celebrations" },
    ],
  },
  {
    id: "palette",
    title: "Which colours feel like you?",
    options: [
      { id: "neutral", label: "Quiet neutrals", detail: "Ivory, cocoa and warm beige", swatches: ["#efe5d9", "#9b765d", "#5e4638"] },
      { id: "soft", label: "Soft colour", detail: "Dusty rose, sage and cream", swatches: ["#c89895", "#a1a98c", "#f1e9da"] },
      { id: "bold", label: "Rich and expressive", detail: "Midnight, terracotta and deep brown", swatches: ["#30364c", "#b66d57", "#574031"] },
    ],
  },
  {
    id: "feel",
    title: "How should your hijab feel?",
    options: [
      { id: "soft", label: "Soft and easy", detail: "Comfortable drape for everyday styling" },
      { id: "airy", label: "Light and airy", detail: "A delicate layer with more movement" },
      { id: "smooth", label: "Smooth with a sheen", detail: "A fluid finish that catches the light" },
    ],
  },
] as const;

type StyleQuestion = (typeof styleQuestions)[number];

export type StyleAnswers = {
  [Question in StyleQuestion as Question["id"]]: Question["options"][number]["id"];
};

export function readStyleAnswers(values: Record<string, string | string[] | undefined>): StyleAnswers | null {
  const occasion = styleQuestions[0].options.find(({ id }) => id === values.occasion)?.id;
  const palette = styleQuestions[1].options.find(({ id }) => id === values.palette)?.id;
  const feel = styleQuestions[2].options.find(({ id }) => id === values.feel)?.id;

  return occasion && palette && feel ? { occasion, palette, feel } : null;
}

export function styleResultPath(answers: StyleAnswers) {
  return `${styleFinderPath}?${new URLSearchParams(answers)}`;
}

type StyleProduct = Pick<import("./catalog/collections").CollectionProduct,
  "name" | "images" | "stockStatus" | "fabric" | "color" | "slug" | "commerce">;

const fabrics = [
  { fabric: "Turkish Lawn", feel: "soft", slug: "turkish-lawn" },
  { fabric: "Chiffon", feel: "airy", slug: "chiffon" },
  { fabric: "Crinkle Silk", feel: "smooth", slug: "crinkle-silk" },
] as const;

const palettes = {
  neutral: /ivory|beige|cocoa|camel|stone|taupe|brown|grey|white/i,
  soft: /pistachio|dusty|blush|sage|peach|petal|mint|lilac|mauve|powder|ice blue/i,
  bold: /midnight|forest|plum|ruby|indigo|black|cobalt|ink blue|garnet|emerald/i,
};

const preferences = {
  everyday: /pistachio|ivory|beige|forest|green/i,
  work: /cocoa|navy|grey|taupe|black|blue/i,
  occasion: /rose|plum|mauve|pearl|ruby|garnet/i,
};

// Resolve recommendations against the current Woo catalog on the server.
// Send only one product per fabric, palette and occasion to the quiz.
export function styleMatches(products: StyleProduct[]) {
  const result: Partial<Record<string, {
    name: string; image: string; imageAlt: string; href: string;
    collection: { label: string; href: string };
  }>> = {};
  const stock = products.filter(p => p.stockStatus === "in-stock" &&
    p.commerce?.purchasable !== false && p.images[0]?.src && !p.images[0].src.endsWith("product-placeholder.svg"));
  for (const { fabric, feel, slug } of fabrics) {
    const options = stock.filter(p => p.fabric === fabric);
    for (const { id: palette } of styleQuestions[1].options) {
      const matches = options.filter(p => palettes[palette].test(p.color));
      for (const { id: occasion } of styleQuestions[0].options) {
        const item = matches.find(p => preferences[occasion].test(p.color)) ?? matches[0];
        if (item) result[styleResultPath({ occasion, palette, feel })] = {
          name: item.name, image: item.images[0].src, imageAlt: item.images[0].alt || item.name,
          href: "/products/" + encodeURIComponent(item.slug),
          collection: { label: "Explore " + fabric, href: "/collections/" + slug },
        };
      }
    }
  }
  return result;
}

export type StyleMatches = ReturnType<typeof styleMatches>;

const occasionTips = {
  everyday: "Keep the drape loose and bring one end over your shoulder.",
  work: "Try a clean fold at the face and tuck the longer end under your outer layer.",
  occasion: "Let one end fall naturally to show off the drape.",
} satisfies Record<StyleAnswers["occasion"], string>;

const paletteTips = {
  neutral: "Build the outfit around cream, warm beige or cocoa.",
  soft: "Bring in dusty rose or sage with a top or an accessory.",
  bold: "Pair deep navy or terracotta with a simple, solid base.",
} satisfies Record<StyleAnswers["palette"], string>;

export function getStyleResult(answers: StyleAnswers, matches: StyleMatches) {
  const { occasion, palette, feel } = answers;
  const look = matches[styleResultPath({ occasion, palette, feel })];
  return {
    ...(look ?? {
      name: "Your styling guide", image: "/images/footer-scarf-still-life.png",
      imageAlt: "Scarves in soft, neutral shades", href: null,
      collection: { label: "Browse available products", href: "/collections/all" },
    }),
    tip: occasionTips[occasion] + " " + paletteTips[palette],
  };
}
