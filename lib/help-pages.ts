type HelpPage = {
  title: string;
  intro: string;
  sections: { title: string; text: string }[];
  action: { label: string; href: string };
};

export const helpPages: Record<string, HelpPage> = {
  shipping: {
    title: "Shipping & cash on delivery",
    intro: "Delivery availability and charges depend on your address. If you’d like us to check before you order, send us your city and postcode.",
    sections: [
      { title: "Before you place your order", text: "Use a complete street address and a phone number the courier can reach. Include an apartment or floor number if it makes the address easier to find. If checkout can’t offer a delivery option for your address, send us your city and postcode so we can check." },
      { title: "Paying for your order", text: "We offer Cash on Delivery. Your order confirmation includes the total, including any delivery charge applied to the order." },
      { title: "Already placed an order?", text: "Save the order number from your confirmation page. If you need to correct an address or ask for an update, contact us with that number and the email used at checkout. We’ll check the order before confirming any changes." },
    ],
    action: { label: "Ask about delivery", href: "/pages/contact#contact-message" },
  },
  returns: {
    title: "Returns & exchanges",
    intro: "If a scarf arrives damaged, you receive the wrong item, or you want to ask about an exchange, tell us what happened so we can check your order.",
    sections: [
      { title: "Start with your order number", text: "Choose Returns & exchanges on the contact form. Include your order number, the scarf name and shade, and a short description of the issue. If something arrived damaged, keep the item and packaging so you can share photos if we ask for them." },
      { title: "Check before sending anything back", text: "Wait for the team to confirm the available options and the correct return instructions before posting a parcel. If you’re considering another shade, tell us which one so we can check its availability." },
      { title: "Questions before buying", text: "If your purchase depends on being able to return or exchange it, ask us to confirm eligibility, any applicable time limit and delivery costs before you order." },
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
      { title: "Social videos", text: "Opening a video loads a player from Instagram or TikTok. That platform receives your browser request and may use cookies according to its privacy settings." },
      { title: "Cookies that keep shopping working", text: "The site uses cookies to keep your bag, show your order confirmation and, when customer accounts are available, keep you signed in. For questions about information connected to your order or message, use the contact page." },
    ],
    action: { label: "Contact us about privacy", href: "/pages/contact#contact-message" },
  },
  "terms-of-service": {
    title: "Terms of service",
    intro: "Review your item, shade, delivery address and total before placing an order with HS by Saman.",
    sections: [
      { title: "Product details and checkout", text: "Prices are shown in Pakistani rupees. Delivery charges depend on your address. The same scarf can look different in photographs under different lighting or on another screen." },
      { title: "Payment and order confirmation", text: "We offer Cash on Delivery. Save the order number shown after checkout. If anything in your confirmation looks wrong, contact us with that number so we can check the order and tell you what changes are possible." },
      { title: "Delivery, returns and exchanges", text: "Read the shipping and returns pages for the steps to follow. For an order-specific question or a return or exchange request, contact the team before arranging a shipment." },
    ],
    action: { label: "Contact us about an order", href: "/pages/contact#contact-message" },
  },
};
