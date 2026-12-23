# Product and colour management

The storefront product source of truth is WooCommerce. Each published colour is a separate WooCommerce product with its own slug, images, SKU, stock and price. Products that should appear as colour circles on one another's product pages share the same `_hs_color_group` value. Version 0.3.0 or newer of the included **HS Headless Checkout** WordPress plugin makes this value editable through the normal product editor.

## Where to edit the colour family

1. Install or update `wordpress/hs-headless-checkout/` and activate **HS Headless Checkout**.
2. Open **WordPress → Products** and edit a product.
3. In **Product data → General**, find **Storefront colour group** below the price fields.
4. Enter a short family ID such as `rose-dust-satin`. This is an internal grouping key, not the customer-facing colour name.
5. Give every separate colour product that belongs in the same swatch row the exact same family ID, then update each product.

For example, the separate Black, Warm Ivory and Blush Pink products all receive `rose-dust-satin`. Products with another group ID do not appear in this row.

## Add another colour circle

1. In **WordPress → Products**, duplicate the closest colour product.
2. Change the product name, permalink slug and SKU so they are unique.
3. In **Product data → Attributes**, keep exactly one customer-facing `Color` value, such as `Sage Green`.
4. Replace the product and gallery images with photographs of that colour.
5. In **Product data → General**, confirm **Storefront colour group** matches the other products in this family.
6. Confirm price and inventory, then publish or update.
7. The WooCommerce webhook copies the updated product to MySQL and the new circle appears automatically.

## Remove or move a colour circle

To temporarily hide a colour, set that WooCommerce product to Draft. To remove only its link with this family, clear or change **Storefront colour group** and update the product. To permanently remove it, use the application's deletion approval flow: WordPress deletion only marks the MySQL snapshot as deletion-pending and does not remove it automatically.

Do not add several colour values to one simple product. The sync rejects that shape because every colour must retain its own URL and image gallery.

## Edit the product accordions

With HS Headless Checkout 0.4.0 or newer, open the specific colour product in WordPress and go to **Product data → Storefront accordions**. Edit **The finer details**, **Care for your scarf**, or **Delivery & exchanges**, then click **Update**. An empty field uses the storefront default. Each colour product has its own accordion content and URL.

The product-update webhook fetches the saved fields from WooCommerce and writes them to MySQL. If the site still shows the default, check the webhook delivery in WooCommerce and confirm the receiving deployment includes accordion support. Use the [protected product sync](commerce-setup.md#woocommerce-connection) with the product ID to refresh an existing snapshot after deployment.

## Checkout

The customer stays on `/checkout` for contact details, delivery address and order summary. WooCommerce remains responsible for live totals, inventory and order creation. Only payment methods returned by the WooCommerce Store API are offered; raw card details are never posted to the Next.js application.

## Search and product page copy

Use the WooCommerce short description for the summary next to the price. The storefront also uses it for search previews. Write styling or buying advice in the long description. Use separate paragraphs and put the shade comparison in the final paragraph. The storefront displays plain text from these fields.

Set `_hs_compare_sku` to the SKU of another published product in the same colour group, or another ungrouped accessory for a gift or pin pack. The storefront resolves the SKU against the synced catalog and links only to an in-stock alternative. If the link is unavailable, the description still appears. Keep the comparison text current when retiring a shade.

Only add `_hs_size` when the measurement and unit are confirmed for that specific SKU. Leave it empty for unverified measurements. For a different size per variation, use WooCommerce variation attributes instead. Use `_hs_accordion_details` for pack contents and `_hs_accordion_care` for product-specific care guidance.

Keep existing public slugs stable. After a product update, verify the new content and SKU in the storefront following the signed webhook. A new storefront field needs a refresh of the corresponding catalog snapshots after deployment.
