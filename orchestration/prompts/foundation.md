# Worker contract — Phase C: shared technical foundation

Model: gpt-6.2-sol, effort medium. Network access is enabled for npm. Workdir: repository root (empty apart from docs/orchestration files).
Read `AGENTS.md`, `PRODUCT.md`, `orchestration/asset-plan.md` first.
Other workers are concurrently writing ONLY `public/images/**`, `assets-src/**`,
`orchestration/asset-log-*.jsonl` and `docs/design-research.md`: do not touch those.

## Objective

Create the Next.js project and all **non-visual** shared infrastructure so that five independent
concept workers can each build a complete store under `/01`…`/05` without touching shared code, and
so that one Playwright contract suite can verify all five concepts identically.

## 1. Project setup

- Next.js 16 (App Router; `next@16.5.x` is current stable on npm), React 19, TypeScript **strict**,
  Tailwind CSS v4 (global utilities only, no theme opinions), ESLint (flat config, `eslint-config-next`),
  Vitest for unit tests, Playwright (`@playwright/test` 1.66.x) + `@axe-core/playwright`.
  Verify versions with `npm view` and make sure they install and build together. Use npm.
  Do not run `create-next-app` in the non-empty root; scaffold by hand.
- Headless accessible primitives: `radix-ui` (unified package) — concepts style them themselves.
  Icons: `lucide-react`. Motion: `motion` (Motion for React) available for concepts that need it.
- Scripts: `dev` (port 3000), `build`, `start`, `typecheck` (`tsc --noEmit`), `lint`, `test:unit`,
  `test:e2e`, `screenshots` (placeholder script file is fine; lab worker fills it later).
- `next.config.ts`: images local only (no remote patterns), `formats: ['image/avif','image/webp']`.
- Root `src/app/layout.tsx`: minimal and **visually neutral**: `<html lang>` from the locale cookie,
  a CSS reset in `src/app/globals.css` (Tailwind import + reset only — no colours, no fonts beyond
  `system-ui`), providers. It must not load any concept font or concept CSS.
- Placeholder pages so the build passes: `/` (simple list of links to /01…/05, /compare, /evaluate),
  `/compare`, `/evaluate`, and for each concept `src/app/0N/page.tsx` + `src/app/0N/layout.tsx`
  rendering a plain "Concept N — under construction" (concept workers will replace the whole folder).
  Next.js route folders named `01`…`05` are valid; verify they route correctly.

## 2. Brand + concept registry (`src/shared/config/`)

- `brand.ts`: `BRAND = { name: 'MOTORA', city: 'Κατερίνη', cityEn: 'Katerini', region: 'Πιερία', phone: '+30 2351 000 000 (δείγμα)', email: 'hello@motora.example', ... }`
  Single source of the placeholder name. Note in a comment that it is a temporary, uncleared name.
- `concepts.ts`: ids `'01'..'05'`, slugs, names (el/en): 01 Precision Engineering / Τεχνική Ακρίβεια,
  02 Premium Automotive / Premium Αυτοκίνηση, 03 Automotive Marketplace / Αγορά Ανταλλακτικών,
  04 Racing DNA / Αγωνιστικό DNA, 05 Professional Supply Platform / Επαγγελματική Πλατφόρμα Προμηθειών.
  Include placeholder fields `palette: string[]`, `fonts: {display, text}`, `descriptionEl`, `descriptionEn`
  (concept workers will tell the orchestrator the final values).

## 3. Catalog (`src/shared/data/`)

Types in `src/shared/domain/types.ts`. Money is **integer cents**.

Product fields: `sku` (internal, e.g. `MT-10234`), `slug`, `manufacturerRef`, `ean` (13-digit, EAN-like,
valid check digit, prefix `200`–`299` = in-store/internal range so it is clearly not a real GTIN),
`brand`, `title {el,en}`, `shortDescription {el,en}`, `description {el,en}`, `categoryId`,
`subcategoryId?`, `retailPriceCents` (consumer price **incl. VAT 24%**), `proPriceCents`
(professional net price **excl. VAT**), `quantityBreaks: {minQty, proPriceCents}[]`, `vatRate` (0.24),
`stock: {status: 'in_stock'|'low_stock'|'on_request'|'out_of_stock', qty?: number, leadTimeDays?: [min,max]}`,
`packaging {el,en}` (e.g. "Δοχείο 5 L"), `unit`, `packSize?`, `weightKg`, `images: string[]`
(paths under `/images/products/`, first = main; use the keys from the asset plan; add `--alt` where the
plan lists it), `specs: {label {el,en}, value {el,en} | string}[]`, `compatibility: vehicleId[]`,
`crossReferences: {brand: string, ref: string}[]` (use fictional cross-ref brands too),
`relatedSkus: string[]`, `deliveryEstimate`, `tags`, `isCurated: boolean`.

