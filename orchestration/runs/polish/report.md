STATUS: SUCCESS

MODEL / EFFORT: GPT-6 / not verifiable

OBJECTIVE: Complete the final polish for concepts 01, 02, 04 and 05.

SUMMARY: Added mobile quick-order labels in 01; wrapped mobile kit contents and corrected count plurals in 02; shortened the search placeholder in 04; and made the 05 bulk-action bar appear only after selection, in document flow.

FILES_CHANGED: Concept files under `src/concepts/{01,02,04,05}/` and the four matching `docs/concepts/*.md` files.

VERIFICATION:

- `npx tsc --noEmit` — passed.
- `npx eslint src/concepts` — passed.
- `npx next build --webpack` — passed; `✓ Generating static pages using 11 workers (5230/5230)`.
- Contract suite — `68 passed (28.3s)`.
- Sweeps for 01, 02, 04 and 05 — each reported `SWEEP-CLEAN`.
- Selected-bar check at 390 and 1440 px — `initial 0`, `selected 1`, `position static` at both widths.

EVIDENCE: Inspected [01 quick order](artifacts/refine/01-polish/quick-order-390.png), [02 home](artifacts/refine/02-polish/home-390.png), [04 category](artifacts/refine/04-polish/category-768.png), and 05 category at [390 px](artifacts/refine/05-polish/category-390.png) and [1440 px](artifacts/refine/05-polish/category-1440.png). The labels, wrapped kit and complete placeholder are visible; neither unselected 05 listing shows the bulk bar.

RISKS: The selected 05 bulk action is below the listing, so users must scroll to it.

REQUESTED_SHARED_CHANGES: None.

COMMIT: None.

NEXT_ACTION: None.