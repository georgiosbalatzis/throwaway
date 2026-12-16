# Worker contract — Phase I (built early): design gallery, comparison, evaluation, capture pipeline

Model: gpt-6.2-sol, effort medium. Isolated worktree `/Users/giorgos/WebstormProjects/auto-parts-design-lab/.worktrees/lab` (branch `lab/gallery`),
`node_modules` symlinked (no installs; request deps under REQUESTED_SHARED_CHANGES). Port **3160**. Browser: use the external Playwright server (AGENTS.md → "Browser automation inside the Codex sandbox"); `scripts/capture.mjs` must connect via `PW_TEST_CONNECT_WS_ENDPOINT` when set and fall back to `chromium.launch()` otherwise.
Concepts `/01`–`/05` are being built in parallel by other workers; in your worktree they are still
placeholders. Read `AGENTS.md`, `PRODUCT.md`, `docs/project-architecture.md`,
`orchestration/concept-briefs.md` (only to understand what is being compared — never favour one),
`src/shared/config/concepts.ts`, `src/shared/state/**`. Skills: frontend-design SKILL.md
(`~/.claude/plugins/cache/claude-plugins-official/frontend-design/1.1.1/skills/frontend-design/SKILL.md`),
`~/.claude/skills/impeccable/reference/craft-floor.md`, `~/.claude/skills/ui-ux-pro-max/SKILL.md` (forms, tables).

## Owned paths
`src/app/page.tsx`, `src/app/compare/**`, `src/app/evaluate/**`, `src/app/(lab)/**` if you need a lab
layout, `src/lab/**`, `public/lab/**`, `scripts/capture.mjs`, `scripts/**` (new files),
`tests/e2e/lab.spec.ts`, `docs/evaluation-guide-el.md`,
plus two shared additions: a NEW file `src/shared/state/preview-seed.ts` and the minimal hook needed
to call it from the existing state provider (preview mode only, see below).

## Visual identity of the lab
Neutral, highly polished editorial presentation interface that favours no concept: no concept's
fonts or accent colours; near-white surfaces, true black text, one neutral grey scale, a Greek-capable
typeface not used by any concept (e.g. Noto Sans / Literata / Ysabeau — verify Greek). Concept
colour appears only inside each concept's own preview and palette swatches.

## `/` — Design gallery (Greek default, English via shared locale)
Project introduction (what this is, how to use it, prototype notice: prices/stock/brands/compatibility
illustrative; MOTORA is a temporary name). Five preview cards, each with: real screenshot (desktop and
mobile variants from `public/lab/previews/<id>-desktop.webp` / `<id>-mobile.webp`; if a file is missing
show an honest "Η προεπισκόπηση δεν έχει δημιουργηθεί ακόμη" state — never a fake mock), concept name,
short Greek description, palette swatches, typography sample (rendered as an image from the preview
pipeline, or a text sample using the concept font loaded only on demand — do not load all concept
fonts on `/`; an image is preferred), actions: Άνοιγμα, Σύγκριση, Αξιολόγηση, favourite (persisted).
Modes (persisted in lab flags): **presentation mode** (hides technical controls: LabBar inside concepts,
lab toolbars, notices go to a minimal footer line) and **blind mode** (concepts labelled Πρόταση Α–Ε in
a stable shuffled order per evaluator, descriptions/names/recommendations hidden until revealed).

## `/compare`
Choose any two concepts (quick switch), same page type for both (home, category, search, product,
cart, checkout, professional account, quick order), device (desktop 1440, tablet 768, mobile 390),
side-by-side. Render the **actual concept routes in iframes at their true CSS width** and scale the
iframe visually to fit (transform) — the layout inside is the genuine responsive layout. Optional
synchronised scrolling (same-origin iframes, proportional scroll). Fullscreen presentation
(Fullscreen API with fallback). Comparison must not modify shopping state: iframes run in preview
isolation (already in shared state). To make cart/checkout/account comparable, add preview seeding:
`?preview=1&seed=cart` puts 3 fixture products in the preview cart, `seed=pro` simulates the demo
professional login, `seed=cart,pro` both — only in preview storage, never real storage.
Fallback toggle to "screenshots" mode using `artifacts`-generated images from `public/lab/compare/`
when available. Keyboard accessible, responsive (stack vertically on small screens).

