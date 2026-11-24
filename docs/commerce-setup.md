# MongoDB catalog + WooCommerce commerce

## Implemented flow

WooCommerce products and variations → authenticated sync / signed webhooks → MongoDB `products` snapshots → Next.js homepage, collections and product pages. There is no static product fallback.

Selected product option → Next.js `/api/cart` → WooCommerce Store API cart → Next.js `/checkout` → WooCommerce Store API order and payment processing.

After WooCommerce creates an order, the checkout route stores the order ID, order key and guest billing email in a short-lived HTTP-only same-site cookie. Native WooCommerce receipt redirects are replaced with `/order-confirmation/{orderId}`. That server-rendered Next.js page reads the private cookie and requests the verified order from WooCommerce's Store API; the order key and email never appear in the storefront URL. External payment gateways keep their gateway redirect so payment is never skipped. Their configured return URL may need to point back to the storefront after the gateway is added and tested.

Coupon codes are created and managed in **WooCommerce → Marketing → Coupons**. The cart and checkout coupon forms call WooCommerce's native `apply-coupon` / `remove-coupon` Store API endpoints. Because both pages use the same HTTP-only Woo cart session, a coupon applied on the cart page remains applied on checkout and WooCommerce returns the recalculated discount and total.

The storefront never calls WooCommerce to list products. MongoDB mode does not fall back to fixtures on errors. Price/stock shown on the site are snapshots; WooCommerce validates current availability and charges when adding and checking out. Only MongoDB-resolved product/variation IDs are accepted, never client-supplied prices.

## Hosted store and development

