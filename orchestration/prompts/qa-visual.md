# Contract: visual QA and responsive fixes for concept {{ID}} (after Pass 2)

You are working in the worktree `{{WORKTREE}}` (branch `refine/{{ID}}-pass2`) on port {{PORT}}.
- Do not commit and do not run `npm install`.
- Stop only the server you started.
- You may edit only `src/concepts/{{ID}}/**`, `src/app/{{ID}}/**` and `docs/concepts/{{DOC}}`.

Pass 2 code is in place but the browser was never checked; your job is to check it in the browser and fix
what you find. You have network access, so localhost works.

## Environment
- Chromium: `PW_TEST_CONNECT_WS_ENDPOINT=ws://127.0.0.1:9323/pw` (an external browser server; see AGENTS.md).
- Build with `npx next build --webpack`. Serve with `node scripts/serve-static.mjs --port {{PORT}}` in the background.

## Steps
1. Build and serve the site.
2. Run the contract suite:
   `CONCEPT={{ID}} PW_PORT={{PORT}} PW_TEST_CONNECT_WS_ENDPOINT=ws://127.0.0.1:9323/pw npx playwright test tests/e2e/contract.spec.ts`.
   All tests must pass.
3. Run the sweep:
   `PW_TEST_CONNECT_WS_ENDPOINT=ws://127.0.0.1:9323/pw node scripts/sweep.mjs {{ID}} {{PORT}} artifacts/refine/{{ID}}-qa`.
   - It checks overflow and touch targets under 24 px at 360–1920.
   - It saves screenshots at 390, 768 and 1440 of home, category, PDP, seeded cart, pro account and pro quick order.
4. Open and inspect EVERY screenshot. Look for:
   - Greek words broken mid-word or letters stacked in narrow cells.
   - Text flush against the viewport edge with no gutter.
   - Overlaps and clipped elements.
   - Cramped tablet (768) layouts that should switch to a stacked or mobile pattern.
   - Unreadable contrast.
   - Missing states.
   - Sticky bars covering content.
   - English text in Greek mode.
   - Broken images.
5. Fix everything you find in one batch. Use CSS or layout changes that fit the concept's existing visual
   language, and keep every `data-testid`.
6. Rebuild, then rerun the contract suite and the sweep once, and confirm in the screenshots. Do not loop
   beyond this.
7. Append "Pass 2 QA" (what you fixed) to `docs/concepts/{{DOC}}`.

## Known defects to fix (found by the orchestrator)
{{KNOWN}}

## Report
Use the standard format (STATUS … NEXT_ACTION). In VERIFICATION, give the actual contract and sweep output
lines. List every defect found and fixed. If anything is still unfixed, list it under RISKS. Be concise.
Make the report your final message: do not end with another task after writing it.
