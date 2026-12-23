import "server-only";
import { createHash } from "node:crypto";
import { wooBaseUrl } from "./config";
import checksums from "./guide-checksums.json";

// Temporary, explicit content migration for the preview release. No edits
// during build, webhook delivery or ordinary catalogue synchronisation.
const digest = (s: string) => createHash("sha256").update(s).digest("hex");
type Change = { id: number; type: "category" | "product"; sku?: string; slug: string; before: string; after: string };
export async function publishBuyingGuide(request: Request, change: Change) {
  if (request.headers.get("host") !== "logical-gray-sheep-00.hostingersite.com" ||
      Date.now() > Date.parse("2026-12-23T14:30:00Z") ||
      digest(request.headers.get("x-guide-release") || "") !== checksums.release ||
      !change || !checksums.entries.includes(digest(JSON.stringify(change)))) {
    return Response.json({ error: "Release unavailable" }, { status: 403 });
  }
  const key = process.env.WOOCOMMERCE_CONSUMER_KEY;
  const secret = process.env.WOOCOMMERCE_CONSUMER_SECRET;
  const store = wooBaseUrl();
  if (!key || !secret || store !== "https://chocolate-goldfish-879617.hostingersite.com") {
    return Response.json({ error: "Store mismatch" }, { status: 409 });
  }
  const category = change.type === "category";
  const endpoint = store + "/wp-json/wc/v3/products/" + (category ? "categories/" : "") + change.id;
  const options = {
    headers: { Authorization: "Basic " + Buffer.from(key + ":" + secret).toString("base64"), "Content-Type": "application/json" },
    redirect: "error", cache: "no-store",
  } as const;
  const current = await fetch(endpoint + "?context=edit", { ...options, signal: AbortSignal.timeout(15000) });
  if (!current.ok) return Response.json({ read: current.status }, { status: 502 });
  const item = await current.json();
  if (item.id !== change.id || item.slug !== change.slug || (!category && (item.sku !== change.sku || item.status !== "publish"))) {
    return Response.json({ error: "Item mismatch" }, { status: 409 });
  }
  if (item.description.trim() === change.after) return Response.json({ id: change.id, unchanged: true });
  if (item.description.trim() !== change.before) return Response.json({ error: "Description changed" }, { status: 409 });
  const saved = await fetch(endpoint, { ...options, method: "PUT", signal: AbortSignal.timeout(25000),
    body: JSON.stringify({ description: change.after }) });
  if (!saved.ok) return Response.json({ write: saved.status }, { status: 502 });
  const result = await saved.json();
  return Response.json({ id: result.id, saved: result.id === item.id });
}
