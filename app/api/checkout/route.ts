import { createHash } from "node:crypto";
import { cookies } from "next/headers";
import { commerceReady, wooBaseUrl } from "@/lib/commerce/config";
import { sameOrigin } from "@/lib/commerce/security";
import { CART_COOKIE, CommerceError, storeCart, summarizeCart } from "@/lib/commerce/woo-cart";
import { plainText } from "@/lib/commerce/normalize-product";
import { hasPakistanDelivery } from "@/lib/commerce/delivery";
import { encodeOrderConfirmationSession, ORDER_CONFIRMATION_COOKIE } from "@/lib/commerce/order-confirmation";
import { ACCOUNT_COOKIE, accountConfigured, accountHeaders, requestAccount } from "@/lib/commerce/account";

export const runtime = "nodejs";
const json = (body: unknown, status = 200) => Response.json(body, { status, headers: { "Cache-Control": "private, no-store" } });
const clean = (value: unknown, maximum: number) => typeof value === "string" ? plainText(value).trim().slice(0, maximum) : "";
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const countryPattern = /^[A-Z]{2}$/;
const paymentPattern = /^[a-z0-9_-]{1,80}$/i;

export async function GET() {
  try {
    if (!commerceReady()) return json({ error: "WooCommerce checkout is not connected yet." }, 503);
    return json(summarizeCart(await storeCart()));
  } catch (error) {
    return json({ error: error instanceof CommerceError ? error.message : "Checkout details could not be loaded." }, error instanceof CommerceError ? error.status : 502);
  }
}

export async function PATCH(request: Request) {
  return checkout(request, false);
}

export async function POST(request: Request) {
  return checkout(request, true);
}

