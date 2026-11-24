import { createHmac, timingSafeEqual } from "node:crypto";

export function equalSecret(actual: string, expected: string) {
  const a = Buffer.from(actual), b = Buffer.from(expected);
  return b.length >= 32 && a.length === b.length && timingSafeEqual(a, b);
}
export function verifyWebhook(body: string, signature: string, secret: string) {
  if (secret.length < 32) return false;
  return equalSecret(signature, createHmac("sha256", secret).update(body).digest("base64"));
}
export function sameOrigin(request: Request) {
  const origin = request.headers.get("origin");
  const url = new URL(request.url);
  if (origin === url.origin) return true;
  // Next dev can normalize the URL hostname to localhost. Match the actual loopback Host header.
  return process.env.NODE_ENV === "development" &&
    url.hostname === "localhost" && url.protocol === "http:" &&
    request.headers.get("host") === `127.0.0.1:${url.port}` &&
    origin === `http://127.0.0.1:${url.port}`;
}
export function validQuantity(value: unknown): value is number { return typeof value === "number" && Number.isInteger(value) && value >= 1 && value <= 99; }