Manage inventory and orders in the [hosted WordPress dashboard](https://chocolate-goldfish-879617.hostingersite.com/wp-admin/). Set the hosted WooCommerce URL and MongoDB connection in ignored `.env.local`, then run `npm run dev` and open `http://localhost:3000`. The retired Docker storefront and its polling runner are outside the launch flow.

The former local WordPress database, media and test orders remain in Docker volumes. Use `docker compose -f compose.local.yml up -d` only if you need to retrieve that development data. The regular storefront uses the hosted catalog.

On 24 November 2026 the hosted WooCommerce catalog and the configured MongoDB catalog both returned the same nine product IDs, including Olive Dubbed Mist Modal Hijab (#42). The public WooCommerce cart endpoint reported PKR and Cash on Delivery. This catalog match does not establish how the latest change was synchronized. Verify automatic webhook deliveries to the final HTTPS storefront before launch.

Native checkout uses the WooCommerce Store API with `WOO_CHECKOUT_ENABLED=true`. Its readiness check does not use the legacy `WOO_CHECKOUT_SECRET`. The existing WordPress helper can still be used to edit product colour groups.

## MongoDB through Vercel

MongoDB Atlas is available through the [Vercel Marketplace](https://vercel.com/marketplace/mongodbatlas/atlas). The database runs on Atlas, not inside a Vercel function.

1. Sign in to the Vercel account containing the existing Scarf project. Select that project, not a new deployment.
2. Add MongoDB Atlas through Storage / Marketplace and connect it to the project. Review plan, region and billing before confirming; use a free option if available and approved. Otherwise use an existing Atlas cluster. No paid plan has been selected by this implementation.
3. Keep database credentials in Vercel's encrypted environment settings. Set `MONGODB_URI` and `MONGODB_DATABASE=scarf`. Verify the integration's actual generated variable name and map it to `MONGODB_URI` if needed. Do not put the URI into a `NEXT_PUBLIC_*` variable.
4. Configure Atlas database-user permissions for only the `scarf` database and an approved network-access policy. Do not open unrestricted IP access without reviewing it; Vercel egress/networking must be considered.
5. For local verification, put the same development credentials in ignored `.env.local` (never commit or expose them). Node 22+ command:

```text
node --env-file=.env.local scripts/check-mongodb.mjs
```

6. Verify product/collection/homepage reads against MongoDB. Environment changes on Vercel require a deployment to take effect. **Do not push or redeploy until the owner explicitly authorizes it.**

## WooCommerce connection

1. Use HTTPS, WooCommerce 10.7+ and store currency PKR. Configure products as simple or variable; external/grouped/private/hidden products are intentionally excluded. Create explicit variation combinations rather than “Any colour/size” wildcard variations. Each colour must be a separate parent product with its own slug, gallery, price and stock. Sizes may be variations inside that colour product. A size without an image inherits that same-colour parent gallery; products without photos use a labelled placeholder. Multi-colour parents are rejected with an actionable sync error, not silently split into fabricated product IDs.
2. Use `.env.example` as the list of required variables. Set private values in ignored `.env.local` or Vercel environment settings. Use different random webhook and sync secrets of at least 32 characters. The REST key needs read access to products, variations and the store's currency setting. Set exact image CDN hostnames in `WOOCOMMERCE_IMAGE_HOSTS` and rebuild.
3. Enable at least one WooCommerce payment method that supports the Store API. Cash on Delivery and direct bank transfer work without collecting card data in Next.js. Card gateways still require their normal WooCommerce gateway extension and gateway-specific tokenization; raw card numbers must never be sent to this application.
4. Run a protected initial sync: `POST /api/catalog/sync`, header `x-catalog-sync-secret: <CATALOG_SYNC_SECRET>`, JSON `{ "page": 1 }`. A dedicated header avoids collisions with Vercel deployment authentication. Follow each returned `nextPage` until null. Batches are small to fit serverless limits; individual products with many variations may require a longer worker execution window. For targeted repair use `{ "productId": 123 }`. Repeating a product sync replaces the snapshot safely.
5. Add WooCommerce webhooks for product created/updated/deleted (and restored if configured), pointing to `https://YOUR-STOREFRONT/api/woocommerce/webhook`, using `WOOCOMMERCE_WEBHOOK_SECRET`. Invalid signatures are rejected. Canonical parent data is re-fetched before storing, preventing stale payload replay. Configure parent update delivery for variation-only and stock changes. A Woo deletion marks the Mongo record `deletion-pending` and preserves its catalog snapshot on the website. Removal requires an authenticated admin call to `POST /api/catalog/sync` with `{ "productId": 123, "approveRemoval": true }`; approval archives the last snapshot and removes it from storefront reads without physically deleting the Mongo document.
6. Fabric classification uses category/tag slugs `modal`, `chiffon`, `silk`, `satin`, `jersey`, `georgette`; unmatched products are `Other`. Homepage tab assignment uses `new-in`, `best-sellers`, `occasion` slugs. Extend taxonomy intentionally for the actual store rather than guessing material from names.
7. Verify the Store API returns the enabled gateway under `payment_methods`, then complete a staging order through `/checkout`.

## Separate colour products

- Set one `Color` (or `pa_color` / `Colour` / `Shade`) attribute value per WooCommerce parent.
- Give sibling products identical REST `meta_data`: `{ "key": "_hs_color_group", "value": "classic-modal" }`. Group keys accept up to 80 letters, digits, underscores or hyphens. They are normalized to lowercase. Missing/invalid groups show only the current colour; unrelated products are never grouped by fabric.
- Each product keeps its own WooCommerce parent ID and MongoDB document. Swatches are actual Next.js links to sibling slugs, with a distinct canonical URL. A variable product may additionally select its own size with `?variant=<Woo variation ID>`; foreign option IDs are ignored. Back/forward, refresh and opening a colour in a new tab use the same product identity.
- Cart submissions resolve the new product slug and its own option from MongoDB. Colour sibling relationships never substitute a different parent's ID.

## What happens after a WordPress product edit

- The storefront never reads product listings directly from WordPress. A protected sync or verified WooCommerce webhook first re-fetches the canonical WooCommerce product, then atomically replaces that product's MongoDB snapshot. The next uncached storefront request reads the updated snapshot.
- A title, description, short description, price, stock state, category/tag assignment, colour attribute, colour-group metadata, gallery image URL or image alt-text change appears after that product is synchronized.
- Upload a replacement image as new WordPress media and assign its new URL. Replacing the binary behind the same URL can remain stale in browser/CDN image caches.
- A deleted WooCommerce product remains in MongoDB and on the storefront with `deletion-pending` status until an admin explicitly approves its removal. Draft/private/hidden products still stop appearing after sync because those are reversible publishing changes. Approved removals retain `lastCatalog` for audit instead of deleting the MongoDB document. Changing `_hs_color_group` changes which separate colour products appear together as swatches.
- Run the protected sync manually if a webhook is unavailable. After setting the stable storefront domain, confirm signed webhook deliveries in WooCommerce and verify a product edit on the storefront.
- WooCommerce long description is shown on the product page after sync; short description is used when the long description is empty.

## Cart and checkout boundaries

- Woo cart bearer tokens stay in an HttpOnly, same-site cookie. Browser-facing responses contain only the cart summary, not addresses, payment data or API secrets.
- Mutations require same-origin requests. Quantities are bounded and WooCommerce enforces stock/sold-individually rules. Pending UI state prevents double clicks; a failed checkout request can be retried without adding the same selection again. After an uncertain network mutation, refresh the bag before retrying.
- The Next.js server keeps the WooCommerce `Cart-Token` in an HTTP-only cookie. The browser never receives WooCommerce API credentials, and WooCommerce revalidates prices, stock, shipping and totals before creating the order.
- Exclude `/wp-json/wc/store/*` from WordPress/CDN caching. Do not log cart tokens or checkout request bodies.
- Configure rate limits at Vercel/WAF and WooCommerce for public cart endpoints before launch. These are not bypassed or disabled by the code.

## Required staging acceptance tests

Not possible without the real services; do not treat passing unit tests as proof of a live checkout:

- Atlas connectivity, live MongoDB reads, and no fixture fallback on DB outage.
- Import simple/variable product, edit colour photo/price/stock, delete and restore, retry out-of-order/duplicate webhooks.
- Exact selected variation appears in Woo cart; sold-out and changed prices are handled by Woo.
- Refresh and two separate browsers retain isolated carts. Quantity/remove actions, expired token recovery, network failure and checkout retry do not silently duplicate items.
- Next.js checkout shows the same WooCommerce cart variations and quantities, rejects stale totals, and creates the order only after WooCommerce revalidates the cart.
- Test every configured payment method in sandbox, shipping/taxes, declined payment, return/back navigation and completed-order cart clearing. Do not charge a real payment during testing without explicit authorization.
- Desktop and mobile, keyboard colour-link and size-option selection, image reset/zoom, visible errors and no horizontal overflow.

## Local checks

```text
npm run lint
npm run build
node --experimental-strip-types --test tests/*.test.mjs
```

Protocol references: [WooCommerce cart tokens](https://developer.woocommerce.com/docs/apis/store-api/cart-tokens/), [Cart API](https://developer.woocommerce.com/docs/apis/store-api/resources-endpoints/cart/), [REST product variations](https://developer.woocommerce.com/docs/apis/rest-api/v3/product-variations/).