- `products.ts`: **at least 64 hand-written curated products** across: engine oils, transmission oils
  (gear/ATF), lubricants & fluids (grease, coolant, brake fluid), oil filters, air filters, fuel filters,
  cabin filters, batteries, drive belts, timing belts & kits, workshop consumables. Fictional brands
  only: VELNOR, DRAVA, KORVEX, PURALIS, VOLTARK, TORVIK, WERKA (see asset plan). Realistic Greek titles
  and copy (e.g. "Λιπαντικό κινητήρα VELNOR Synthetic 5W-30 C3, 5 L"), realistic but fictional specs
  (ACEA/API-style grades are fine as technical descriptors, but **no OEM approval claims**), sensible
  Greek-market prices. Each curated product maps to one of the asset-plan image keys (several SKUs may
  share an image, e.g. different viscosities sold in the same jug style — pick the closest key).
  Include deliberately: ≥3 `out_of_stock`, ≥4 `on_request`, ≥4 `low_stock`, products with quantity
  breaks, a few very long titles (to test wrapping), bulk/workshop packs (20 L pail, glove boxes ×10).
- `fixtures.ts`: deterministic generator (seeded PRNG, no `Math.random`) producing ~940 additional
  SKUs (total ≈ 1,000+) by systematic variation of the curated set (viscosities, sizes, filter
  dimensions, battery capacities, belt lengths…), reusing curated image keys. `isCurated: false`.
  A comment and exported constant must state fixtures are synthetic demo data.
- `categories.ts`: two-level tree with el/en names, slugs, icon hint string, image key.
- `vehicles.ts`: ~25 illustrative vehicles common in Greece/Cyprus (passenger cars, vans, light trucks:
  e.g. Toyota Yaris, VW Golf, Fiat Panda, Peugeot 208, Hyundai i20, Opel Corsa, Skoda Octavia,
  Mercedes-Benz Sprinter, Ford Transit, Iveco Daily, Fiat Ducato, Nissan Navara…), structured as
  make → model → engine/year-range with ids. Compatibility mapping must be deterministic and is
  explicitly "ενδεικτική" (illustrative).
- `pro-account.ts`: fictional Greek workshop "Συνεργείο Αφοί Δημητρίου Ο.Ε." (fictional), Katerini,
  sample VAT number clearly marked as sample (e.g. `EL 000000000 (δείγμα)`), customer price tier
  (extra discount percentage on pro prices), credit terms (30 days), credit limit/used, delivery
  addresses, **previous orders** (6–8, with statuses: delivered, shipped, processing, cancelled; lines
  referencing curated SKUs), **saved purchasing lists** (3, e.g. "Service μικρών ΙΧ", "Φορτηγά — φίλτρα",
  "Αναλώσιμα συνεργείου"), **frequently purchased** SKUs, **sample invoices** (each flagged
  `isSample: true`, numbered `ΔΕΙΓΜΑ-…`), open **quotes** (RFQ) with statuses, users of the account.
- `shipping.ts`: methods with ids `pickup-katerini` (free), `own-fleet-pieria` (same/next day local
  delivery), `courier-gr` (1–2 days, free above threshold), `courier-cy` (Cyprus, 3–5 days),
  `pallet-freight` (bulk). Price rules by country and cart total.

Export test fixtures (`src/shared/testing/fixtures.ts`): an in-stock curated SKU with a unique
searchable title word, an `out_of_stock` SKU, an `on_request` SKU, a brand name to search, a
manufacturer reference to search, a query that returns zero results, a vehicle (make/model/engine ids)
plus a category slug that has compatible products, and 3 SKUs + quantities for quick-order tests.

## 4. Domain logic (`src/shared/domain/`) — pure, framework-free, unit tested

- `pricing.ts`: VAT (GR 24 %, CY 19 %), gross/net conversion, retail vs professional unit price,
  quantity breaks, customer-tier discount, line/subtotal/VAT/shipping/total computation for a given
  `{audience: 'retail'|'pro', vatMode: 'incl'|'excl', country: 'GR'|'CY'}`. `formatPrice(cents, locale)`
  with `Intl.NumberFormat` (`el-GR` → `1.234,50 €`, `en` → `€1,234.50` or el style — document choice).
- `cart.ts`: reducer + selectors (add, remove, setQty, clear, merge), max qty rules, no adding
  `out_of_stock`, `on_request` lines flagged with lead time.
- `search.ts`: Greek-aware normalisation (lowercase, strip tonos/diacritics, final sigma, Greek↔Latin
  transliteration for common terms like "λαδι/ladi/oil", "φιλτρο/filtro/filter"), tokenised scoring over
  title el+en, brand, category, SKU, manufacturerRef, EAN, cross-references; exact-code match boosting;
  `suggest(query, limit)` returning products, categories, brands and "search by code" hints;
  must handle 1,000+ SKUs fast (precompute an index once).
