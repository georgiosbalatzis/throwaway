# Contract: shared fixes from the re-review (docs/design-review.md §8)

You are working in the worktree `/Users/giorgos/WebstormProjects/auto-parts-design-lab/.worktrees/shared2` (branch `fix/shared2`) on port 3530.
- Do not commit and do not run `npm install`.
- You may edit only `src/lab/**`, `src/app/{page.tsx,compare,evaluate}/**`, `src/shared/data/products.ts`,
  `public/images/products/**` (new file only), `orchestration/asset-log.jsonl` and `tests/unit/**`.
- Another worker is concurrently changing the next/image loader and image variants. Do not touch
  next.config or `scripts/image-*`.

## 1. Lab evaluation page on mobile
`/evaluate` with an active profile at 390×844 expands to 562 px wide (evidence:
`/Users/giorgos/WebstormProjects/auto-parts-design-lab/artifacts/screenshots/evaluation/evaluation-profile-390x844-full.png`).
- The concept tabs must wrap or scroll within the viewport.
- The 1–10 rating control must fit 360–430 px with targets of at least 24 px (preferably 44 px; e.g. two
  rows of five, or a select-like segmented layout).
- There must be no horizontal overflow at 360, 390, 430 or 768.
- The lab Playwright tests (`tests/e2e/lab.spec.ts`) must keep passing.

## 2. Packshot for VELNOR Fleet 10W-40 E9, 20 L (SKU VN-HD1040-20)
This SKU currently uses the 15W-40 pail image (`oil-velnor-15w40-20l`).
- Generate `public/images/products/oil-velnor-10w40-20l.webp` with your built-in image generation tool.
- Follow `orchestration/asset-plan.md` and `orchestration/prompts/images-common.md`.
- Match the existing 20 L pail (look at `public/images/products/oil-velnor-15w40-20l.webp` and use the same
  composition, background and lighting) but with the 10W-40 red-brown band and the label "VELNOR" / "10W-40".
- No other text, no logos.
- Optimise it exactly like the existing packshots: 1200×1200, cwebp -q 82.
- Open the image and verify it. Regenerate once if the label is garbled. If it is still wrong, prefer a
  clean band with only "VELNOR".
- Point VN-HD1040-20 at the new key.
- Append the asset-log line.
- Make sure fixture variants derived from this SKU (`src/shared/data/fixtures.ts` excludes it; check) and
  unit tests stay consistent.

## Verify
- Run `npx tsc --noEmit`, `npx eslint src tests` and `npm run test:unit`.
- Build with `npx next build --webpack` and serve with `node scripts/serve-static.mjs --port 3530`.
- Run `PW_PORT=3530 PW_TEST_CONNECT_WS_ENDPOINT=ws://127.0.0.1:9323/pw npx playwright test tests/e2e/lab.spec.ts`.
- Screenshot `/evaluate` with a profile at 390 and 768, and the 04 category at 1440 showing the SKU. Inspect
  them.

## Report
Use the standard format (STATUS … NEXT_ACTION). Make the report your final message.
