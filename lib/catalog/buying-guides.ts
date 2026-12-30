export type Question = { question: string; answer: string };
type Guide = {
  title: string;
  tips: { title: string; text: string }[];
  questions: Question[];
  related: string[];
};

export const guidePath = "/pages/hijab-buying-guide";

export const fabricComparison = [
  { title: "Chiffon for a flowing drape", slug: "chiffon", text: "Choose chiffon if you like a light fold around the face and a long end over one shoulder. For a printed lawn suit, match the scarf to a small detail in the border. Ask to see a single layer against a contrasting background if coverage matters to you." },
  { title: "Turkish Lawn for warm days", slug: "turkish-lawn", text: "The soft, airy fabric works well for a commute or a day on campus. Try the fringe at the shoulder with a plain kurta, or fold it under a collar. If you wrap twice, compare the listed length with a scarf you already wear that way." },
  { title: "Crinkle Silk for visible texture", slug: "crinkle-silk", text: "A broad fold shows the ridges against a plain kameez. With embroidery around the neckline, draw the loose end behind the shoulder. For an evening event, compare the shade in warm indoor light as well as daylight." },
];

const guides: Record<string, Guide> = {
  all: {
    title: "How to choose a hijab online",
    tips: [
      { title: "Start with the outfit", text: "Pick a colour you can see in two outfits you already own. For a printed shirt, try a scarf in the colour of the piping. With a plain suit, try a deeper shade of the same colour." },
      { title: "Check the wrap", text: "Lay your favourite scarf flat and measure both edges. Length determines how much fabric reaches around the shoulder. Width matters if you fold the front edge or want more coverage across the chest." },
    ],
    questions: [
      { question: "Which fabric should I try first?", answer: "Try Turkish Lawn for an airy scarf with fringe, chiffon for soft flowing folds, or Crinkle Silk for a more pronounced texture." },
      { question: "Will the colour match my dress?", answer: "Check the shade comparison on the product page. For a close match, tell us the two shades you are considering and ask to see them together in daylight." },
      { question: "Does every scarf include a cap or pins?", answer: "A single hijab is sold on its own. The Black Elegance set includes a matching undercap and a magnetic pin." },
      { question: "Where can I check the size?", answer: "Look just above Quantity on the product page for the fabric, shade and size. If the size is missing, send us the product reference so we can check that piece." },
    ],
    related: ["chiffon", "turkish-lawn", "crinkle-silk", "accessories"],
  },
  chiffon: {
    title: "Choosing a chiffon hijab",
    tips: [
      { title: "Work with the fall of the fabric", text: "For a work shirt, fold the front edge once and draw one end under the collar. With a dress, leave that end longer so the chiffon falls in a soft line down the shoulder." },
      { title: "Compare two shades in daylight", text: "For a blush outfit, compare the pink in Dusty Rose with the browner base of Rose Brown. If your dupatta or kurta has a busy print, hold a plain scarf against the narrowest stripe of colour." },
    ],
    questions: [
      { question: "Can I wear chiffon in a single layer?", answer: "Coverage depends on the shade, light and what is underneath. Ask for a daylight view of the specific colour over a dark and a light surface. A second fold gives extra coverage at the front." },
      { question: "Do I need an undercap?", answer: "An undercap can help keep the front edge steady. Try one close to the scarf colour if you want the edge to blend in, or a contrasting band to frame the face." },
      { question: "How can I keep a fold in place?", answer: "Try a magnet where two layers overlap. If you use a pin, check its point for roughness first and avoid pulling the fabric tight." },
      { question: "How do I protect chiffon from snags?", answer: "Remove fasteners before taking the scarf off. Store it away from open zips and jewellery, and check its care label before applying heat." },
    ],
    related: ["turkish-lawn", "crinkle-silk", "hijab-pins"],
  },
  "turkish-lawn": {
    title: "Finding your Turkish Lawn wrap",
    tips: [
      { title: "Plan for a warm day", text: "For a loose everyday drape, start with one short end and bring the longer end across your shoulder. Keep the layers light at the neck. For a neater edge under a blazer, fold the fringe inside." },
      { title: "Use the width to adjust coverage", text: "If your scarf measures 72 × 34 inches, folding the long edge in by 4 inches leaves 30 inches of width. Try that fold on a scarf you own before choosing how much width you need." },
    ],
    questions: [
      { question: "Are all Turkish Lawn colours the same size?", answer: "Several colours, including Camel, are listed at 72 × 34 inches. Check the size on your selected colour. For a scarf without measurements, ask us to check the length and width." },
      { question: "How can I style the fringe with a printed suit?", answer: "Pick a shade from the print and leave one fringed end over a plain sleeve. Tuck the other end in to keep the pattern visible." },
      { question: "Which neutral should I choose?", answer: "Try Camel for a golden tone with cream or tan. For cooler outfits, compare it with Graphite Grey alongside the fabric you plan to wear." },
      { question: "How should I store a fringed scarf?", answer: "Let it dry completely, ease the fringe apart with your fingers and fold the ends inside so they cannot catch on a drawer handle." },
    ],
    related: ["chiffon", "crinkle-silk", "hijab-pins"],
  },
  "crinkle-silk": {
    title: "Styling a Crinkle Silk hijab for an occasion",
    tips: [
      { title: "Balance texture and embroidery", text: "Try a wide fold with a plain outfit so the crinkle stays visible. For a heavily embellished neckline, take both ends behind the shoulder and check that the fabric clears any beadwork." },
      { title: "Choose a shade for the venue", text: "Black gives a dark frame to a jewel-toned suit. Try Black Plum if you want a trace of purple. Compare both under light similar to the venue, especially for an evening wedding." },
    ],
    questions: [
      { question: "Does Crinkle Silk tell me the fibre content?", answer: "Crinkle Silk is the collection name. For a particular fibre requirement, ask us to check the composition label for the exact shade before ordering." },
      { question: "Will the crinkles affect how I measure it?", answer: "Lay the scarf flat and let the folds settle naturally. Measure edge to edge without stretching the texture, then compare it with a scarf you like to wrap." },
      { question: "Can I wear this for a daytime event?", answer: "Try a pale colour such as Pearl Grey with a plain kurta. Let one wide fold show at the shoulder and keep the fabric clear of earrings." },
      { question: "How do I keep the texture after wearing it?", answer: "Remove pins and roll the dry scarf loosely. Check the care label before using an iron or steamer, as pressing the ridges can flatten them." },
    ],
    related: ["chiffon", "turkish-lawn", "gift-sets"],
  },
  "hijab-pins": {
    title: "Choosing a fastener for your hijab",
    tips: [
      { title: "Decide where you need the hold", text: "Arrange the scarf first and see which fold slips. For a shoulder drape, bring the two layers together with a little slack so you can turn your head comfortably." },
      { title: "Look at the fabric", text: "A bulb pin passes through the layers. For a delicate scarf or a place where you want to avoid a pinhole, consider a magnetic fastener. Test the hold on a small fold before wearing it out." },
    ],
    questions: [
      { question: "How many pins come in the coloured pack?", answer: "The bulb pin set contains twelve pins. One pack is one item in your bag." },
      { question: "Can I choose twelve of the same colour?", answer: "The set is shown as an assortment. Ask us to check the current mix if you need a specific colour." },
      { question: "Which option includes a magnetic pin?", answer: "The Black Elegance set pairs a black magnetic pin with a black hijab and matching cap." },
      { question: "How should I put the pins away?", answer: "Remove them before washing the scarf, close each pin and keep the set together in a dry case." },
    ],
    related: ["accessories", "gift-sets", "chiffon"],
  },
  "gift-sets": {
    title: "Choosing a hijab gift",
    tips: [
      { title: "For someone starting a collection", text: "The Black Elegance set brings together three matching pieces for one look. Choose the four-hijab bouquet for someone who likes to rotate scarves between outfits." },
      { title: "For a gift in her favourite colours", text: "Choose individual scarves and add the empty ribboned box separately. Check the box capacity with us if you are adding several pieces. Review each line in your bag before checkout." },
    ],
    questions: [
      { question: "Does the gift box include a scarf?", answer: "The box price covers the packaging alone. Add each scarf or accessory you would like to give." },
      { question: "What comes in Black Elegance?", answer: "The three pieces are one black hijab, one black undercap and one black magnetic pin." },
      { question: "Can I choose the bouquet colours?", answer: "The bouquet contains four wrapped hijabs. Tell us your preferred colours and fabric before you order so we can check the available combination." },
      { question: "What if the gift is for a particular date?", answer: "Check the delivery estimate and share your city and event date with us before ordering. Allow time for courier delays, especially around Eid." },
    ],
    related: ["accessories", "turkish-lawn", "crinkle-silk"],
  },
  accessories: {
    title: "Building a hijab kit",
    tips: [
      { title: "For your own scarf", text: "Start with the fold you want to secure. An assortment of bulb pins gives you colour options at the shoulder. If you prefer a magnetic fastening and need a black cap and scarf too, look at Black Elegance." },
      { title: "For someone else", text: "Choose the bouquet for four gift-wrapped scarves, or put together your own selection with the empty box. Before ordering, check the quantity and included pieces on each product page." },
    ],
    questions: [
      { question: "What should I add to a single hijab?", answer: "For a wrap you already like, you may only need a fastener. If the edge moves at your hairline, try an undercap you already own before buying extras." },
      { question: "Can I get a cap with a scarf?", answer: "Black Elegance includes a matching cap, hijab and magnetic pin in one set." },
      { question: "Is a bouquet the same as a gift box?", answer: "The bouquet includes four hijabs arranged together. The separate gift box is empty so you can choose the contents." },
      { question: "How do I check the pack I selected?", answer: "Read the included pieces on the product page and check the pack quantity in your bag. Two packs of twelve bulb pins give you twenty-four pins." },
    ],
    related: ["hijab-pins", "gift-sets", "all"],
  },
};

export function collectionGuide(slug: string) {
  return Object.hasOwn(guides, slug) ? guides[slug] : undefined;
}
