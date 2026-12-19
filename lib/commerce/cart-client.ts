import type { CartSummary, CheckoutQuote } from "@/lib/commerce/cart-types";

export async function cartRequest(method = "GET", body?: object): Promise<CartSummary> {
  const response = await fetch("/api/cart", { method, headers: { "Content-Type": "application/json" }, body: body ? JSON.stringify(body) : undefined, cache: "no-store" });
  const result = await response.json();
  if (!response.ok) throw new Error(result.error || "Your bag could not be updated.");
  window.dispatchEvent(new CustomEvent("hs:cart-updated", { detail: result }));
  return result;
}
export async function couponRequest(method: "POST" | "DELETE", code: string): Promise<CartSummary> {
  const response = await fetch("/api/cart/coupon", { method, headers: { "Content-Type": "application/json" }, body: JSON.stringify({ code }), cache: "no-store" });
  const result = await response.json();
  if (!response.ok) throw new Error(result.error || "The coupon could not be updated.");
  window.dispatchEvent(new CustomEvent("hs:cart-updated", { detail: result }));
  return result;
}
export type CheckoutDetails = {
  firstName: string; lastName: string; email: string; phone: string;
  address1: string; address2: string; city: string; state: string; postcode: string;
  country: string; customerNote: string; paymentMethod: string;
};
async function checkoutRequest(method: "PATCH" | "POST", details: CheckoutDetails, quoteId?: string) {
  const response = await fetch("/api/checkout", { method, headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...details, quoteId }) });
  const result = await response.json();
  if (response.status === 409 && result.quote) return { updatedQuote: result.quote as CheckoutQuote, message: result.error as string };
  if (!response.ok) throw new Error(result.error || "Your order could not be placed.");
  return result;
}
export async function reviewCheckout(details: CheckoutDetails): Promise<CheckoutQuote> {
  return checkoutRequest("PATCH", details);
}
export async function placeOrder(details: CheckoutDetails, quoteId: string): Promise<
  { orderId: number; orderNumber: string; status: string; redirectUrl: string | null } |
  { updatedQuote: CheckoutQuote; message: string }
> {
  return checkoutRequest("POST", details, quoteId);
}
