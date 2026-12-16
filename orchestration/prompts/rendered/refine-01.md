# Contract — refinement Pass 1 for concept 01 (composition, typography, identity, layout)

Worktree: `/Users/giorgos/WebstormProjects/auto-parts-design-lab/.worktrees/r01` (branch `refine/01-pass1`), port 3210. Work only there; do not commit;
no `npm install`. Owned paths: `src/app/01/**`, `src/concepts/01/**`, `docs/concepts/01-precision-engineering.md`,
`public/images/concepts/01/**` (existing photos only), scratch screenshots under `artifacts/refine/01/`.

## Read
1. `docs/design-review.md`: the scorecard row, pairwise rows involving 01, AI-pattern scan, defects,
   and especially **§6 "01" Pass 1 list** — your task list. Also read "Patterns shared by all five
   concepts" (§3): the cart delivery block, the search-suggestion list and the account section order look
   the same in every concept. In YOUR concept, redesign those three surfaces so they follow your own brief
   (layout, order, anatomy, density) — data and logic stay shared, presentation must be yours.
2. `orchestration/concept-briefs.md` (your section + the differentiation matrix) — the north star.
3. Your concept doc `docs/concepts/01-precision-engineering.md` and existing code.
4. frontend-design SKILL.md (`~/.claude/plugins/cache/claude-plugins-official/frontend-design/1.1.1/skills/frontend-design/SKILL.md`)
   and `~/.claude/skills/impeccable/reference/craft-floor.md`.
PRIORITY (review: 01–05 borderline twins, 01 drifted): rebuild Quick order as a true order-form grid (rows: code · description auto-filled on resolve · qty · unit · net line total; add row; Tab/Enter moves between cells; paste many lines fills rows) and the Account as a dense ledger / account-statement layout. Make the category listing unmistakably the technical catalogue rows of the brief, not 05's procurement table.

## Do
- Implement every Pass 1 item for 01 (Pass 2 items only where they are trivial and touch the same code).
- Keep everything that already works: all `data-testid`s, native elements required by
  `src/shared/testing/contract.ts`, routes, static-export rules (`docs/project-architecture.md`).
- Another worker is concurrently fixing shared scope (LabBar placement on mobile, fixture product names /
  packshots, gallery crop script). Do not work around those in your concept.

## Verify (bounded: one inspection round, one fix batch, one confirm round)
`npx tsc --noEmit`; `npx eslint src/concepts/01 src/app/01`; `npx next build --webpack`; serve with
`node scripts/serve-static.mjs --port 3210`; `CONCEPT=01 PW_PORT=3210 npx playwright test tests/e2e/contract.spec.ts`
→ all pass (desktop + mobile). Screenshot the pages you changed at 1440 and 390 into `artifacts/refine/01/`
and inspect them before/after. Stop your server. Update `docs/concepts/01-precision-engineering.md` (what changed in Pass 1).

## Report
Standard format (STATUS … NEXT_ACTION). In SUMMARY: each Pass 1 item → done / partly / not done (why).
