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

type Look = {
  name: string;
  image: string;
  imageAlt: string;
  collection: { label: string; href: string };
  occasions: StyleAnswers["occasion"][];
  palette: StyleAnswers["palette"];
  feel: StyleAnswers["feel"];
};

const looks: Look[] = [
  {
    name: "Cocoa Modal",
    image: "/images/products/cocoa-modal-hijab.png",
    imageAlt: "Cocoa brown modal hijab",
    collection: { label: "Explore Turkish lawn", href: "/collections/turkish-lawn" },
    occasions: ["everyday", "work"],
    palette: "neutral",
    feel: "soft",
  },
  {
    name: "Pistachio Modal",
    image: "/images/products/pistachio-modal-hijab.png",
    imageAlt: "Soft pistachio modal hijab",
    collection: { label: "Explore Turkish lawn", href: "/collections/turkish-lawn" },
    occasions: ["everyday", "work"],
    palette: "soft",
    feel: "soft",
  },
  {
    name: "Midnight Jersey",
    image: "/images/products/midnight-jersey-hijab.png",
    imageAlt: "Deep midnight blue jersey hijab",
    collection: { label: "Explore chiffon", href: "/collections/chiffon" },
    occasions: ["everyday", "work"],
    palette: "bold",
    feel: "soft",
  },
  {
    name: "Ivory Chiffon",
    image: "/images/products/ivory-chiffon-hijab.png",
    imageAlt: "Light ivory chiffon hijab",
    collection: { label: "Shop Chiffon", href: "/collections/chiffon" },
    occasions: ["everyday", "occasion"],
    palette: "neutral",
    feel: "airy",
  },
  {
    name: "Black Crinkle Chiffon",
    image: "/images/products/black-crinkle-chiffon.png",
    imageAlt: "Black crinkle chiffon hijab",
    collection: { label: "Shop Chiffon", href: "/collections/chiffon" },
    occasions: ["work", "occasion"],
    palette: "bold",
    feel: "airy",
  },
  {
    name: "Rose Satin",
    image: "/images/products/rose-satin-hijab.png",
    imageAlt: "Muted rose satin hijab",
    collection: { label: "Explore crinkle silk", href: "/collections/crinkle-silk" },
    occasions: ["work", "occasion"],
    palette: "soft",
    feel: "smooth",
  },
  {
    name: "Terracotta Botanical Silk",
    image: "/images/products/terracotta-botanical-silk.png",
    imageAlt: "Terracotta silk hijab with a botanical print",
    collection: { label: "Explore crinkle silk", href: "/collections/crinkle-silk" },
    occasions: ["occasion"],
    palette: "bold",
    feel: "smooth",
  },
];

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

export function getStyleResult(answers: StyleAnswers) {
  const [first, ...alternatives] = looks;
  const score = (look: Look) =>
    (look.feel === answers.feel ? 4 : 0) +
    (look.palette === answers.palette ? 2 : 0) +
    (look.occasions.includes(answers.occasion) ? 1 : 0);
  const look = alternatives.reduce((best, candidate) => score(candidate) > score(best) ? candidate : best, first);

  return { ...look, tip: `${occasionTips[answers.occasion]} ${paletteTips[answers.palette]}` };
}
