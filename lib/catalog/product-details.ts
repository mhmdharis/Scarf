import type { CollectionProduct, Fabric } from "@/lib/catalog/collections";
import type { Question } from "@/lib/catalog/buying-guides";

const fabricStories: Record<Fabric, string> = {
  Other: "Check the photos and product details, or contact our team for help choosing an item.",
  Modal: "An understated finish for your everyday wardrobe. Style it in relaxed folds, pair it with your favourite neutrals, and make the look your own.",
  Chiffon: "A beautifully understated accent for everyday dressing and special plans alike. Let the folds frame your look, from tonal layers to a contrasting outfit.",
  "Turkish Lawn": "Let the fringed ends fall over one shoulder, or fold them under for a clean edge.",
  "Crinkle Silk": "Choose a fold that shows the crinkle texture. Try this colour with a plain top or layer it over a contrasting shade.",
  "Silk & satin": "A polished touch for your scarf collection. Pair this shade with a simple silhouette for an evening look, or make it the finishing detail of your everyday outfit.",
  Jersey: "A simple, versatile starting point for your everyday styling. Wear it with relaxed layers or a tailored outfit for a look that feels like you.",
  Georgette: "Give your outfit a little more expression. Style with a pared-back palette to let the scarf take centre stage, or layer with complementary tones.",
};

export function productStory(product: CollectionProduct) { return product.description || product.shortDescription || fabricStories[product.fabric]; }

// Use item-level evidence only. The February Crinkle Silk post gives two
// numbers without a unit, and the May Lawn measurement covers only that drop.
export function buyingQuestions(product: CollectionProduct): Question[] {
  const { sku, color, size, colorGroup } = product;
  if (!sku) return [];
  if (sku === "HS-PIN-BULB-12") return [
    { question: "How many pins will I receive?", answer: "One set contains twelve coloured bulb pins. Ask us to check the current assortment if you need a particular colour." },
    { question: "Will a bulb pin pierce my hijab?", answer: "Yes. Check the tip for rough edges and test a hidden fold first. If you want to avoid a pinhole, choose a magnetic fastener." },
  ];
  if (sku === "HS-GIFT-BOX") return [
    { question: "Is anything packed inside the box?", answer: "The ribboned box is sold empty. Add your chosen scarves and accessories separately and check that each appears in your bag." },
    { question: "How many pieces can I fit inside?", answer: "Fabric thickness affects the fit. Send us your list of pieces before ordering so we can check the space you need." },
  ];
  if (sku === "HS-SET-BLACK") return [
    { question: "Does the black set include three scarves?", answer: "You receive one black hijab, one black undercap and one black magnetic pin." },
    { question: "How do I use the three pieces together?", answer: "Put the cap on first, arrange the hijab over it and bring the two sides of the magnet together across the overlapping folds." },
  ];
  if (sku === "HS-GIFT-BOUQUET-4") return [
    { question: "Do I need to buy a gift box too?", answer: "The four scarves come arranged as a wrapped bouquet. The separate empty gift box is optional." },
    { question: "Can I request colours for a wedding?", answer: "Share the wedding palette and your preferred fabric before placing the order. Ask us to confirm all four shades for your date." },
  ];
  if (!color || color === "Original") return [];
  if (colorGroup === "hs-chiffon") return [
    { question: `How can I check the coverage of ${color} chiffon?`, answer: "Ask for a daylight view of one layer over a contrasting colour. For extra coverage, overlap the ends at the chest or wear a cap close to the scarf colour." },
    { question: "How do I keep the front fold steady?", answer: product.accordions?.details?.includes("textured surface for grip")
      ? "The textured finish helps the layers grip. Try a loose fold first, then add an undercap if the edge moves when you turn your head."
      : "Try a narrow fold over a fitted undercap. Bring the ends together loosely and secure the overlap with a magnet to avoid piercing the chiffon." },
  ];
  if (colorGroup === "hs-turkish-lawn") return [
    size ? { question: `What size is the ${color} Turkish Lawn hijab?`, answer: `This shade measures ${size}. Compare both edges with your favourite scarf laid flat, especially if you fold the long edge in.` }
      : { question: `How do I check the fit of ${color} Turkish Lawn?`, answer: "Measure the length and width of a scarf you already wear. Send us those measurements with this shade name so we can check the fit, including the fringe." },
    { question: "Can I wear it with the fringe hidden?", answer: "Yes. Turn the short ends inward and tuck one under the shoulder fold. For a looser summer wrap, let the other end fall down the back." },
  ];
  if (colorGroup === "hs-crinkle-silk") return [
    { question: `How will ${color} Crinkle Silk look in evening light?`, answer: "Light catches the raised folds differently from the flat areas. Ask to see the shade draped in warm indoor light as well as daylight before matching a wedding outfit." },
    { question: "What should I check before ordering a longer wrap?", answer: "Measure your usual scarf without stretching it and tell us how much length you need. Ask for the relaxed measurements of this shade and a label check if the fibre blend matters to you." },
  ];
  return [];
}