- `filters.ts`: facets (category, brand, availability, price range, viscosity/specs where relevant,
  vehicle compatibility), apply/remove, sort (`relevance`, `price-asc`, `price-desc`, `name`),
  pagination; URL-query (de)serialisation helpers so concept pages can keep filters in the URL.
- `quick-order.ts`: parse free text / pasted CSV lines like `MT-10234 4`, `MT-10234;4`,
  `MT-10234 x4`, EAN or manufacturer ref instead of SKU; returns resolved lines, unknown codes,
  duplicates merged, quantity errors.
- `checkout.ts`: validation for Greek/Cypriot checkout: required fields, email, phone (+30 / +357,
  10-digit Greek mobiles/landlines), postal code (GR 5 digits, CY 4 digits), optional invoice with
  ΑΦΜ (9 digits), messages in el/en. Never collects card data — payment methods are labels only
  (card *simulated*, bank transfer, cash on delivery, account credit for pro).
- `orders.ts`: create a simulated order (`MT-2026-xxxxx`), repeat order → cart lines (skip
  unavailable, report them), RFQ creation.

## 5. i18n (`src/shared/i18n/`)

`Locale = 'el'|'en'`, default `el`. Cookie `motora-lang` read in the root layout (server) so there is
no language flash; `LocaleProvider`, `useLocale()` returning `{locale, setLocale, t}`; `setLocale`
writes the cookie and refreshes. A shared dictionary of **common commerce terms** (cart, checkout,
availability labels, VAT labels, validation messages, units…) with natural Greek — concept workers keep
their own marketing copy in their own folders. Include the brief's terminology exactly:
Αναζήτηση ανταλλακτικών, Αναζήτηση με κωδικό, Επιλέξτε το όχημά σας, Λιπαντικά κινητήρα, Φίλτρα λαδιού,
Άμεσα διαθέσιμο, Κατόπιν παραγγελίας, Προσθήκη στο καλάθι, Επαγγελματικός λογαριασμός,
Γρήγορη παραγγελία, Ζητήστε προσφορά, Τεχνικά χαρακτηριστικά, Συμβατά οχήματα,
Επαναλαμβανόμενες παραγγελίες. Helpers: `localized(field, locale)`, date/number formatters.

## 6. Client state (`src/shared/state/`) — concept-isolated, persisted

- One store per concept: `ConceptStateProvider conceptId="03"` (wrap in each concept layout) +
  hooks: `useCart()`, `useWishlist()`, `useAuth()` (guest ↔ simulated pro login, no credentials:
  `loginAsDemoPro()`, `logout()`), `usePriceDisplay()` (vat mode incl/excl, default incl for guest,
  excl for pro; toggle), `useVehicle()` (selected vehicle), `useOrders()` (orders placed in the demo +
  repeat), `useQuotes()`, `useSavedLists()`, `useCheckoutDraft()`, `useDemoReset()`.
  Pricing helpers bound to the current audience: `usePricing()` → `{unitPrice(product, qty), format, ...}`.
- Persistence: `localStorage` key `motora-lab:v1:<conceptId>:<slice>`. Concepts never share state.
  Hydration-safe (no mismatch warnings; render server-consistent defaults then hydrate).
- **Preview isolation**: if the page runs inside an iframe (`window.self !== window.top`) or the URL
  has `?preview=1`, all slices use in-memory + `sessionStorage` key prefix `motora-lab:preview:` so
  comparing designs never modifies real shopping state.
- `resetDemo(conceptId)` and `resetAllDemos()`.
- Lab-level flags in `src/shared/state/lab.ts`: presentation mode, blind mode (localStorage
  `motora-lab:v1:lab:*`), readable from any page.

## 7. Lab bar (the only shared visible element inside concepts)

`src/shared/lab-bar/LabBar.tsx`: a tiny, neutral, unobtrusive control (bottom-left, collapsed to a small
"Lab" button) rendered by each concept layout. Expanded it offers: back to gallery (`/`), reset this
concept's demo state (`data-testid="lab-reset"`), and the prototype notice (el/en): "Πρωτότυπο σχεδίασης:
τιμές, διαθεσιμότητα, μάρκες και συμβατότητες είναι ενδεικτικά." Hidden in presentation mode, in
iframes/preview, and when printing. Self-contained CSS module, neutral greys, accessible.

## 8. Test contract (`src/shared/testing/contract.ts`) + Playwright suite

Export `TID` constants for these `data-testid` values and document each in JSDoc. Concepts must apply
them. Native elements are required where noted so one suite works across five designs.

