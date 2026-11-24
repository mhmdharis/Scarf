import "server-only";

export function wooBaseUrl() {
  const url = new URL(process.env.WOOCOMMERCE_URL || "https://not-configured.invalid");
  if (url.protocol !== "https:" || url.username || url.password || url.search || url.hash || url.hostname.endsWith(".invalid")) throw new Error("WooCommerce URL is not configured.");
  return url.href.replace(/\/$/, "");
}
export function commerceReady() {
  if (process.env.WOO_CHECKOUT_ENABLED !== "true" || !process.env.MONGODB_URI) return false;
  try { wooBaseUrl(); return true; } catch { return false; }
}
