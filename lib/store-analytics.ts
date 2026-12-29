// This is the public web container ID. An explicit blank or invalid override disables it.
export function storefrontContainer(value = "GTM-NFCFNKLD") {
  const id = value.trim();
  return /^GTM-[A-Z0-9]{4,16}$/.test(id) ? id : null;
}

const publicPath = /^\/(?:(?:collections|products|pages|blog)\/[a-z0-9-]+|blog|style-finder)?$/;

export function analyticsPage(origin: string, path: string) {
  return origin === "https://hsbysaman.com" && publicPath.test(path) ? origin + path : null;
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
  return (host: TagWindow, page: string | null) => {
    if (!page && !previous) return;
    if (page === previous) return;
    const layer = host.dataLayer ??= [];
    // The Google tag expects an Arguments object rather than a plain array.
    const gtag = host.gtag ??= function (...args: unknown[]) {
      // eslint-disable-next-line prefer-rest-params
      if (args.length) layer.push(arguments);
    };
    if (!page) {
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
    const context = { page_location: page, page_referrer: previous || referrerOrigin(host.document.referrer) };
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
    // Only this custom event should fire the GA4 page_view tag in GTM.
    layer.push({ event: "hs_page_view", ...context });
    previous = page;
  };
}
