# MOTORA Design Lab architecture

## Ownership and routes

- The foundation worker owns the root layout, its neutral reset, project tooling, `src/shared` and the browser contract. The root layout exports Greek HTML and supplies `LocaleProvider`.
- Each concept worker owns `src/app/0N` and `src/concepts/0N`. Wrap the concept layout in `ConceptStateProvider` with its ID and render `LabBar` inside it. Concept styles and fonts belong in the concept layout or its components. Import pure functions, data, hooks and contract helpers from `src/shared`.
- The lab worker owns the gallery, compare and evaluation UI in `src/lab` and its App Router entry points. Use the registry in `src/shared/config/concepts.ts` and link to concepts as routes.
- Shared product image paths come from `orchestration/asset-plan.md` and resolve under `public/images/products`. Concept photography lives in the matching `public/images/concepts/0N` directory. The central working name and contact details live in `src/shared/config/brand.ts`.

## Static export

- `next build` writes the site to `out/`. `BASE_PATH` is empty for local builds and `/throwaway` for the Pages build. Keep the route tree build-time renderable. Avoid request-time server APIs such as `cookies()`, `headers()` and the server page `searchParams` prop, as well as API route handlers, middleware/proxy, server actions and ISR.
- Give `next/link` and `router.push` the base-free route from `conceptRoutes()`. They add the base path automatically. Use `withBase()` from `src/shared/config/paths.ts` for raw root-relative URLs in `window.location`, download links and inline CSS. Use `assetPath('/images/…')` or `assetPath('/lab/…')` for public assets, including string sources passed to `next/image`. The catalog's `product.images` entries already include the build's base path. Use those entries directly as image sources.
- In `category/[slug]/page.tsx`, use `export { allCategorySlugs as generateStaticParams } from '@/shared/data/categories'`. This includes the subcategories. In `product/[slug]/page.tsx`, use `export { allProductSlugs as generateStaticParams } from '@/shared/data/catalog'`. This includes the curated catalog and all generated fixtures. Set `export const dynamicParams = false` on both pages. Pass just the slug to the product Client Component and use `useProductBySlug(slug)` for the post-hydration catalog lookup.
- Use `/0N/order/?id=<orderId>` for order confirmation and `/0N/search/?q=<query>` for search. In both routes, read the query via `useSearchParams()` in a Client Component beneath a `Suspense` boundary. Use the same pattern for filter query parameters on category pages.

## Commerce APIs

`src/shared/data/catalog.ts` exports `PRODUCTS`, `PRODUCT_BY_SKU`, `PRODUCT_BY_SLUG` and `CATALOG_BRANDS`. The catalog combines curated products with seeded synthetic variants. `CATEGORIES` provides the two-level navigation tree and `VEHICLES` provides make → model → engine IDs. Compatibility is illustrative. The professional account, prior orders, invoices and quote examples are sample data.

`src/shared/domain` contains pure pricing, search, cart, filter, checkout, quick-order and order operations. Money is integer cents. Retail catalog prices include Greek VAT and pro prices are net. Pricing calculates the highest eligible quantity break before a professional tier discount. It rounds unit cents before multiplying by quantity. `cartTotals` exposes the payable gross `totalCents` and the displayed `subtotalCents` for the chosen VAT mode. Pass the selected shipping method and the Pieria eligibility flag when calculating shipping. An unavailable method yields `shippingAvailable: false`; offer methods from `shippingOptions` for the selected destination. Greek currency formatting is `1.234,50 €` with a nonbreaking space. English formatting uses `€1,234.50`.

Use `searchProducts` for results and `suggest` for products, categories, brands and code hints. `applyFilters`, `getFacets` and `sortProducts` can accept a display-price function. `parseListingQuery` and `serializeListingQuery` use repeated parameters for multi-select facets, integer cents for price bounds and one-based page numbers. The `vehicle` facet uses engine IDs.

Use `useLocale()` from `src/shared/i18n/LocaleProvider` for `locale`, `setLocale` and the common dictionary. Use localized fields for shared data and keep marketing copy inside the concept. The locale switch updates content in the current document and persists the selection under `motora-lab:v1:lang` in local storage. On reload, the root layout's inline script restores the document language before paint. The provider hydrates with the Greek build default and then reads the browser preference.

## State and preview isolation

The concept hooks live in `src/shared/state`. The provider renders shared defaults on the server and during hydration, then reads browser storage. Persistent slices use `motora-lab:v1:<conceptId>:<slice>`. Cart counts sum quantities. `useCart().items` includes the product, quantity, on-request indicator and lead time. `useAuth()` supplies the simulated account and `usePricing()` applies its audience, tier, country and VAT mode. `useOrders()` creates and repeats sample orders, `useQuotes()` handles RFQs, and `useSavedLists()` manages purchasing lists. Use sample information in all forms. Checkout contact details live in memory, and only checkout controls are persisted.

Iframe sessions and standalone URLs with `?preview=1` use session storage under `motora-lab:preview:<conceptId>:<slice>`. A mounted provider stays in preview after a client-side navigation. Keep `preview=1` on links that can open a fresh tab or hard-load a page outside the iframe. The Lab bar is hidden in preview, presentation mode and print. `useDemoReset()` clears the mounted concept in its active storage scope. The lab can call `resetDemo` and `resetAllDemos`. Presentation and blind mode are available via `useLabFlags()` and stored under `motora-lab:v1:lab:*`.

## Portable browser contract

`src/shared/testing/contract.ts` lists the test IDs with the required semantics and attributes. Use `conceptRoutes(id)` for store URLs, including `routes.order(orderId)` for the confirmation query and `routes.search(query)` for search. Use the native controls specified by the contract and use `noValidate` on checkout so its feedback can use a visible error summary, and wire field errors with `aria-invalid` and `aria-describedby`. Keep `data-cents` synchronized with the rendered amount on price and cart line elements. Use the English facet keys from `FACETS`, for example `data-facet="brand"` with `data-value="KORVEX"`. Include the on-request lead time inside `pdp-stock`. `src/shared/testing/fixtures.ts` provides test products, search codes and a known compatible vehicle.

Run `npm run test:e2e` for the desktop and 390 × 844 mobile contract. `CONCEPT=03,05` scopes both projects. Use `PW_BASE_PATH=/throwaway` to build and serve under the Pages prefix, and navigate with the relative helper in `tests/e2e/helpers.ts` so the prefix is preserved. The desktop project covers retail, professional and vehicle-led browsing plus store behavior and axe scans. The mobile project runs the mobile journey and tagged smoke tests.

## Adding a concept

1. Register the new ID, names and metadata in `src/shared/config/concepts.ts`. If expanding beyond the five designs, update the gallery and comparison selection to include the new ID.
2. Create the route tree in `src/app/<id>` and the concept's components, text and styles in `src/concepts/<id>`.
3. Connect the concept provider, Lab bar, shared data and domain hooks, then add the contract attributes to the concept's controls.
4. Run the unit, build and scoped browser commands before handing off to the orchestrator.