async function checkout(request: Request, placing: boolean) {
  if (!sameOrigin(request)) return json({ error: "Invalid request origin" }, 403);
  if (!commerceReady()) return json({ error: "WooCommerce checkout is not connected yet." }, 503);
  const declaredLength = Number(request.headers.get("content-length") || 0);
  if (declaredLength > 16000) return json({ error: "Checkout details are too large." }, 413);
  const unconfirmed = "We couldn’t confirm whether your order went through. Check My Account or contact us before ordering again.";
  let submitted = false;
  try {
    const body = await request.json().catch(() => null);
    if (!body || typeof body !== "object" || Array.isArray(body)) return json({ error: "Check your checkout details." }, 400);
    if (placing && (typeof body.quoteId !== "string" || !/^[a-f0-9]{64}$/.test(body.quoteId))) {
      return json({ error: "Review your total before placing the order." }, 409);
    }
    const firstName = clean(body.firstName, 80), lastName = clean(body.lastName, 80), email = clean(body.email, 160);
    const phone = clean(body.phone, 40), address1 = clean(body.address1, 180), address2 = clean(body.address2, 180);
    const city = clean(body.city, 100), state = clean(body.state, 100), postcode = clean(body.postcode, 24);
    const country = clean(body.country, 2).toUpperCase(), customerNote = clean(body.customerNote, 500);
    const paymentMethod = clean(body.paymentMethod, 80);
    if (!firstName || !lastName || !emailPattern.test(email) || !phone || !address1 || !city || !state || !postcode || !countryPattern.test(country)) return json({ error: "Complete the required contact and delivery fields." }, 400);
    const jar = await cookies();
    const accountsEnabled = accountConfigured();
    const customerSession = accountsEnabled ? jar.get(ACCOUNT_COOKIE)?.value : undefined;
    const token = jar.get(CART_COOKIE)?.value;
    if (!token) return json({ error: "Your bag session has expired. Reload your bag and try again." }, 409);
    const address = { first_name: firstName, last_name: lastName, company: "", address_1: address1, address_2: address2, city, state, postcode, country, phone };
    const customerAddresses = { billing_address: { ...address, email }, shipping_address: address };
    const updatedCart = await storeCart("/update-customer", customerAddresses);
    const checkoutCart = summarizeCart(updatedCart);
    if (!checkoutCart.items.length) return json({ error: "Your bag is empty." }, 409);
    if (checkoutCart.errors.length) return json({ error: checkoutCart.errors[0] }, 409);
    const selectedRates = updatedCart.shipping_rates?.map((pkg) => pkg.shipping_rates.find((rate) => rate.selected)?.rate_id) ?? [];
    if (!checkoutCart.needsShipping || !updatedCart.has_calculated_shipping || !selectedRates.length || selectedRates.some((rate) => !rate)) {
      return json({ error: "Delivery is unavailable for this address. Check your city, region and postcode." }, 422);
    }
    if (country === "PK" && !hasPakistanDelivery(updatedCart.totals)) {
      return json({ error: "We couldn't confirm the Pakistan delivery fee. Please retry or contact us before ordering." }, 409);
    }
    if (checkoutCart.needsPayment && (!paymentPattern.test(paymentMethod) || !checkoutCart.paymentMethods.includes(paymentMethod))) return json({ error: "Choose an available WooCommerce payment method." }, 409);
    const effectivePayment = checkoutCart.needsPayment ? paymentMethod : "";
    const quote = {
      id: createHash("sha256").update(JSON.stringify([
        customerAddresses, effectivePayment, selectedRates, updatedCart.totals,
        updatedCart.items.map(({ key, quantity, totals }) => [key, quantity, totals]),
        updatedCart.coupons.map(({ code, totals }) => [code, totals]),
      ])).digest("hex"),
      cart: checkoutCart,
    };
    if (!placing) return json(quote);
    if (body.quoteId !== quote.id) {
      return json({ error: "Your order summary has changed. Review the updated total and confirm again.", quote }, 409);
    }
    if (customerSession) {
      const profile = await requestAccount("profile", customerSession);
      if (profile.status === 401) return json({ error: "Your account session expired. Sign in again before placing your order." }, 401);
      if (!profile.ok) return json({ error: "We could not verify your account. Your order has not been placed." }, 503);
    }
    submitted = true;
    const response = await fetch(new URL("/wp-json/wc/store/v1/checkout", wooBaseUrl()), {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Cart-Token": jar.get(CART_COOKIE)?.value ?? token,
        "Cache-Control": "no-store",
        ...(accountsEnabled ? accountHeaders(customerSession) : {}),
      },
      body: JSON.stringify({ ...customerAddresses, customer_note: customerNote, create_account: false, payment_method: effectivePayment, payment_data: [], expected_total: updatedCart.totals.total_price }),
      cache: "no-store",
      redirect: "error",
      signal: AbortSignal.timeout(20000),
    });
    if (response.status >= 500) return json({ error: unconfirmed }, 502);
    const result = await response.json();
    if (!response.ok) return json({ error: clean(result.message, 300) || "WooCommerce could not place the order." }, response.status === 409 ? 409 : 400);
    const orderId = Number(result.order_id);
    const orderKey = clean(result.order_key, 120);
    const orderNumber = clean(String(result.order_number || result.order_id), 80);
    if (!Number.isSafeInteger(orderId) || orderId <= 0 || !/^wc_order_[A-Za-z0-9]+$/.test(orderKey)) throw new Error("WooCommerce returned an invalid order confirmation.");
    jar.set(ORDER_CONFIRMATION_COOKIE, encodeOrderConfirmationSession({ id: orderId, key: orderKey, email, number: orderNumber, paymentMethod, note: customerNote, createdAt: new Date().toISOString() }), { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", maxAge: 60 * 60 * 24 });
    jar.delete(CART_COOKIE);
    const rawRedirect = clean(result.payment_result?.redirect_url, 2000);
    const linkedToAccount = Boolean(customerSession && String(result.customer_id) === customerSession.split(".")[0]);
    let redirectUrl = linkedToAccount ? `/account/orders/${orderId}?placed=1` : `/order-confirmation/${orderId}`;
    if (rawRedirect) {
      const target = new URL(rawRedirect, wooBaseUrl());
      const wooOrigin = new URL(wooBaseUrl()).origin;
      const isWooReceipt = target.origin === wooOrigin && /\/checkout\/order-received\//.test(target.pathname);
      if (target.protocol !== "https:") throw new Error("Unsafe payment redirect");
      if (!isWooReceipt) redirectUrl = target.href;
    }
    return json({ orderId, orderNumber, status: clean(result.status, 40), redirectUrl });
  } catch (error) {
    return json({ error: error instanceof CommerceError ? error.message : submitted ? unconfirmed : "Delivery and totals could not be checked. Please try again." }, error instanceof CommerceError ? error.status : 502);
  }
}
