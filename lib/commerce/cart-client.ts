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
async function checkoutRequest(method: "PATCH" | "POST", body: object, signal?: AbortSignal) {
  let response: Response;
  let result;
  try {
    response = await fetch("/api/checkout", { method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(body), signal });
    result = await response.json();
    const confirmed = method === "POST" ? result?.orderId : result?.id && result.cart;
    if (!result || typeof result !== "object" || (response.ok && !confirmed)) {
      throw new Error("Missing checkout response");
    }
  } catch (error) {
    if (signal?.aborted) throw error;
    throw new Error(method === "POST"
      ? "We lost the connection while confirming your order. Check My Account or contact us before ordering again."
      : "We couldn’t check your delivery total. Please try again.");
  }
  if (method === "POST" && response.status === 409 && result.quote) return { updatedQuote: result.quote as CheckoutQuote, message: result.error as string };
  if (!response.ok) throw new Error(result.error || "Your order could not be placed.");
  return result;
}
export async function reviewCheckout(details: Omit<CheckoutDetails, "customerNote">, signal?: AbortSignal): Promise<CheckoutQuote> {
  return checkoutRequest("PATCH", details, signal);
}
export async function placeOrder(details: CheckoutDetails, quoteId: string): Promise<
  { orderId: number; orderNumber: string; status: string; redirectUrl: string | null } |
  { updatedQuote: CheckoutQuote; message: string }
> {
  return checkoutRequest("POST", { ...details, quoteId });
}
