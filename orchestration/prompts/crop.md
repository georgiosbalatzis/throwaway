# Contract: whole-line type crops in the gallery previews

You are working in the worktree `/Users/giorgos/WebstormProjects/auto-parts-design-lab/.worktrees/crop` (branch `fix/type-crop`).
- You may edit only `scripts/capture.mjs`.
- Do not commit and do not run `npm install`.

## Problem
`captureTypeSample` keeps whole line boxes from `Range.getClientRects()` and clips between line 2 and
line 3. Concepts 01 and 04 use very tight display leading (line-height below 1), so the glyph tops of the
next line extend above the clip edge and show at the bottom of `public/lab/previews/01-type.webp` and
`04-type.webp`. In 04 the red third line peeks in.

## Fix
Before the screenshot, make every character after the last kept line invisible (`color: transparent`,
with `-webkit-text-fill-color` too). Then restore the DOM afterwards.

One way to do it:
1. Walk the headline's text nodes with a TreeWalker.
2. Find the first character whose client rect top is at or below the next line's top, using a per-character
   Range.
3. Split that text node at that character and wrap the tail in a span.
4. Wrap all following text nodes in spans the same way.

Then clip at the last kept line's bottom plus a small descender margin.

## Verify
1. `npx tsc --noEmit` does not cover .mjs, so run `node --check scripts/capture.mjs`.
2. With the orchestrator's server already serving the final build at `http://127.0.0.1:3100/throwaway`, run:
   `BASE_URL=http://127.0.0.1:3100/throwaway PW_TEST_CONNECT_WS_ENDPOINT=ws://127.0.0.1:9323/pw node scripts/capture.mjs --phase concepts --pages home --viewports desktop`.
   Use `--help` or read the script for flags to capture only the type samples if that is possible.
3. Inspect `public/lab/previews/0{1..5}-type.webp` after the run. All five must show whole lines only, with
   nothing peeking in.

## Report
Use the standard format (STATUS … NEXT_ACTION). Make the report your final message.
