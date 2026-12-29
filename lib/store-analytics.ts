import type { ShopEvent } from "./shop-events";

// This is the public web container ID. An explicit blank or invalid override disables it.
export function storefrontContainer(value = "GTM-NFCFNKLD") {
  const id = value.trim();
  return /^GTM-[A-Z0-9]{4,16}$/.test(id) ? id : null;
}

const publicPath = /^\/(?:(?:collections|products|pages|blog)\/[a-z0-9-]+|blog|style-finder)?$/;

export function analyticsPage(origin: string, path: string) {
  return origin === "https://hsbysaman.com" && publicPath.test(path) ? origin + path : null;
}

export function analyticsContext(origin: string, path: string) {
  return origin === "https://hsbysaman.com" && (path === "/cart" || path === "/checkout")
    ? origin + path : analyticsPage(origin, path);
}

type TagWindow = {
  document: Pick<Document, "referrer">;
  dataLayer?: (IArguments | Record<string, unknown>)[];
  gtag?: (...args: unknown[]) => void;
};

function referrerOrigin(url: string) {
  try {
    const referrer = new URL(url);
    return /^https?:$/.test(referrer.protocol) ? referrer.origin : "";
  } catch {
    return "";
  }
}

// One instance per document, including Next.js client-side navigations.
export function createPageTracker() {
  let started = false;
  let previous = "";
  let context: { page_location: string; page_referrer: string } | null = null;
  const purchases = new Set<string>();
  const visit = (host: TagWindow, page: string | null) => {
    if (!page && !previous) return;
    if (page === previous) return;
    const layer = host.dataLayer ??= [];
    // The Google tag expects an Arguments object rather than a plain array.
    const gtag = host.gtag ??= function (...args: unknown[]) {
      // eslint-disable-next-line prefer-rest-params
      if (args.length) layer.push(arguments);
    };
    if (!page) {
      context = null;
      previous = "";
      gtag("consent", "update", { analytics_storage: "denied" });
      return;
    }
    if (!started) {
      gtag("consent", "default", {
        analytics_storage: "granted",
        ad_storage: "denied",
        ad_user_data: "denied",
        ad_personalization: "denied",
      });
    } else if (!previous) {
      gtag("consent", "update", { analytics_storage: "granted" });
    }
    context = { page_location: page, page_referrer: previous || referrerOrigin(host.document.referrer) };
    gtag("set", {
      ...context,
      send_page_view: false,
      allow_google_signals: false,
      allow_ad_personalization_signals: false,
    });
    if (!started) {
      gtag("js", new Date());
      started = true;
    }
    // Cart and checkout can send explicit shop actions, never automatic page views.
    if (page !== "https://hsbysaman.com/cart" && page !== "https://hsbysaman.com/checkout") {
      layer.push({ event: "hs_page_view", ...context });
    }
    previous = page;
  };
  function send(host: TagWindow & { location: Pick<Location, "origin" | "pathname"> }, action: ShopEvent | null, done?: () => void) {
    if (!context || !action || !host.dataLayer) return false;
    if (analyticsContext(host.location.origin, host.location.pathname) !== context.page_location) return false;
    const id = action.ecommerce.transaction_id;
    if (id && purchases.has(id)) return false;
    try {
      host.dataLayer.push({ ecommerce: null });
      host.dataLayer.push({
        ...context, ...action,
        ...(done ? { eventCallback: () => done(), eventTimeout: 750 } : {}),
      });
      if (id) purchases.add(id);
      return true;
    } catch {
      // A blocked tag must never turn a successful order into a checkout error.
      return false;
    }
  }
  return Object.assign(visit, { send });
}
