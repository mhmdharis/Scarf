import { deliveryPolicy, deliveryTime, exchangeWindow } from "./commerce/delivery";
import { fabricComparison } from "./catalog/buying-guides";

type HelpPage = {
  title: string;
  intro: string;
  sections: { title: string; text: string; slug?: string }[];
  action: { label: string; href: string };
};

export const helpPages: Record<string, HelpPage> = {
  "hijab-buying-guide": {
    title: "Hijab buying guide for Pakistan",
    intro: "Compare chiffon, Turkish Lawn and Crinkle Silk hijabs by drape, coverage and occasion. Learn how to check size, choose a shade and plan a gift.",
    sections: [
      ...fabricComparison,
      { title: "Measure a scarf you already reach for", text: "Lay it flat, without pulling. Write down its length and width in inches and measure any fringe separately. Put it on again and note how much you fold in at the hairline. A scarf that is long enough to wrap twice can still feel too narrow at the front." },
      { title: "Check coverage and colour together", text: "Look at one layer against both a light and a dark surface in daylight. Repeat with a fold where the fabric crosses your chest. If you need a close colour match, ask us for a side-by-side view of your two shortlisted shades and mention the outfit colour." },
      { title: "Choose a fastener for your wrap", slug: "hijab-pins", text: "Try the shape before adding a pin. If the edge shifts, an undercap can help. If the loose end moves, secure the overlapping layers at the shoulder. Choose a magnet if you prefer to avoid piercing the fabric." },
      { title: "Buying a gift", slug: "gift-sets", text: "For a coordinated outfit, the Black Elegance set includes a scarf, undercap and magnetic pin. A bouquet gives four hijabs in gift wrapping. To pick individual shades, add the empty gift box and your chosen pieces separately." },
    ],
    action: { label: "Find a scarf for your outfit", href: "/style-finder" },
  },
  shipping: {
    title: "Shipping & cash on delivery",
    intro: deliveryPolicy,
    sections: [
      { title: "When to expect your parcel", text: deliveryTime },
      { title: "Before you place your order", text: "Use a complete street address and a phone number the courier can reach. Include an apartment or floor number if it makes the address easier to find. If checkout can’t offer a delivery option for your address, send us your city and postcode so we can check." },
      { title: "Paying for your order", text: "Choose Cash on Delivery and pay the courier the final total on your order confirmation. Delivery is already included in that total." },
      { title: "Already placed an order?", text: "Save the order number from your confirmation page. If you need to correct an address or ask for an update, contact us with that number and the email used at checkout. We’ll check the order before confirming any changes." },
    ],
    action: { label: "Ask about delivery", href: "/pages/contact#contact-message" },
  },
  returns: {
    title: "Returns & exchanges",
    intro: `${exchangeWindow} Learn what to keep, which photos to send for damaged items and who pays for delivery.`,
    sections: [
      { title: "A different shade or style", text: "Keep the item unused, unwashed and in its original packaging with any tags attached. Exchanges depend on stock. For a change of preference, you cover the return and replacement delivery costs. We’ll confirm the charges before you send anything." },
      { title: "Wrong or damaged items", text: "Please keep the packaging and take clear photos of the item and the parcel label. Contact us as soon as possible so we can arrange a return or replacement. We cover delivery costs for confirmed errors or damage." },
      { title: "How to request an exchange", text: "Select Returns & exchanges on the contact form. Include your order number, item name, shade and reason. Tell us which replacement you prefer. Wait for our reply with the return address and instructions before sending the parcel. We’ll check the item when it arrives." },
    ],
    action: { label: "Ask about a return or exchange", href: "/pages/contact#contact-message" },
  },
  "care-guide": {
    title: "Hijab care guide",
    intro: "The care label on your scarf comes first. Use these tips for everyday handling and storage, and check with us if the label is missing or unclear.",
    sections: [
      { title: "Check the fabric before washing", text: "Follow the label for water temperature, detergent and drying. If hand-washing is permitted, wash separately the first time, handle the scarf gently and avoid wringing it. For a stubborn mark, check the label before using a stain treatment on the whole scarf." },
      { title: "Protect fine weaves and smooth finishes", text: "Keep chiffon and georgette away from rough zips, jewellery and sharp pins that can snag the weave. Before using an iron or steamer on satin or any delicate scarf, check the label and start with a small, less visible area." },
      { title: "Put it away dry", text: "Let a scarf dry completely before folding it. Store it in a clean, dry drawer, away from direct sunlight and anything that could catch the fabric. A loose fold or roll can help avoid sharp creases." },
    ],
    action: { label: "Ask about your scarf", href: "/pages/contact#contact-message" },
  },
  "privacy-policy": {
    title: "Privacy policy",
    intro: "Here’s what HS by Saman uses the information you provide for when you browse, order or contact us.",
    sections: [
      { title: "When you place an order", text: "We use the contact and delivery details you enter to manage your order, arrange delivery and answer order questions. Order records are managed in WooCommerce. Cash on Delivery orders do not require you to enter card details on this site." },
      { title: "When you message us", text: "We use your reply address and the details in your enquiry to respond. Messages submitted through the website form, when available, are saved in our WordPress inbox. If you contact us on Instagram, that conversation also takes place on Instagram." },
      { title: "When you review a product", text: "We use your email to manage reviews and check purchases. Approved reviews and ratings are public. We only display your first name if you choose to share it. Your review and any name you choose to display may appear in search results. Contact us if you want your name removed." },
      { title: "Social videos", text: "Opening a video loads a player from Instagram or TikTok. That platform receives your browser request and may use cookies according to its privacy settings." },
      { title: "Optional analytics", text: "If you allow analytics, we use Google Tag Manager and Google Analytics cookies to measure public page visits, product views, bag changes, checkout starts and confirmed orders. This includes product IDs, names, quantities, prices, the order ID, delivery charges and tax. We do not send your contact details, delivery address or order notes to Google Analytics. We save your choice in this browser. You can change it using Analytics settings at the bottom of a public page. You can shop with analytics turned off." },
      { title: "Cookies that keep shopping working", text: "The site uses cookies to keep your bag, show your order confirmation and, when customer accounts are available, keep you signed in. For questions about information connected to your order or message, use the contact page." },
    ],
    action: { label: "Contact us about privacy", href: "/pages/contact#contact-message" },
  },
  "terms-of-service": {
    title: "Terms of service",
    intro: "Review your item, shade, delivery address and total before placing an order with HS by Saman.",
    sections: [
      { title: "Product details and checkout", text: `Prices are shown in Pakistani rupees. ${deliveryPolicy} The same scarf can look different in photographs under different lighting or on another screen.` },
      { title: "Payment and order confirmation", text: "We offer Cash on Delivery. Save the order number shown after checkout. If anything in your confirmation looks wrong, contact us with that number so we can check the order and tell you what changes are possible." },
      { title: "Delivery, returns and exchanges", text: "Read the shipping and returns pages for the steps to follow. For an order-specific question or a return or exchange request, contact the team before arranging a shipment." },
    ],
    action: { label: "Contact us about an order", href: "/pages/contact#contact-message" },
  },
};
