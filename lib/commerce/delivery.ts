// Keep the displayed estimate in sync with WooCommerce's Pakistan flat rate.
export const deliveryRupees = 250;
export const deliveryLabel = `Rs. ${deliveryRupees}`;
export const deliveryPolicy = `Delivery across Pakistan costs ${deliveryLabel} per order, regardless of the number of items.`;
const handling = { min: 1, max: 2 };
const transit = { min: 2, max: 5 };
const exchangeDays = 7;
export const deliveryTime = `Allow ${handling.min + transit.min}–${handling.max + transit.max} working days after order confirmation. We pack and dispatch your order in ${handling.min}–${handling.max} working days. Courier delivery takes another ${transit.min}–${transit.max} working days. Remote areas, holidays and courier delays may take longer.`;
export const exchangeWindow = `Contact us within ${exchangeDays} days of delivery to request an exchange.`;
export const pakistanDelivery = { fee: deliveryRupees, estimate: deliveryTime, handling, transit, exchangeDays };

// These codes are the region identifiers accepted by the WooCommerce Store API.
export const pakistanRegions = [
  ["JK", "Azad Jammu and Kashmir"],
  ["BA", "Balochistan"],
  ["TA", "Former FATA"],
  ["GB", "Gilgit-Baltistan"],
  ["IS", "Islamabad Capital Territory"],
  ["KP", "Khyber Pakhtunkhwa"],
  ["PB", "Punjab"],
  ["SD", "Sindh"],
] as const;

type DeliveryTotals = {
  total_price: string;
  total_shipping: string | null;
  currency_code: string;
  currency_minor_unit: number;
};

// WooCommerce may already include shipping after a previous address check.
// Work only in minor units. This estimate never sets the price of an order.
export function estimatePakistanDelivery(totals: DeliveryTotals) {
  const shipping = deliveryRupees * 10 ** totals.currency_minor_unit;
  const total = Number(totals.total_price) - Number(totals.total_shipping) + shipping;
  if (totals.currency_code !== "PKR" || !Number.isSafeInteger(total) || total < shipping) return null;
  return { shipping, total };
}

export function hasPakistanDelivery(totals: DeliveryTotals) {
  const estimate = estimatePakistanDelivery(totals);
  return estimate !== null && Number(totals.total_shipping) === estimate.shipping;
}
