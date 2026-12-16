# Testing report

## Test strategy

The project uses Vitest for shared domain and state behavior, and Playwright for browser journeys against the exported site. The browser test contract is defined by the test IDs and semantics in `src/shared/testing/contract.ts` and exercised by `tests/e2e/contract.spec.ts` across the five concepts.

| Suite | Coverage |
|---|---|
| Unit tests | Catalog, commerce and state logic in `tests/unit/`, run with Vitest. |
| Contract journeys | Journey A covers retail search through simulated order confirmation; B covers simulated professional login and multi-SKU quick order; C covers vehicle selection, category, filters and product detail; E covers a mobile menu, search, filters, product and cart. Journey D tests gallery, comparison and evaluation in `tests/e2e/lab.spec.ts`. |
| Accessibility checks | `@axe-core/playwright` checks key concept pages and lab pages. The concept contract scans home, listing, product detail and populated cart. |
| Lab tests | Gallery navigation, comparison setup, evaluation, blind and presentation modes, data export/import, reset and axe scans. |
| Static-export smoke test | Checks representative routes, HTML and image responses, and a missing product response. |
| Desktop project | Chromium at 1440 × 1000. |
| Mobile project | Chromium at 390 × 844 using the Pixel 7 Playwright project with the stated viewport. |

Run the suites from the repository root:

```sh
npm run typecheck
npm run lint
npm run test:unit
npm run test:e2e
```

Playwright builds and serves the static export. `PW_PORT=3200` selects a different port, `CONCEPT=03,05` scopes the concept contract suite, and `PW_BASE_PATH=/throwaway` runs against the GitHub Pages path prefix. For example:

```sh
CONCEPT=03,05 PW_PORT=3200 npm run test:e2e
PW_BASE_PATH=/throwaway npm run test:e2e
```

## Verified results

The following results were measured by the orchestrator on 2026-12-16 on the final build (`main`).

| Check | Result |
|---|---|
| `npm run typecheck` | Pass. |
| `npm run lint` | Pass; 0 problems. |
| Unit tests (Vitest) | 30 passed (30). |
| Playwright at `/throwaway` with `PW_BASE_PATH=/throwaway` | 94 passed, 0 failed. |
| Responsive sweep (`scripts/sweep.mjs`) | Across all five concepts and six pages—home, category, PDP, seeded cart, pro account and pro quick order—at 360, 390, 430, 768, 1024, 1280, 1440 and 1920 px: no horizontal overflow and no touch targets under 24 px on coarse-pointer layouts (SWEEP-CLEAN ×5). |
| Screenshot pipeline (`scripts/capture.mjs`) | 125 concept captures and 10 lab captures; 0 failed. Output: `artifacts/screenshots/`. |

The Playwright total consists of 70 desktop contract tests (14 per concept), 7 lab tests and 1 static-export smoke test; the mobile project has 15 contract tests (3 per concept) and 1 static-export smoke test. The contract tests include axe checks on key pages.

## Lighthouse results

Lighthouse 12.8.2 was run against the live GitHub Pages site. Mobile uses the default throttled mobile preset; desktop uses `--preset=desktop`.

| Page | Performance mobile | Performance desktop | Accessibility | Best practices | CLS (worst) | LCP mobile |
|---|---:|---:|---:|---:|---:|---:|
| Gallery `/` | 100 | 100 | 100 | 96 | 0.000 | 1.5 s |
| `/01/` | 93 | 100 | 100 | 96 | 0.000 | 3.2 s |
| `/02/` | 98 | 100 | 100 | 96 | 0.000 | 2.4 s |
| `/03/` | 96 | 100 | 100 | 96 | 0.000 | 2.8 s |
| `/04/` | 93 | 100 | 100 | 96 | 0.000 | 3.3 s |
| `/05/` | 96 | 100 | 100 | 96 | 0.000 | 2.8 s |
| `/03/category/engine-oils/` | 92 | 100 | 98 mobile, 100 desktop | 96 | 0.000 | 3.3 s |
| `/02/product/vn-s530c3-1/` | 99 | 100 | 100 | 96 | 0.000 | 2.2 s |

No numerical Lighthouse pass thresholds were provided with the measured results, so the table reports the scores without assigning threshold pass/fail labels. The category page's mobile accessibility score is 98; its desktop score is 100. Best practices is 96 on every listed page. SEO scored 54 on every page because the prototype is marked `noindex` and has no meta descriptions; SEO was not a target.

Before the performance changes, mobile performance was 82 on `/04/`, 86 on `/01/` and 88 on `/03/`. CLS was 0.237 on the `/03/` category page and 0.134 on the `/02/` product page (desktop). The changes used responsive WebP width variants through a custom static-export `next/image` loader, preloaded hero and product-detail images with `sizes`, rendered product-detail pages at export, and reserved listing layout through hydration. Summaries are in `artifacts/lighthouse/summary.txt` and `artifacts/lighthouse/before/summary.txt`. Raw JSON is not committed (27 MB).

## Design review and refinements

An independent design review is recorded in [design-review.md](design-review.md), sections 1–7. Two refinement passes per concept were followed by visual QA, a polish round and an independent re-review in section 8. The review was performed from screenshots; its remaining observations are summarized in [known limitations](known-limitations.md).

| Concept | Refinement summary |
|---|---|
| 01 Precision Engineering | Pass 1 made quick order a numbered order grid, account pages ledger-like and listings more technical, with labelled specification cells and grouped search. Pass 2 added mobile purchase controls and filter sheets, improved focus handling and localized feedback, and reflowed product rows for narrow screens. |
| 02 Premium Automotive | Pass 1 shifted the hero to engine-bay photography, clarified product prices and VAT, and made service kits and account order actions more prominent. Pass 2 improved mobile vehicle selection, product purchase controls, filter and search dialogs, order actions and feedback. |
| 03 Automotive Marketplace | Pass 1 consolidated home best sellers, gave price and category elements a distinct visual device, improved grouped search, comparison and account views. Pass 2 added responsive product tabs and purchase controls, draft filter counts, clearer cart rows and delivery information, and localized interaction feedback. |
| 04 Racing DNA | Pass 1 introduced the diagonal pit/track hero, moved specification numerals below images, refined sentence-case controls and rebuilt search, cart and account surfaces. Pass 2 addressed phone and tablet overflow, added a contextual mobile purchase bar, improved focus behavior and reduced-motion handling, and curated service-related products. |
| 05 Professional Supply Platform | Pass 1 made listings and quick order more like procurement tools, with sorting, tier pricing, row selection and localized CSV entry. Pass 2 improved tablet search, disabled states, mobile product buying and filter ordering, with a more usable workspace tab cue. |

## Coverage limits

Automated browser testing used Chromium only. No real-device testing or screen-reader pass was run. Axe checks can find some automated accessibility issues but do not establish WCAG conformance. The visual review was based on screenshots and does not replace interaction testing in every state or assistive-technology review.
