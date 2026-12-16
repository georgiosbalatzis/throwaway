# Known limitations

## Prototype behavior

This is a design prototype, not a production store. Product catalog, prices, availability, delivery, professional account details, invoices, quotes, vehicle mappings and order history are sample data. Generated fixture products use synthetic SKU values; they are not supplier or manufacturer identifiers.

Professional login is a simulated mode switch. It does not authenticate a user or connect to a business account. Checkout, quote and contact forms provide local simulated outcomes. No payment is processed and no email is sent. Simulated orders and other demo state are stored in browser `localStorage`; checkout contact details remain in memory for the current simulated checkout.

Vehicle compatibility is indicative and must not be used to select a real replacement part. Example vehicles and compatibility mappings are illustrative.

The site is a static export for GitHub Pages. Order confirmation uses a query string such as `/01/order/?id=…`, and search uses `/01/search/?q=…`; these values are read in the browser because the static host does not run request-time server code.

## Images and fonts

Product and concept photographs are AI-generated illustrations. Product packshots use fictional brands and packaging. Some packshots do not fill the requested portion of the frame; several image-worker logs note tight or small framing. The same adult male model recurs in several concept photographs. In-page crops can remove details visible in the source files. Concept 03 has one specific font-subset exception: its Saira Semi Condensed display font is configured with Latin only, while its Roboto text face includes Greek. Other concept font files are configured with Greek subsets.

The concept layouts use `next/font/google`, which fetches fonts at build time and bundles them into the export. Fonts are self-hosted by the site at runtime; they are not requested from Google Fonts in visitors' browsers.

## Browser and accessibility coverage

The verified browser runs used Chromium. Other browser engines and real devices were not tested. No screen-reader pass was performed. Automated axe checks are limited to selected pages and states; they are not a WCAG conformance claim. Visual review was performed from screenshots, so it does not cover every interaction state.

The independent re-review in [design-review.md](design-review.md) recorded remaining evidence gaps and visual issues. The mobile active-profile evaluation view extended beyond the 390 px viewport in the reviewed capture. Open search suggestions and mobile filter sheets were not shown in the re-review screenshots, so those visual states could not be confirmed there.

## Concept-specific tradeoffs

These are limitations documented in the concept notes and review; they describe the prototype's current scope.

| Concept | Limitation |
|---|---|
| 01 Precision Engineering | The product detail page has no recommendation section. The narrow listing is dense, and the mobile filters require opening a sheet. |
| 02 Premium Automotive | Product detail pages have no accessory or alternative-products section. The editorial product grid is intentionally less dense than the marketplace concept. |
| 03 Automotive Marketplace | The comparison tray is limited to three products. Dense listings can be long on small screens. |
| 04 Racing DNA | The header is tall and not sticky. Some catalog-derived specification numerals are generic. Shipping selection resets on reload. Quick order does not support CSV upload. |
| 05 Professional Supply Platform | The restrained visual direction is less emotive for retail browsing. Account and fleet data are local demo state. |

The shared catalog and vehicle dataset are illustrative rather than exhaustive. Product variants may share a generated packshot, and compatibility does not replace a fitment check against authoritative parts data.
