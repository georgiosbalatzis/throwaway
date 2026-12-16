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
{{RESULTS}}

## Verify
- Run `npx markdownlint-cli2` only if it is already installed; otherwise skip it.
- Check that every relative link in the four files points to an existing file (a small `node` or `ls`
  check).
- Report in the standard format (STATUS … NEXT_ACTION), concisely.
