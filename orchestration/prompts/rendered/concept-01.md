# Worker contract — Phase D: implement concept 01 "Precision Engineering"

Model: gpt-6.2-sol, effort medium. You are working in an isolated git worktree:
`/Users/giorgos/WebstormProjects/auto-parts-design-lab/.worktrees/c01` (branch `concept/01-precision`). `node_modules` is a symlink to the main checkout: do not run
`npm install` and do not change package.json/lockfile (request additions under REQUESTED_SHARED_CHANGES).
Browser: use the external Playwright server (AGENTS.md → "Browser automation inside the Codex sandbox").
Use port **3110** for anything you run (`PW_PORT=3110`, `next start -p 3110`).

## Read first (briefly, then build)
1. `AGENTS.md`, `PRODUCT.md`, `docs/project-architecture.md`.
2. `orchestration/concept-briefs.md`: the differentiation matrix and **your concept's section** —
   this is your art direction. The other four columns of the matrix are what you must NOT look like.
3. `docs/design-research.md` (if present): the recommendations for your concept.
4. Shared APIs you build on: `src/shared/**` (catalog, domain, i18n, state hooks, test contract
   `src/shared/testing/contract.ts`, fixtures, LabBar). Do not modify them.
5. Design skills (read the SKILL.md and apply; do not spawn sub-agents):
   `~/.claude/plugins/cache/claude-plugins-official/frontend-design/1.1.1/skills/frontend-design/SKILL.md`,
   `~/.claude/skills/impeccable/reference/craft-floor.md`, plus: `~/.agents/skills/industrial-brutalist-ui/SKILL.md` (grid discipline and type-scale contrast only — NOT the brutalist/terminal look)

## Owned paths (write only here)
`src/app/01/**`, `src/concepts/01/**`, `public/images/concepts/01/**` (you may ADD up to
4 more generated photos with your image generation tool following `orchestration/asset-plan.md` rules,
logged to `orchestration/asset-log-c01.jsonl`), `docs/concepts/01-precision-engineering.md`, `artifacts/screenshots/01/**`,
`tests/e2e/concept-01.spec.ts` (optional extra tests).

## Build
A complete, independently art-directed store under `/01` implementing the route contract
(`/01`, `/category/[slug]`, `/search/?q=`, `/product/[slug]`, `/cart`, `/checkout`, `/order/?id=`,
`/account`, `/quick-order`, `/favorites`, `/contact`) and every interaction of the brief:
search with suggestions (keyboard-accessible listbox), search by SKU / manufacturer ref / EAN / brand,
vehicle selection, category navigation, filters apply/remove (state in the URL), price sorting,
pagination over the ~1,000-SKU catalog, PDP with image gallery, quantity, add to cart, wishlist,
cart (update/remove, subtotal, shipping selection, VAT breakdown), simulated checkout with validation,
order confirmation, guest mode, simulated professional login (no credentials) with professional
pricing and VAT-incl/excl toggle, quick order with multiple SKUs (paste), repeat previous order, saved
lists, sample invoices (clearly marked ΔΕΙΓΜΑ), request for quotation, language switch el/en,
mobile menu, empty search, empty cart, empty favorites, out-of-stock (no add; simulated "ενημερώστε με"),
on-request (lead time), contact form with validation, keyboard navigation. Retail visitor vs
professional must feel clearly different in your concept.

Rules:
- **Static export (GitHub Pages under `/throwaway`)**: follow the static-export rules in
  `docs/project-architecture.md` — no server APIs (cookies/headers/route handlers/server actions),
  re-export the shared `generateStaticParams` helpers for category/product routes, wrap
  `useSearchParams` in `<Suspense>`, use `assetPath()`/`withBase()` for every raw URL and image src
  (`next/link`/router already add the base path). Test with `PW_BASE_PATH=/throwaway` builds too.
- Wrap your layout in `ConceptStateProvider conceptId="01"` and render the shared `LabBar`.
- Fonts via `next/font` **in your concept layout only**, with the `greek` subset. Verify Greek glyphs
  in a screenshot (see brief) and note the result in your concept doc.
- Styles: CSS Modules and/or a concept stylesheet imported only by your layout, with every selector
  scoped under your root class `.c01` (tokens as CSS custom properties on that root). No global
  element selectors outside the root. Tailwind utilities are allowed but your identity must come from
  your own tokens/components. Never import from another concept or from `src/lab`.
- Apply every `data-testid` in the test contract where its element exists; native elements where
  the contract requires them (style them to fit your design).
- All copy in natural professional Greek with English equivalents (keep concept copy in
  `src/concepts/01/copy.ts`). Brand name only from `BRAND.name`. No fake claims (see AGENTS.md).
- Images via `next/image` with explicit sizes/`sizes`, `priority` only for the LCP image; no layout
  shift. Product images from product data (same images as other concepts).
- Responsive and mobile-first for 360, 390, 430, 768, 1024, 1280, 1440, 1920 px: no horizontal
  overflow, no clipped Greek text, touch targets ≥ 44 px, long titles wrap gracefully.
- WCAG 2.2 AA: contrast, focus-visible, labels, dialogs/menus via accessible primitives, reduced motion.

## Verify (bounded: build fully → one inspection round → fix in one batch → one confirm round)
1. `npm run typecheck`, `npm run lint`, `npm run build` pass.
2. `CONCEPT=01 PW_PORT=3110 npx playwright test` (its webServer serves the static `out/`)
   → all contract tests for 01 pass (desktop + mobile projects). Fix your code, not the shared suite;
   if you are convinced the shared suite is wrong, report it under REQUESTED_SHARED_CHANGES.
3. Screenshots with Playwright at 390×844, 768×1024, 1440×1000 (full page) of: home, category,
   search results, PDP, cart (with items), checkout, account (logged in as pro), quick order →
   `artifacts/screenshots/01/<page>-<width>.png`. Open and inspect them yourself; fix what is wrong.
4. Run `~/.claude/skills/impeccable/scripts/impeccable detect --json src/concepts/01 src/app/01`
   once at the end; fix real findings.
5. Stop the server you started.

## Document
Write `docs/concepts/01-precision-engineering.md`: design philosophy, intended audience, visual references (principles,
not copies), palette (hex + roles), typography (+ Greek verification result), layout principles,
navigation strategy, search strategy, product presentation, B2B experience, mobile design, strengths,
tradeoffs, remaining limitations.

## Report
AGENTS.md format. In SUMMARY also give, for the gallery registry: final palette hexes (4–6),
display/text font names, a 1–2 sentence Greek description and its English translation.
Do not commit.
