"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, LockKeyhole, Minus, Plus, ShoppingBag as BagIcon, Trash2 } from "lucide-react";
import { cartRequest } from "@/lib/commerce/cart-client";
import type { CartSummary } from "@/lib/commerce/cart-types";
import { CouponCode } from "@/components/local/cart/coupon-code";
import { deliveryPolicy } from "@/lib/commerce/delivery";
import { sendShopEvent, useShopView } from "@/components/local/store-analytics";
import { cartChange, cartView } from "@/lib/shop-events";

export function ShoppingBag() {
  const router = useRouter();
  const [cart, setCart] = useState<CartSummary | null>(null);
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);
  const busy = useRef(false);
  useShopView(cartView("view_cart", cart));
  useEffect(() => { let active = true; cartRequest().then((data) => { if (active) setCart(data); }).catch((error) => { if (active) setError(error.message); }); return () => { active = false; }; }, []);
  async function change(method: string, body?: { key: string; quantity?: number }) {
    if (busy.current) return;
    busy.current = true; setPending(true); setError("");
    try {
      const before = cart?.items.find(line => line.key === body?.key);
      const updated = await cartRequest(method, body);
      setCart(updated);
      if (before && method !== "GET") sendShopEvent(cartChange(updated, { before }));
    } catch (error) { setError(error instanceof Error ? error.message : "Could not update your bag."); }
    finally { busy.current = false; setPending(false); }
  }
  function proceed() { if (!busy.current) router.push("/checkout"); }
  return <div className="py-(--site-section-space) [&_button]:cursor-pointer [&_button]:disabled:cursor-not-allowed [&_button]:disabled:opacity-40 [&_button]:focus-visible:outline-2 [&_button]:focus-visible:outline-brand-gold-ink">
    <p className="text-xs uppercase tracking-[0.2em] text-brand-gold-ink">Your considered collection</p>
    <div className="mt-3 flex flex-wrap items-end justify-between gap-4"><h1 className="font-heading text-4xl font-light sm:text-5xl">Your shopping bag<span className="ml-3 text-xl text-[#82796a]">{cart ? `(${cart.count})` : ""}</span></h1><Link href="/collections/all" className="text-sm underline underline-offset-4">Continue exploring</Link></div>
    {error ? <div role="alert" className="mt-6 rounded border border-[#d9b6ad] bg-[#f8efeb] p-4 text-sm leading-6">{error}<button type="button" disabled={pending} onClick={() => change("GET")} className="ml-3 underline">Refresh bag</button></div> : null}
    {!cart && !error ? <p role="status" className="py-(--site-section-space) text-center text-[#71695d]">Loading your bag…</p> : null}
    {cart && !cart.items.length ? <div className="mt-(--site-block-space) rounded-2xl border border-brand-gold-line bg-white px-5 py-(--site-section-space) text-center"><BagIcon className="mx-auto size-10 text-brand-gold-ink" strokeWidth={1} /><h2 className="mt-6 font-heading text-2xl font-light">A little space for something lovely.</h2><p className="mx-auto mt-3 max-w-md text-sm leading-6 text-[#71695d]">{cart.ready ? "Your bag is empty. Explore our scarves and choose the shade that feels like you." : "Our online store is being connected. Explore the collection and preview your favourite colours in the meantime."}</p><Link href="/collections/all" className="mt-7 inline-flex min-h-12 items-center gap-5 rounded bg-brand-gold-ink px-7 text-sm text-white">Explore scarves<ArrowRight className="size-4" /></Link></div> : null}
    {cart?.items.length ? <div className="mt-(--site-block-space) grid gap-(--site-block-space) lg:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)]">
      <div className="divide-y divide-brand-gold-line border-y border-brand-gold-line">{cart.items.map((item) => <article key={item.key} className="flex gap-3 py-4 sm:gap-5"><div className="relative aspect-[4/5] w-24 shrink-0 overflow-hidden rounded bg-[#eee8df] sm:w-32">{item.image ? <Image src={item.image} alt={item.name} fill sizes="128px" className="object-cover" /> : <BagIcon className="m-auto mt-10 size-7 text-brand-gold-ink" />}</div><div className="min-w-0 flex-1"><h2 className="font-heading text-base sm:text-lg">{item.name}</h2><p className="mt-2 text-xs leading-5 text-[#71695d]">{item.options}</p><p className="mt-3 text-sm">{item.total}</p><div className="mt-3 flex flex-wrap items-center gap-(--site-control-gap)"><div className="flex items-center rounded border border-brand-gold-line [&_button]:flex [&_button]:size-11 [&_button]:items-center [&_button]:justify-center [&_button:enabled:hover]:bg-brand-gold-soft"><button type="button" aria-label={`Decrease ${item.name}`} disabled={pending || !item.editable || item.quantity <= item.minimum} onClick={() => change("PATCH", { key: item.key, quantity: item.quantity - 1 })}><Minus className="size-4" /></button><span className="w-7 text-center text-xs">{item.quantity}</span><button type="button" aria-label={`Increase ${item.name}`} disabled={pending || !item.editable || item.quantity >= item.maximum} onClick={() => change("PATCH", { key: item.key, quantity: item.quantity + 1 })}><Plus className="size-4" /></button></div><button type="button" aria-label={`Remove ${item.name}`} disabled={pending} onClick={() => change("DELETE", { key: item.key })} className="flex min-h-10 items-center gap-2 text-xs text-[#71695d]"><Trash2 className="size-3.5" />Remove</button></div></div></article>)}</div>
      <aside className="self-start rounded-xl bg-[#f1ece2] p-6 sm:p-8 min-w-full">
        <h2 className="font-heading text-2xl font-light">A lovely choice.</h2>
        <CouponCode cart={cart} onCartChange={setCart} className="mt-6" />
        <dl className="mt-7 grid grid-cols-2 gap-y-4 text-sm [&_dd]:text-right">
          <dt>Items subtotal</dt><dd>{cart.subtotal}</dd>
          {cart.hasDiscount ? <><dt className="text-[#4e7354]">Coupon discount</dt><dd className="text-[#4e7354]">−{cart.discount}</dd></> : null}
          <dt>Delivery in Pakistan</dt><dd>{cart.estimate?.shipping ?? cart.shipping}</dd>
          <dt className="border-t border-brand-gold-line pt-4 font-medium">Estimated total</dt><dd className="border-t border-brand-gold-line pt-4 font-medium">{cart.estimate?.total ?? cart.total}</dd>
        </dl>
        <p className="mt-5 border-t border-brand-gold-line pt-4 text-xs leading-6 text-[#71695d]">{deliveryPolicy} We’ll confirm your total at checkout.</p>
        {cart.errors.map((message) => <p key={message} role="alert" className="mt-3 text-sm text-[#8b4541]">{message}</p>)}
        <button type="button" onClick={proceed} disabled={pending || !!error || !!cart.errors.length} className="mt-6 flex min-h-13 w-full items-center justify-center gap-3 rounded bg-brand-gold-ink px-4 text-sm text-white">Continue to checkout<ArrowRight className="size-4" /></button>
        <p className="mt-4 flex items-center justify-center gap-2 text-xs text-[#71695d]"><LockKeyhole className="size-3.5" />WooCommerce-secured order processing</p>
      </aside>
    </div> : null}
  </div>;
}
