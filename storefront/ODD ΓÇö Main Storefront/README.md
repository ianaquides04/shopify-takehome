# ODD — The Uncommon Department

A configurable Shopify storefront built with Liquid, CSS, and lightweight vanilla JavaScript. The theme uses Shopify's native collections, product forms, cart, checkout, customer newsletter form, and Theme Editor sections.

## Preview locally

1. Install and authenticate the [Shopify CLI](https://shopify.dev/docs/api/shopify-cli).
2. Open a terminal in this theme directory (`storefront/ODD — Main Storefront`).
3. Run the theme linter:

   ```powershell
   shopify theme check
   ```

4. Start a development preview for a development store:

   ```powershell
   shopify theme dev --store your-store.myshopify.com
   ```

Shopify CLI prints a local preview URL. Replace the example store domain with a store you are authorized to access.

## Configure in Shopify Admin

- Add products and collections; homepage shelves use Shopify collection/product data and can be assigned a collection in the Theme Editor.
- Add images to the hero, category, and editorial sections for a fully art-directed storefront. Designed graphic fallbacks appear when images are not configured.
- Select navigation and footer menus in the Header and Footer section settings.
- Review the announcement, homepage copy, category links, and collection shelves in **Online Store → Themes → Customize**.
- Set up Shopify's customer email marketing consent and shipping/tax settings in Admin as appropriate for the store.

## Theme features

- Dark-by-default / light theme toggle with a saved browser preference.
- Configurable editorial homepage sections and responsive product cards.
- Shopify collection sorting, storefront filters, and pagination.
- Product variant and quantity selection using Shopify's native product form.
- Native cart updates, line removal, cart note, totals, and checkout.
- Keyboard focus styles, skip link, reduced-motion support, and mobile navigation.

The theme contains no bundled product catalog; product imagery and content come from the connected Shopify store.
