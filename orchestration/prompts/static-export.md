# Worker contract — make the foundation GitHub Pages compatible (static export)

Model: gpt-6.2-sol, effort medium. Network enabled (npm). Workdir: repository root (main checkout).
Read `AGENTS.md`, `docs/project-architecture.md`, and the foundation you are adapting
(`next.config.ts`, `src/app/layout.tsx`, `src/shared/**`, `playwright.config.ts`, `tests/e2e/**`, `package.json`).

## Why
The owner will share the prototypes through **GitHub Pages** at
`https://georgiosbalatzis.github.io/throwaway/`. Pages serves static files only. Every concept will be
built on this foundation, so it must be static-export-correct now.

## Requirements
1. `next.config.ts`: `output: 'export'`, `trailingSlash: true`, `images: { unoptimized: true }`,
   `basePath`/`assetPrefix` from env `BASE_PATH` (empty locally, `/throwaway` on Pages). Expose it as
   `NEXT_PUBLIC_BASE_PATH`.
2. `src/shared/config/paths.ts`: `assetPath(p)` (prefixes basePath for `/images/...`, `/lab/...`) and
   `withBase(p)` for any non-`next/link` URL (window.location, `<a download>`, CSS urls set inline).
   Make catalog image paths resolve through `assetPath` (either in data accessors or a `productImage()`
   helper) so every `<img>`/`next/image` src works under `/throwaway`. Document: `next/link` and
   `router.push` already add basePath; raw strings do not.
3. Locale without server cookies: remove `cookies()` and any other dynamic server API. Locale persists
   in `localStorage` (`motora-lab:v1:lang`); static HTML renders Greek; an inline script in the root
   layout sets `document.documentElement.lang` before paint; `LocaleProvider` switches after hydration
   without hydration-mismatch warnings. Switching language must not require a reload.
4. Dynamic routes:
   - `/0N/category/[slug]` → `generateStaticParams` over all categories (and subcategories if routed).
   - `/0N/product/[slug]` → `generateStaticParams` over **all** products (curated + fixtures). Export a
     shared helper `allProductSlugs()` / `allCategorySlugs()` so concept workers just re-export them.
     Keep per-page HTML small (concept PDPs should read the product client-side from the catalog by slug
     and render; measure `out/` size for one concept with a placeholder PDP and report it).
   - **Order confirmation changes to `/0N/order/?id=<orderId>`** (static page reading the query with
     `useSearchParams` inside `<Suspense>`); update `conceptRoutes()` and the test contract docs.
   - Search stays `/0N/search/?q=`.
   - Set `dynamicParams = false` where required by export.
5. Remove/replace anything incompatible with export (route handlers, middleware, server actions,
   `headers()`, `cookies()`, ISR). Update placeholder concept pages to include the
   category/product/order route stubs with `generateStaticParams` so `npm run build` exports cleanly.
6. Static server for tests and local preview: `scripts/serve-static.mjs` (no new deps: node:http) that
   serves `out/` at an optional base path with trailing-slash/index.html resolution and 404.html.
   Scripts: `build` (export), `preview` (`node scripts/serve-static.mjs --port 3000`),
   `build:pages` (`BASE_PATH=/throwaway next build`). `playwright.config.ts` webServer → serve `out/`
   on `PW_PORT` (default 3100); tests must pass both with and without a base path (add `PW_BASE_PATH`
   env and use relative navigation through a helper).
7. GitHub Actions `.github/workflows/pages.yml`: on push to `main` + manual dispatch; Node 22+ (match
   local major if possible); `npm ci`; `npm run build:pages`; `actions/configure-pages`,
   `actions/upload-pages-artifact` (path `out`), `actions/deploy-pages`; permissions `pages: write`,
   `id-token: write`; concurrency group `pages`. Add `out/.nojekyll` creation (Next uses `_next/`).
8. Update `docs/project-architecture.md` (static-export rules every concept must follow: no server
   APIs, use `assetPath`, `generateStaticParams` re-exports, `/order/?id=`, Suspense around
   `useSearchParams`) and `README.md` (preview, Pages build, URL).

## Acceptance
`npm run typecheck`, `npm run lint`, `npm run test:unit`, `npm run build` (local, no base path) and
`BASE_PATH=/throwaway npm run build` both succeed; `node scripts/serve-static.mjs --base /throwaway`
serves `/throwaway/`, `/throwaway/01/`, a product page and an image (verify with curl, report status
codes); `npx playwright test --list` works. Report `out/` total size and page count.

Report in AGENTS.md format. Do not commit.