## `/evaluate` (Greek UI)
Evaluator profiles (create/rename/delete; roles: Επιχειρηματικός ιδιοκτήτης, Τεχνικός υπεύθυνος, Άλλος).
Rate each concept 1–10 on: Συνολική πρώτη εντύπωση, Ταυτότητα μάρκας, Λογότυπο, Χρωματική παλέτα,
Τυπογραφία, Κεφαλίδα, Πλοήγηση, Αρχική σελίδα, Αναζήτηση, Επιλογή οχήματος, Οργάνωση κατηγοριών,
Κάρτες προϊόντων, Σελίδα προϊόντος, Φωτογραφία προϊόντων, Ορατότητα τιμών, Επαγγελματική αξιοπιστία,
Καλάθι, Ολοκλήρωση αγοράς, Επαγγελματικές παραγγελίες, Εμπειρία κινητού, Ευκολία χρήσης,
Επιθυμία αγοράς, Συνολική προτίμηση. Unanswered stays **unanswered** (distinct from any number,
excluded from averages, shown as "—", counted in a progress indicator). Plus per concept: favourite
components (multi-select from a fixed list: header, logo, hero, search, vehicle selector, category
navigation, product card, product page, cart, checkout, quick order, account, footer, mobile menu,
photography, typography, colours), free comments, positives, negatives. Preferred design and runner-up
(must differ). Autosave to localStorage per profile; reset evaluation (with confirm dialog).
Results view: overall ranking (mean of answered ratings, with count of answers), per-category winners
(ties shown as ties), averages per concept, comparison table (accessible `<table>` with caption and
scope), preferred components tally, and a **suggested hybrid direction** generated deterministically
from the data (e.g. "Βάση: η πρόταση με την υψηλότερη συνολική προτίμηση· κεφαλίδα και αναζήτηση από
τη νικήτρια των κατηγοριών Κεφαλίδα/Αναζήτηση…") — clearly labelled as derived from the ratings, not
a recommendation by the authors. Separate results per evaluator and combined (business vs technical
side by side). Export JSON (full, versioned schema), CSV (one row per evaluator×concept×dimension),
readable Markdown report; Import JSON with validation and clear errors. No pre-populated ratings, no
weighting that favours any concept, concept order in the form follows blind shuffle when blind mode is on.
Write `docs/evaluation-guide-el.md`: a Greek guide for the business owner (how to open the gallery,
compare, evaluate, blind mode, export, what is illustrative).

## Capture pipeline — `scripts/capture.mjs` (+ `npm run screenshots` request)
Playwright script against a running production server (`BASE_URL`, default http://localhost:3000):
for each concept 01–05 and viewports 390×844, 768×1024, 1440×1000, capture full-page and viewport
screenshots of home, category, search results, product detail, cart (seeded via the concept's real UI
or preview seed), checkout, professional account (logged in), quick order →
`artifacts/screenshots/<id>/<page>-<w>x<h>[-full].png`; gallery previews →
`public/lab/previews/<id>-desktop.webp` (1440 viewport) and `<id>-mobile.webp` (390), typography
sample crops if useful; compare fallback images → `public/lab/compare/<id>-<page>-<device>.webp`;
lab pages → `artifacts/screenshots/gallery|comparison|evaluation/`. Disable animations for captures,
wait for fonts and images. Idempotent. Document usage in the script header.

## Tests
`tests/e2e/lab.spec.ts`: journey D — gallery → open concept → back → compare (choose two, switch
device, page) → evaluate (create profile, rate some, unanswered stays —, preferred/runner-up) →
export JSON (download) → reset → import the file → ratings restored; CSV and Markdown downloads exist;
blind mode hides names; presentation mode hides LabBar. Axe scan of `/`, `/compare`, `/evaluate`.

## Verify
typecheck, lint, unit tests (add vitest tests for scoring/aggregation/import validation in
`src/lab/**/__tests__`), build, `PW_PORT=3160 npx playwright test tests/e2e/lab.spec.ts`, screenshots
of `/`, `/compare`, `/evaluate` at 1440 and 390 inspected by you. Bounded QA: one inspection round,
one fix batch, one confirm round.

Report in AGENTS.md format. Do not commit.
