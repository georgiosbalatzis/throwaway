# Contract — refinement Pass 1 for concept 03 (composition, typography, identity, layout)

Worktree: `/Users/giorgos/WebstormProjects/auto-parts-design-lab/.worktrees/r03` (branch `refine/03-pass1`), port 3230. Work only there; do not commit;
no `npm install`. Owned paths: `src/app/03/**`, `src/concepts/03/**`, `docs/concepts/03-automotive-marketplace.md`,
`public/images/concepts/03/**` (existing photos only), scratch screenshots under `artifacts/refine/03/`.

## Read
1. `docs/design-review.md`: the scorecard row, pairwise rows involving 03, AI-pattern scan, defects,
   and especially **§6 "03" Pass 1 list** — your task list. Also read "Patterns shared by all five
   concepts" (§3): the cart delivery block, the search-suggestion list and the account section order look
   the same in every concept. In YOUR concept, redesign those three surfaces so they follow your own brief
   (layout, order, anatomy, density) — data and logic stay shared, presentation must be yours.
2. `orchestration/concept-briefs.md` (your section + the differentiation matrix) — the north star.
3. Your concept doc `docs/concepts/03-automotive-marketplace.md` and existing code.
4. frontend-design SKILL.md (`~/.claude/plugins/cache/claude-plugins-official/frontend-design/1.1.1/skills/frontend-design/SKILL.md`)
   and `~/.claude/skills/impeccable/reference/craft-floor.md`.
Make sure the mega menu and compare tray (in code, never verified) actually work and look finished; verify them in screenshots.

## Do
- Implement every Pass 1 item for 03 (Pass 2 items only where they are trivial and touch the same code).
- Keep everything that already works: all `data-testid`s, native elements required by
  `src/shared/testing/contract.ts`, routes, static-export rules (`docs/project-architecture.md`).
- Another worker is concurrently fixing shared scope (LabBar placement on mobile, fixture product names /
  packshots, gallery crop script). Do not work around those in your concept.

## Verify (bounded: one inspection round, one fix batch, one confirm round)
`npx tsc --noEmit`; `npx eslint src/concepts/03 src/app/03`; `npx next build --webpack`; serve with
`node scripts/serve-static.mjs --port 3230`; `CONCEPT=03 PW_PORT=3230 npx playwright test tests/e2e/contract.spec.ts`
→ all pass (desktop + mobile). Screenshot the pages you changed at 1440 and 390 into `artifacts/refine/03/`
and inspect them before/after. Stop your server. Update `docs/concepts/03-automotive-marketplace.md` (what changed in Pass 1).

## Report
Standard format (STATUS … NEXT_ACTION). In SUMMARY: each Pass 1 item → done / partly / not done (why).
