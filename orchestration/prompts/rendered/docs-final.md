# Contract: final documentation (docs only)

Repository: `/Users/giorgos/WebstormProjects/auto-parts-design-lab` (main checkout, branch `main`).
Write only these files. Do not commit, and do not edit code.
- `docs/asset-manifest.md` (new)
- `docs/testing-report.md` (new)
- `docs/known-limitations.md` (new)
- `README.md` (update)

Language: English, plain and factual. Use sentence case headings and short paragraphs. Use tables
where data is tabular. Do not use marketing language. Never invent numbers: every figure must come
from a file you read or from the verified results block below. If something is unknown, say so.

## Sources to read
- `orchestration/asset-plan.md`
- `orchestration/asset-log.jsonl` (if present)
- `orchestration/runs/*/report.md` (image workers)
- `ls -R public/images public/lab`
- `docs/design-review.md`
- `docs/concepts/*.md` (Pass 1 and Pass 2 sections)
- `docs/project-architecture.md`
- `package.json`, `playwright.config.ts`, `tests/**`
- `.github/workflows/pages.yml`
- `orchestration/runs/metrics.jsonl`
- `git log --oneline`

## 1. `docs/asset-manifest.md`
- How the images were produced: Codex built-in image generation, optimised with cwebp. Nothing was
  downloaded, licensed or hotlinked.
- The prompt rules: no real logos, badges, liveries or plates.
- The fictional brand table.
- An inventory table with path, subject, used by (concept or shared), dimensions where available, and
  known issues.
  - Count the files and group them by folder.
  - The asset log and worker reports list known issues. Include the same adult male model recurring
    across several concept photos.
- Fonts: the Google Fonts families per concept (from `src/shared/config/concepts.ts` and the concept
  layouts), all with Greek subsets, licensed under the SIL OFL.
- Icons: `lucide-react` (ISC).
- Gallery previews in `public/lab`: how they are generated (`scripts/capture.mjs`).

## 2. `docs/testing-report.md`
- Test strategy:
  - unit tests (Vitest)
  - the parametrised contract suite `tests/e2e/contract.spec.ts` (the testid contract in
    `src/shared/testing/contract.ts`, journeys A–E, axe checks)
  - lab tests
  - static smoke tests
  - the desktop and mobile projects
  - how to run them locally and at `/throwaway`
- Results: use ONLY the verified results block below.
- Lighthouse: use the block below. Where a page misses a target, state it.
- What automated tests do not cover: no screen-reader pass, no real devices, axe is not a WCAG
  conformance claim, and visual review was done from screenshots.
- The independent design review and the refinement passes: summarise what changed per concept, from
  the concept docs.

## 3. `docs/known-limitations.md`
Cover these points; check each against the code before writing it:
- Prototype only.
- Sample data.
- Simulated professional login.
- No real payments or emails; orders live in localStorage.
- Static export on GitHub Pages: `/order/?id=` uses a query string, and so does search.
- Fixture SKUs are generated.
- Vehicle compatibility is indicative.
- Image limitations.
- Fonts load from Google at runtime, if that is the case; check how `next/font` is used. With
  `next/font` they are self-hosted at build time, so state whichever applies.
- Browser support tested: Chromium only.
- Accessibility caveats.
- The remaining review items not done, collected from the "not done" notes in the concept docs.

## 4. `README.md`
Fix outdated statements:
- The Node version: check `package.json` engines and `.nvmrc`; the project runs on Node 26.
- Remove the "Phase C placeholders" sentence and any similar stale text.

Add:
- A short "What this is" section.
- Links to the live site: https://georgiosbalatzis.github.io/throwaway/, plus `/01/`–`/05/`,
  `/compare/` and `/evaluate/`.
- A table of the five concepts: route, name, one-line direction.
- How to present the lab: gallery, then blind evaluate, then compare, then concepts. Refer to
  `docs/evaluation-guide-el.md`.
- Links to all the docs.
- Where the screenshots are: `artifacts/screenshots/`.

