import type { CollectionProduct, Fabric } from "@/lib/catalog/collections";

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

export function productGuide(product: CollectionProduct, catalog: CollectionProduct[]) {
  const summary = product.shortDescription?.trim();
  const story = product.description?.trim();
  if (!summary || !story || summary === story) return null;
  const paragraphs = story.split(/\n+/).map(line => line.trim()).filter(Boolean);
  // Woo supplies a SKU, never an arbitrary destination. Only link to a published sibling.
  const alternative = product.compareSku && paragraphs.length > 1
    ? catalog.find(item => item.sku === product.compareSku && item.id !== product.id &&
        item.stockStatus === "in-stock" && item.colorGroup === product.colorGroup)
    : undefined;
  const comparison = alternative ? paragraphs.pop() : undefined;
  return { paragraphs, comparison, alternative };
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
