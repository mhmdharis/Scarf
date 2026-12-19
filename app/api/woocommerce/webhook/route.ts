import { verifyWebhook } from "@/lib/commerce/security";
import { syncCategories, syncProduct } from "@/lib/commerce/sync";

export const runtime = "nodejs";
const productTopics = new Set(["product.created", "product.updated", "product.deleted", "product.restored"]);
const categoryActions = new Set(["created_product_cat", "edited_product_cat", "delete_product_cat"]);

export async function POST(request: Request) {
  const raw = await request.text();
  if (Buffer.byteLength(raw) > 2_000_000) return Response.json({ error: "Payload too large" }, { status: 413 });
  const topic = request.headers.get("x-wc-webhook-topic") || "";
  // WooCommerce's activation ping only checks the endpoint and never syncs data.
  if (!topic && /^webhook_id=[1-9]\d*$/.test(raw)) return Response.json({ received: true });
  if (!verifyWebhook(raw, request.headers.get("x-wc-webhook-signature") || "", process.env.WOOCOMMERCE_WEBHOOK_SECRET || "")) return Response.json({ error: "Invalid signature" }, { status: 401 });
  try {
    const payload = JSON.parse(raw);
    if (!payload || typeof payload !== "object" || Array.isArray(payload)) return Response.json({ error: "Invalid event" }, { status: 400 });
    if (categoryActions.has(payload.action) && topic === `action.${payload.action}`) {
      return Response.json(await syncCategories());
    }
    if (!productTopics.has(topic)) return Response.json({ error: "Unsupported topic" }, { status: 400 });
    const id = payload.parent_id || payload.id;
    if (!Number.isSafeInteger(id) || id < 1) return Response.json({ error: "Invalid product" }, { status: 400 });
    // A missing product stays visible until an admin approves removal.
    return Response.json(await syncProduct(id));
  } catch {
    return Response.json({ error: "Sync failed; delivery can be retried." }, { status: 503 });
  }
}
