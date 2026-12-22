# HS by Saman launch checks

The public storefront origin is `https://hsbysaman.com`. Only that Host is eligible for indexing. Other hosts receive noindex metadata and the app serves a restrictive robots policy for them. A hosting proxy may provide its own robots file. The preview sitemap deliberately contains the final HTTPS URLs.

## Before the domain switch

- Keep the temporary site out of search. Check the rendered canonical, cards and product data on the preview, including stock status, prices in PKR and the selected shade. Do not submit the preview sitemap.
- Confirm that the WooCommerce photo hostname is listed in `WOOCOMMERCE_IMAGE_HOSTS`. The storefront serves product schema and social photos through its own image optimizer. Test a real photo in a browser.
- Review the WooCommerce product details, measured dimensions, fibre information, support hours and current delivery and exchange terms before publishing new claims. Product SKUs come from WooCommerce on sync. Older snapshots may lack the SKU, so the schema omits it until a normal refresh.
- Review the 11 old product paths from the Vercel comparison individually. Avoid importing retired products or redirecting unrelated URLs to the homepage.
- Verify any applicable public business and contact details. Ensure the intended website and social profiles belong to the brand.

## When the owner launches the domain

1. Connect the apex domain to the intended Hostinger app and verify HTTPS. Confirm that the proxy preserves the public Host header. Check that the sitemap, browser links, page canonicals and offer URLs agree. Configure www and HTTP redirects at the host. Check each old public origin for equivalents before redirecting or retiring it. Preserve backend requests and media access.
2. Check the final robots.txt response at the public edge. It must allow the shop, product photos and Next static assets. Check the actual Googlebot rule, CDN and any response-level robots headers. Do not unblock preview copies.
3. Confirm the final sitemap contains canonical, populated pages only. Verify Google Search Console, submit the final sitemap and use live URL Inspection on a product, category, article and home. Inspect selected canonicals after recrawling.
4. Validate Product, Offer and BreadcrumbList on the final origin with the Rich Results Test. Verify sharing previews and accessible image URLs. Confirm price and stock updates follow WooCommerce changes. Do not change webhook targets until the live endpoint and authentication are ready.
5. Check cart, guest checkout, account and confirmation routes with staging data. Keep these routes out of the sitemap and noindexed. Check that payment and account callbacks still work after the domain change.
6. Verify consent and analytics with the owner before enabling tracking. Check search coverage, merchant listings, click-through rates and mobile Core Web Vitals as real-user data arrives.

## References

- [Google crawler rules](https://developers.google.com/crawling/docs/robots-txt/robots-txt-spec)
- [Canonical URLs](https://developers.google.com/search/docs/crawling-indexing/consolidate-duplicate-urls)
- [Sitemaps](https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap)
- [Product details](https://developers.google.com/search/docs/appearance/structured-data/merchant-listing)
- [Product variants](https://developers.google.com/search/docs/appearance/structured-data/product-variants)
