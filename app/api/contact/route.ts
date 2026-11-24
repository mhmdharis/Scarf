import { getContactFormId } from "@/lib/contact";
import { contactTopics } from "@/lib/contact-topics";
import { wooBaseUrl } from "@/lib/commerce/config";
import { sameOrigin } from "@/lib/commerce/security";

const response = (message: string, status: number) =>
  Response.json({ message }, { status, headers: { "Cache-Control": "no-store" } });
const unavailable = "We couldn't confirm receipt. Please contact us on Instagram if the problem continues.";
const maxBytes = 16_384;

export async function POST(request: Request) {
  if (!sameOrigin(request)) return response("Invalid request origin.", 403);
  const id = getContactFormId();
  if (!id) return response("Website messaging is unavailable. Please contact us on Instagram.", 503);

  const reader = request.body?.getReader();
  if (!reader) return response("Please complete the contact form.", 400);
  const decoder = new TextDecoder();
  let size = 0;
  let body = "";
  let data: Record<string, unknown>;
  try {
    for (;;) {
      const { value, done } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > maxBytes) {
        await reader.cancel();
        return response("Your message is too long.", 413);
      }
      body += decoder.decode(value, { stream: true });
    }
    const parsed: unknown = JSON.parse(body + decoder.decode());
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) throw new Error();
    data = parsed as Record<string, unknown>;
  } catch {
    return response("Please complete the contact form.", 400);
  }

  const field = (key: string) => typeof data[key] === "string" ? data[key].trim() : "";
  const name = field("name");
  const email = field("email");
  const topic = field("topic");
  const order = field("order");
  const message = field("message");
  if (field("website") || !name || name.length > 100 || email.length > 200 ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !contactTopics.includes(topic) ||
      order.length > 60 || message.length < 10 || message.length > 2000) {
    return response("Check your name, email, topic and message, then try again.", 422);
  }

  try {
    const endpoint = new URL(`/wp-json/contact-form-7/v1/contact-forms/${id}/feedback`, wooBaseUrl());
    const fields = new FormData();
    fields.set("_wpcf7_unit_tag", `wpcf7-f${id}-o1`);
    fields.set("your-name", name);
    fields.set("your-email", email);
    fields.set("your-subject", topic);
    fields.set("order-number", order);
    fields.set("your-message", message);
    const reply = await fetch(endpoint, {
      method: "POST", body: fields, cache: "no-store", redirect: "error",
      signal: AbortSignal.timeout(12000),
    });
    if (!reply.ok) return response(unavailable, 502);
    const result = await reply.json();
    if (result.status === "mail_sent") return response("Thanks. We received your message.", 200);
    if (result.status === "validation_failed" || result.status === "acceptance_missing") {
      return response("Please check the form fields and try again.", 422);
    }
    if (result.status === "spam") return response("We couldn't accept this message. Please contact us on Instagram.", 422);
    return response(unavailable, 502);
  } catch {
    return response(unavailable, 502);
  }
}
