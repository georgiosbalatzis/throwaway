# Contract: final polish for concepts 01, 02, 04 and 05 (from the re-review, docs/design-review.md §8)

You are working in the worktree `/Users/giorgos/WebstormProjects/auto-parts-design-lab/.worktrees/polish` (branch `fix/polish`) on port 3520.
- Do not commit and do not run `npm install`.
- You may edit only `src/concepts/{01,02,04,05}/**` and the matching `docs/concepts/*.md` (add one line under
  "Pass 2 QA").
- Another worker is concurrently adding image priority and sizes in concept files; keep your edits minimal
  and local.

## Fix
1. **01, mobile quick order (`/01/quick-order/`, 390 px).** The stacked rows show blank inputs with no
   visible labels. Keep visible "Κωδικός" and "Ποσότητα" labels (and their EN equivalents) for each row
   whenever the desktop header row is hidden.
2. **02, home service kits at 390 px.** The third item of a kit is clipped at the right edge. Wrap the kit
   contents onto multiple rows (preferred) or show a clear scroll affordance. Also fix the singular/plural
   count: "1 υλικό" vs "N υλικά", and the English "1 item" vs "N items". Use proper plural handling
   everywhere counts appear in 02.
3. **04, header search at 768 px.** The placeholder cuts off mid-word. Use a shorter placeholder at tablet
   width, or give the field more room.
4. **05, listing.** The "0 επιλεγμένα" bulk-action bar sits over the list before anything is selected. Show
   it only when one or more rows are selected, and reserve space when it is visible (on phone and desktop)
   so it never covers row content.

## Verify
- Run `npx tsc --noEmit` and `npx eslint src/concepts`.
- Build with `npx next build --webpack` and serve with `node scripts/serve-static.mjs --port 3520`.
- Run the contract suite for these four concepts, which must pass in full:
  `CONCEPT=01,02,04,05 PW_PORT=3520 PW_TEST_CONNECT_WS_ENDPOINT=ws://127.0.0.1:9323/pw npx playwright test tests/e2e/contract.spec.ts`.
- Run `PW_TEST_CONNECT_WS_ENDPOINT=ws://127.0.0.1:9323/pw node scripts/sweep.mjs <id> 3520 artifacts/refine/<id>-polish`
  for each of the four concepts. Each must report SWEEP-CLEAN.
- Inspect the affected screenshots (01 quick-order-390, 02 home-390, 04 category-768, 05 category-390 and
  category-1440).

## Report
Use the standard format (STATUS … NEXT_ACTION) with the actual output lines. Make the report your final
message.