```
header/global: search-input (the primary search <input>; may be revealed by search-toggle on mobile),
  search-toggle (optional), search-suggestions (listbox container), search-suggestion (option),
  mobile-menu-toggle, mobile-menu, lang-el, lang-en (buttons; may live inside the mobile menu),
  cart-link (link to cart) with cart-count (element whose data-count = item count),
  wishlist-link, account-link, quick-order-link, vat-toggle (button, data-mode="incl"|"excl")
vehicle: vehicle-selector, vehicle-make, vehicle-model, vehicle-engine (NATIVE <select>s), vehicle-apply,
  vehicle-current (shows chosen vehicle), vehicle-clear
listing: product-card (data-sku), product-card-link, product-card-add (quick add, optional per card),
  results-count (data-count), filter-toggle (mobile), filter-panel, filter-option (native checkbox input,
  data-facet, data-value), active-filter (data-facet, data-value; clicking removes), clear-filters,
  sort-select (NATIVE <select>, values relevance|price-asc|price-desc|name), pagination-next,
  empty-results
pdp: pdp-title, pdp-price (data-cents = unit price currently displayed), pdp-stock
  (data-status), pdp-gallery, pdp-gallery-thumb, pdp-gallery-main, pdp-qty-input (native number input),
  pdp-qty-inc, pdp-qty-dec, pdp-add-to-cart (disabled or replaced by pdp-notify for out_of_stock),
  pdp-notify, pdp-wishlist (aria-pressed), pdp-specs, pdp-compatibility, pdp-quote
cart: cart-line (data-sku), cart-line-qty (native number input), cart-line-inc, cart-line-dec,
  cart-line-remove, cart-subtotal (data-cents), cart-total (data-cents), cart-empty, cart-checkout,
  shipping-option (native radio inputs, value = shipping method id)
checkout: checkout-form with native inputs named firstName,lastName,email,phone,address,city,
  postalCode,country(select GR|CY); field errors linked via aria-describedby + aria-invalid;
  checkout-submit; checkout-error-summary
confirmation: order-confirmation, order-number
account: pro-login, pro-logout, account-company, account-orders, repeat-order (data-order-id),
  saved-list, invoice-row, quote-request, quote-form, quote-submit, quote-success
quick order: quick-order-input (textarea), quick-order-parse, quick-order-line (data-sku),
  quick-order-error, quick-order-add-all
favorites: favorites-list, favorite-item (data-sku), favorites-empty
contact: contact-form, contact-submit, contact-success
```

Route contract (each concept must implement): `/0N`, `/0N/category/[slug]`, `/0N/search?q=`,
`/0N/product/[slug]`, `/0N/cart`, `/0N/checkout`, `/0N/order/[id]`, `/0N/account`,
`/0N/quick-order`, `/0N/favorites`, `/0N/contact`. Export `conceptRoutes(id)` helper.

Write `tests/e2e/contract.spec.ts`: parametrised over `process.env.CONCEPT` (comma list, default all
five) and covering the brief's journeys A (retail: home→search→product→cart→checkout→confirmation),
B (pro: home→pro login→quick order→multi-SKU→cart), C (discovery: home→vehicle→category→filters→
filter removal→PDP), E (mobile 390×844: menu→search→filters→product→cart), plus: language switching,
cart calculations (subtotal = Σ displayed line totals; qty update), VAT toggle changes displayed price,
out-of-stock cannot be added, on-request shows lead time, empty search results, empty cart, wishlist
add/remove, reload persistence, quote request, contact form validation, keyboard navigation smoke
(tab to search and submit), and an axe scan (serious/critical violations fail) of home, listing, PDP,
cart. Use `tests/e2e/helpers.ts` for navigation helpers. `playwright.config.ts`: `webServer` runs the
production server on `PW_PORT` (default 3100), `reuseExistingServer: true`; projects desktop
1440×1000 and mobile 390×844 (mobile project only runs the mobile journey + smoke). Tests for
concepts that still show the placeholder will fail — that is expected now; verify the suite at least
compiles (`npx playwright test --list`).

## 9. Unit tests

Vitest for pricing (VAT, breaks, tiers, rounding), cart, search (accent-insensitive Greek,
transliteration, SKU/EAN/ref exact match, empty), filters, quick-order parsing, checkout validation,
fixtures determinism (same output twice, ≥1,000 SKUs, unique SKUs/EANs/slugs, every image path exists
in `orchestration/asset-plan.md` keys).

## Acceptance criteria

- `npm run typecheck`, `npm run lint`, `npm run test:unit`, `npm run build` all pass.
- `npx playwright test --list` lists the suite.
- `npm run dev` serves `/`, `/01`…`/05`, `/compare`, `/evaluate`.
- No visual design decisions leak into shared code (no colours/fonts except the neutral LabBar).
- Write `docs/project-architecture.md` (architecture, folder ownership, state isolation, preview
  isolation, test contract, how to add a concept) and a short `README.md` (run/test commands).

Report in the AGENTS.md format. Do not commit.
