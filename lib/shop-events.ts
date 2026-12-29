import type { CartLine, CartSummary } from "./commerce/cart-types";

type Item = { item_id: string; item_name: string; item_brand: string; quantity: number; price: number };
export type ShopEvent = {
  event: "view_item" | "view_cart" | "add_to_cart" | "remove_from_cart" | "begin_checkout" | "purchase";
  ecommerce: {
    currency: "PKR"; value: number; items: Item[];
    transaction_id?: string; shipping?: number; tax?: number;
  };
};

const amount = (n: number) => Number.isFinite(n) && n >= 0;
const positive = (n: number) => Number.isSafeInteger(n) && n > 0;
const round = (n: number) => Math.round(n * 100) / 100;

// Only allow public catalogue fields into the data layer. Never forward an entire
// cart, checkout form, order response, redirect URL or coupon.
type Line = Pick<CartLine, "id" | "name" | "quantity" | "lineValue">;
function build(event: ShopEvent["event"], lines: Line[]): ShopEvent | null {
  if (!lines.length || !lines.every(l => positive(l.id) && positive(l.quantity) && l.name && amount(l.lineValue))) return null;
  const items = lines.map(l => ({
    item_id: String(l.id), item_name: l.name, item_brand: "HS by Saman",
    quantity: l.quantity, price: l.lineValue / l.quantity,
  }));
  const value = round(lines.reduce((sum, l) => sum + l.lineValue, 0));
  return { event, ecommerce: { currency: "PKR", value, items } };
}

export function productView(id: number | null, name: string, price: number) {
  return id ? build("view_item", [{ id, name, lineValue: price, quantity: 1 }]) : null;
}

export function cartView(event: "view_cart" | "begin_checkout", cart: CartSummary | null) {
  return cart?.ready && cart.amounts?.currency === "PKR" && !cart.errors.length
    ? build(event, cart.items) : null;
}

// POST adds the requested units to a potentially existing line. PATCH and
// DELETE use the actual before/after quantities, including a full removal.
export function cartChange(cart: CartSummary, change: { id: number | null; added: number } | { before: CartLine }) {
  if (cart.amounts?.currency !== "PKR" || cart.errors.length) return null;
  let line: CartLine | undefined;
  let delta: number;
  if ("added" in change) {
    line = cart.items.find(l => l.id === change.id);
    if (!positive(change.added)) return null;
    delta = change.added;
  } else {
    const after = cart.items.find(l => l.key === change.before.key);
    delta = (after?.quantity ?? 0) - change.before.quantity;
    line = delta > 0 ? after : change.before;
  }
  const quantity = Math.abs(delta);
  if (!line || !quantity || quantity > line.quantity) return null;
  const lineValue = round(line.lineValue * quantity / line.quantity);
  return build(delta > 0 ? "add_to_cart" : "remove_from_cart", [{ ...line, quantity, lineValue }]);
}

// The checkout route compares this quote against WooCommerce again before POST.
// A COD order counts when accepted, even though cash will be collected later.
export function purchaseEvent(cart: CartSummary, order: { orderId: number; status: string }, method: string) {
  if (!positive(order.orderId) || !["processing", "completed"].includes(order.status)
    && !(method === "cod" && order.status === "on-hold")) return null;
  const totals = cart.amounts;
  if (totals?.currency !== "PKR" || !amount(totals.shipping) || !amount(totals.tax) || cart.errors.length) return null;
  const action = build("purchase", cart.items);
  if (!action) return null;
  action.ecommerce.transaction_id = String(order.orderId);
  action.ecommerce.shipping = totals.shipping;
  action.ecommerce.tax = totals.tax;
  return action;
}
