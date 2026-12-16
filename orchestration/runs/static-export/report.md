**STATUS:** SUCCESS  
**MODEL / EFFORT:** GPT-6. Exact variant and effort were unavailable.  
**OBJECTIVE:** Make the MOTORA foundation exportable at `/` locally and at `/throwaway/` on GitHub Pages.

**SUMMARY:** All five concepts export 1,011 product pages and 25 category pages each. Product pages pass only the slug and look up the catalog entry after hydration. The export renders Greek by default, restores the stored document language before paint, and updates the locale without a reload. Order confirmation uses `/0N/order/?id=<orderId>`. The Pages workflow uses Node 26 to match the local runtime and includes `.nojekyll` in the artifact. [GitHub Pages workflow documentation](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)

**FILES_CHANGED:** `next.config.ts`, `package.json`, `playwright.config.ts`, `src/app/layout.tsx`, the five concept home pages and their category, product, search, and order stubs, shared path, catalog, locale, and route helpers, Playwright tests, [static preview server](scripts/serve-static.mjs), [Pages workflow](.github/workflows/pages.yml), [architecture](docs/project-architecture.md), and [README](README.md).

**VERIFICATION:** Typecheck, lint, all 18 unit tests, `npm run build`, `BASE_PATH=/throwaway npm run build`, and `npm run build:pages` passed. Playwright listed 87 tests. Static smoke tests passed in both Playwright projects at both base paths. Chromium verified client navigation, product image loading, locale restoration before hydration, and query routes at both paths with no browser errors.

| Pages preview URL path | HTTP |
|---|---:|
| `/throwaway/` | 200 |
| `/throwaway/01/` | 200 |
| `/throwaway/01/product/vn-s530c3-5/` | 200 |
| `/throwaway/images/products/oil-velnor-5w30-5l.webp` | 200 |
| `/throwaway/01` | 308 |
| `/throwaway/01/product/missing/` | 404 |

**EVIDENCE:** Both exports contained 5,201 HTML files, including error pages. Root `out/` totaled **108,667,901 bytes**. Pages `out/` totaled **111,414,207 bytes**. In the Pages build, concept 01 totaled **20,953,059 bytes** across 1,039 HTML pages and their route payloads. Its sample PDP HTML was **9,128 bytes**. [Size report](/tmp/motora-static-pages-size.log) · [Curl log](/tmp/motora-static-pages-curl.log) · [Root Chromium log](/tmp/motora-static-root-browser.log) · [Pages Chromium log](/tmp/motora-static-pages-browser.log)

**RISKS:** Full commerce journeys depend on concept implementation. The GitHub Actions workflow was verified locally through the export and artifact preparation steps only.

**REQUESTED_SHARED_CHANGES:** In `AGENTS.md`, replace `npm run build && npm run start` with `npm run build && npm run preview`.

**COMMIT:** None.