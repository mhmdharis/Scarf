"use client";

import { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from "react";
import { usePathname } from "next/navigation";
import Script from "next/script";
import Link from "next/link";
import { analyticsContext, analyticsPage, createPageTracker } from "@/lib/store-analytics";
import type { ShopEvent } from "@/lib/shop-events";

const storageKey = "hs-analytics-choice-v1";
const changed = "hs-analytics-changed";
type Choice = "allow" | "decline";
let fallback: Choice | undefined;

function preference() {
  if (fallback) return fallback;
  try {
    const saved = localStorage.getItem(storageKey);
    return saved === "allow" || saved === "decline" ? saved : "ask";
  } catch {
    return "ask";
  }
}
function subscribe(fn: () => void) {
  window.addEventListener(changed, fn);
  window.addEventListener("storage", fn);
  return () => {
    window.removeEventListener(changed, fn);
    window.removeEventListener("storage", fn);
  };
}

function clearAnalyticsCookies() {
  for (const entry of document.cookie.split(";")) {
    const name = entry.trim().split("=")[0];
    if (!/^_ga(?:_[A-Za-z0-9]+)?$/.test(name)) continue;
    for (const domain of ["", "; Domain=hsbysaman.com"]) {
      document.cookie = name + "=; Max-Age=0; Path=/; Secure; SameSite=Lax" + domain;
    }
  }
}
function choose(value: Choice) {
  try {
    localStorage.setItem(storageKey, value);
    fallback = undefined;
  } catch {
    fallback = value;
  }
  if (value === "decline") clearAnalyticsCookies();
  window.dispatchEvent(new Event(changed));
}

const trackPage = createPageTracker();

export function sendShopEvent(action: ShopEvent | null, done?: () => void) {
  return preference() === "allow" && trackPage.send(window, action, done);
}

export function useShopView(action: ShopEvent | null) {
  const choice = useSyncExternalStore(subscribe, preference, () => "pending");
  const sent = useRef("");
  useEffect(() => {
    if (!action || choice !== "allow") return;
    // Do not repeat on quantity changes, coupon updates or delivery recalculations.
    const key = action.event === "view_item" ? action.event + action.ecommerce.items[0].item_id : action.event;
    if (sent.current !== key && sendShopEvent(action)) sent.current = key;
  }, [choice, action]);
}

export async function sendBeforeRedirect(action: ShopEvent | null) {
  if (!action) return;
  await new Promise<void>((resolve) => {
    const timer = window.setTimeout(resolve, 800);
    const finish = () => { window.clearTimeout(timer); resolve(); };
    if (!sendShopEvent(action, finish)) finish();
  });
}

export function StoreAnalytics({ id }: { id: string }) {
  const path = usePathname();
  const choice = useSyncExternalStore(subscribe, preference, () => "pending");
  const [editing, setEditing] = useState(false);
  const page = choice === "pending" ? null : analyticsPage(window.location.origin, path);
  const allowedPage = choice === "allow" ? analyticsContext(window.location.origin, path) : null;

  // Queue consent and the first event before next/script's afterInteractive effect.
  useLayoutEffect(() => {
    trackPage(window, allowedPage);
  }, [allowedPage]);

  if (!page && !allowedPage) return null;
  const save = (value: Choice) => {
    choose(value);
    setEditing(false);
  };
  return (
    <>
      {allowedPage && (
        <Script
          id="hs-gtm"
          src={"https://www.googletagmanager.com/gtm.js?id=" + id}
          strategy="afterInteractive"
        />
      )}
      {!page ? null : choice === "ask" || editing ? (
        <section
          aria-label="Analytics preferences"
          className="fixed inset-x-3 bottom-3 z-50 mx-auto flex max-w-3xl flex-wrap items-center gap-3 rounded-xl border border-[#ddceb1] bg-white p-4 text-sm text-[#352d26] shadow-lg"
        >
          <div className="min-w-48 flex-1">
            <strong>Allow analytics cookies?</strong>
            <p>
              Google Analytics helps us measure page visits, bag activity and purchases. Shopping works either way.{" "}
              <Link className="underline" href="/pages/privacy-policy">
                Privacy policy
              </Link>
            </p>
          </div>
          <div className="flex gap-2">
            <button className="rounded-md border px-4 py-3" onClick={() => save("decline")}>
              Decline
            </button>
            <button className="rounded-md border px-4 py-3" onClick={() => save("allow")}>
              Allow
            </button>
          </div>
        </section>
      ) : (
        <button className="self-center px-3 py-3 text-sm underline" onClick={() => setEditing(true)}>
          Analytics settings
        </button>
      )}
    </>
  );
}
