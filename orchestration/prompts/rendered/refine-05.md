# Contract — refinement Pass 1 for concept 05 (composition, typography, identity, layout)

Worktree: `/Users/giorgos/WebstormProjects/auto-parts-design-lab/.worktrees/r05` (branch `refine/05-pass1`), port 3250. Work only there; do not commit;
no `npm install`. Owned paths: `src/app/05/**`, `src/concepts/05/**`, `docs/concepts/05-professional-supply.md`,
`public/images/concepts/05/**` (existing photos only), scratch screenshots under `artifacts/refine/05/`.

## Read
1. `docs/design-review.md`: the scorecard row, pairwise rows involving 05, AI-pattern scan, defects,
   and especially **§6 "05" Pass 1 list** — your task list. Also read "Patterns shared by all five
   concepts" (§3): the cart delivery block, the search-suggestion list and the account section order look
   the same in every concept. In YOUR concept, redesign those three surfaces so they follow your own brief
   (layout, order, anatomy, density) — data and logic stay shared, presentation must be yours.
2. `orchestration/concept-briefs.md` (your section + the differentiation matrix) — the north star.
3. Your concept doc `docs/concepts/05-professional-supply.md` and existing code.
4. frontend-design SKILL.md (`~/.claude/plugins/cache/claude-plugins-official/frontend-design/1.1.1/skills/frontend-design/SKILL.md`)
   and `~/.claude/skills/impeccable/reference/craft-floor.md`.
Diverge from 01: your listing should read as a procurement tool (sticky header, sortable columns, inline tier/pro prices, multi-add), your quick order keyboard-first line entry + paste + CSV (localised file input — no native English 'Choose File'), distinct category icons per category, no duplicated sticky bar on the quick-order page.

## Do
- Implement every Pass 1 item for 05 (Pass 2 items only where they are trivial and touch the same code).
- Keep everything that already works: all `data-testid`s, native elements required by
  `src/shared/testing/contract.ts`, routes, static-export rules (`docs/project-architecture.md`).
- Another worker is concurrently fixing shared scope (LabBar placement on mobile, fixture product names /
  packshots, gallery crop script). Do not work around those in your concept.

## Verify (bounded: one inspection round, one fix batch, one confirm round)
`npx tsc --noEmit`; `npx eslint src/concepts/05 src/app/05`; `npx next build --webpack`; serve with
`node scripts/serve-static.mjs --port 3250`; `CONCEPT=05 PW_PORT=3250 npx playwright test tests/e2e/contract.spec.ts`
→ all pass (desktop + mobile). Screenshot the pages you changed at 1440 and 390 into `artifacts/refine/05/`
and inspect them before/after. Stop your server. Update `docs/concepts/05-professional-supply.md` (what changed in Pass 1).

## Report
Standard format (STATUS … NEXT_ACTION). In SUMMARY: each Pass 1 item → done / partly / not done (why).