export function productGuide(product: CollectionProduct, catalog: CollectionProduct[]) {
  const summary = product.shortDescription?.trim();
  const story = product.description?.trim();
  if (!summary || !story || summary === story) return null;
  const paragraphs = story.split(/\n+/).map(line => line.trim()).filter(Boolean);
  // The Woo description ends with a heading and question/answer paragraphs.
  // Keep older snapshots usable and preserve unrecognised editorial copy.
  const marker = paragraphs.indexOf("Before you order");
  let questions = buyingQuestions(product);
  if (marker > 0 && marker < paragraphs.length - 1) {
    const lines = paragraphs.slice(marker + 1);
    if (lines.every(line => /^.+\?\s+\S/.test(line))) {
      questions = lines.map(line => {
        const end = line.indexOf("?") + 1;
        return { question: line.slice(0, end), answer: line.slice(end).trim() };
      });
      paragraphs.splice(marker);
    }
  }
  // Woo supplies a SKU, never an arbitrary destination. Only link to a published sibling.
  const alternative = product.compareSku && paragraphs.length > 1
    ? catalog.find(item => item.sku === product.compareSku && item.id !== product.id &&
        item.stockStatus === "in-stock" && item.colorGroup === product.colorGroup)
    : undefined;
  const comparison = alternative ? paragraphs.pop() : undefined;
  return { paragraphs, comparison, alternative, questions };
}

export function productCare(product: CollectionProduct) {
  if (product.accordions?.care) return product.accordions.care;
  switch (product.fabric) {
    case "Chiffon": return "Remove pins before washing and keep the chiffon away from rough zips and jewellery. Check the care label before steaming or ironing.";
    case "Turkish Lawn": return "Check the care label before washing. Gently separate the fringe with your fingers and let the scarf dry completely before folding it.";
    case "Crinkle Silk": return "Keep the crinkled texture by rolling the dry scarf loosely for storage. Check the care label before applying heat or steam.";
    default: return "Follow the care label supplied with your item. Check the washing and ironing instructions before using heat.";
  }
}

export function relatedProducts(product: CollectionProduct, catalog: CollectionProduct[]) {
  const relevance = (item: CollectionProduct) =>
    Number(item.fabric === product.fabric) * 2 + Number(!!product.shade && item.shade === product.shade);
  return catalog.filter((item) => item.id !== product.id && item.stockStatus === "in-stock" &&
      (!product.compareSku || product.compareSku !== item.sku))
    .sort((a, b) => relevance(b) - relevance(a))
    .slice(0, 4);
}
export function productEnquiry(product: CollectionProduct, quantity: number, url: string) {
  return `Hello HS by Saman! I'd like to ask about ${product.name}.\nShade: ${product.color}\nQuantity: ${quantity}\n${url}\nPlease confirm availability, dimensions and delivery details. Thank you!`;
}