Keep the existing command blocks if they are still correct; verify against `package.json` scripts.

## Verified results block
All results below were measured on 2026-12-16 on the final build (main), by the orchestrator. Use them verbatim.

- `npm run typecheck`: pass. `npm run lint`: pass (0 problems).
- Unit tests (Vitest): 30 passed (30).
- Playwright against the static export at `/throwaway` (`PW_BASE_PATH=/throwaway`): **94 passed, 0 failed**.
  - Desktop project (1440×1000): 70 contract tests (14 per concept × 5), 7 lab tests and 1 static-export smoke test.
  - Mobile project (390×844): 15 contract tests (3 per concept) and 1 static-export smoke test.
  - The contract tests include axe checks (`@axe-core/playwright`) on key pages.
- Responsive sweep (`scripts/sweep.mjs`) on all five concepts across 6 pages (home, category, PDP, seeded cart, pro account, pro quick order) at 360, 390, 430, 768, 1024, 1280, 1440 and 1920: no horizontal overflow, and no touch targets under 24 px on coarse-pointer layouts (SWEEP-CLEAN ×5).
- Screenshot pipeline (`scripts/capture.mjs`): 125 concept captures and 10 lab captures, 0 failed. Output is in `artifacts/screenshots/`.
- Lighthouse 12.8.2 against the live GitHub Pages site (https://georgiosbalatzis.github.io/throwaway/). Mobile is the default throttled mobile preset; desktop is `--preset=desktop`. Results after the performance work:

| Page | Perf mobile | Perf desktop | A11y | Best practices | CLS (worst) | LCP mobile |
|---|---|---|---|---|---|---|
| Gallery `/` | 100 | 100 | 100 | 96 | 0.000 | 1.5 s |
| `/01/` | 93 | 100 | 100 | 96 | 0.000 | 3.2 s |
| `/02/` | 98 | 100 | 100 | 96 | 0.000 | 2.4 s |
| `/03/` | 96 | 100 | 100 | 96 | 0.000 | 2.8 s |
| `/04/` | 93 | 100 | 100 | 96 | 0.000 | 3.3 s |
| `/05/` | 96 | 100 | 100 | 96 | 0.000 | 2.8 s |
| `/03/category/engine-oils/` | 92 | 100 | 98 (mobile), 100 (desktop) | 96 | 0.000 | 3.3 s |
| `/02/product/vn-s530c3-1/` | 99 | 100 | 100 | 96 | 0.000 | 2.2 s |

- SEO scored 54 on every page. This is intentional: the prototype is marked `noindex` (not for search engines) and has no meta descriptions. SEO was not a target.
- The before figures (same pages, before the performance work) were: mobile performance 82 (04), 86 (01) and 88 (03); CLS 0.237 on the 03 category page and 0.134 on the 02 product page (desktop). The fixes were:
  - responsive WebP width variants served through a custom static-export `next/image` loader;
  - hero and PDP image preloads with correct `sizes`;
  - PDPs rendered at export, with listing routes reserving their layout through hydration.
- Summaries are in `artifacts/lighthouse/summary.txt` and `artifacts/lighthouse/before/summary.txt`. The raw JSON is not committed (27 MB).
- Reviews:
  - independent design review: `docs/design-review.md` §1–7 (Claude);
  - two refinement passes per concept, plus visual QA and a polish round;
  - independent re-review: §8 (Codex gpt-6.2-sol/high).
- Workers: implementation was split between Codex workers (gpt-6.2-sol, gpt-6.1-terra, gpt-6-luna, per `orchestration/runs/metrics.jsonl`) and Claude workers. Claude workers were used during a Codex usage-limit window, with the owner's approval.

## Verify
- Run `npx markdownlint-cli2` only if it is already installed; otherwise skip it.
- Check that every relative link in the four files points to an existing file (a small `node` or `ls`
  check).
- Report in the standard format (STATUS … NEXT_ACTION), concisely.
