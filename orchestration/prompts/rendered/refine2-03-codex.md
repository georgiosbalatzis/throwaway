# Contract — refinement Pass 2 for concept 03 (interaction, responsive, accessibility, polish)

Worktree `/Users/giorgos/WebstormProjects/auto-parts-design-lab/.worktrees/p03` (branch `refine/03-pass2`, from current main which already contains your
Pass 1), port 3330. Work only there; do not commit; no `npm install`; only stop servers you started
(kill your own PID). Owned paths: `src/app/03/**`, `src/concepts/03/**`, `docs/concepts/03-automotive-marketplace.md`,
scratch screenshots under `artifacts/refine/03-p2/`.

## Read
`docs/design-review.md` §5 defects for 03 and **§6 "03" Pass 2 list**; the "Pass 1" section of
`docs/concepts/03-automotive-marketplace.md` (what is already done — do not redo or undo it); `orchestration/concept-briefs.md`
(your section); `~/.claude/skills/impeccable/reference/polish.md`, `~/.claude/skills/impeccable/reference/craft-floor.md`,
`~/.claude/skills/web-design-guidelines/SKILL.md`.

## Do
1. Every remaining Pass 2 item for 03.
2. Cross-cutting polish (verify each, fix what fails):
   - Mobile PDP: price and add-to-cart reachable without scrolling back (sticky buy bar or equivalent that
     fits your concept's language).
   - "Συνδυάζονται με / Συνδυάστε με" sections must show genuinely complementary items (e.g. oil → oil filter,
     drain plug washer, gloves; battery → terminal spray/cleaner), never alternatives of the same type; if
     your concept shows alternatives, label them "Εναλλακτικές επιλογές".
   - Filters: facets with a single value render after multi-value facets (presentation order in your component).
   - Responsive sweep at 360, 390, 430, 768, 1024, 1280, 1440, 1920: no horizontal overflow (check with
     `document.documentElement.scrollWidth > innerWidth` with any `overflow-x: clip/hidden` on html/body
     temporarily disabled), no clipped Greek text, touch targets ≥ 44px on touch layouts, header behaviour at 768.
   - States: hover, focus-visible, active, disabled (visibly distinct), loading where async, empty, error,
     out-of-stock, on-request — each looks intentional in your concept.
   - Keyboard: menus/dialogs trap and restore focus, Escape closes, search listbox arrows/Enter work, skip link.
   - Motion: purposeful and per your brief; `prefers-reduced-motion` respected.
   - Copy: read all Greek on the pages you touch; fix unnatural phrasing; no English leaking in el mode
     (and vice versa in en mode).
3. Keep all `data-testid`s, required native elements and static-export rules.

## Verify (bounded)
`npx tsc --noEmit`; `npx eslint src/concepts/03 src/app/03`; `npx next build --webpack`;
`node scripts/serve-static.mjs --port 3330`; `CONCEPT=03 PW_PORT=3330 npx playwright test tests/e2e/contract.spec.ts`
(all pass, desktop + mobile). Screenshot 390 / 768 / 1440 of home, category, PDP, cart, account(pro), quick
order into `artifacts/refine/03-p2/`; inspect them (one round), fix, confirm once. Append a "Pass 2"
section to `docs/concepts/03-automotive-marketplace.md`.

## Report
Standard format (STATUS … NEXT_ACTION); SUMMARY maps each Pass 2 item and each cross-cutting check to
done / partly / not done (why). Concise.

## Sandbox notes (Codex)
- Chromium cannot launch inside your sandbox. For Playwright tests and screenshots, follow AGENTS.md
  "Browser automation inside the Codex sandbox": `PW_TEST_CONNECT_WS_ENDPOINT=ws://127.0.0.1:9323/pw`
  for `npx playwright test`, and `chromium.connect(...)` in scripts.
- Use `npx next build --webpack` in the worktree (Turbopack rejects the symlinked node_modules).
- Other workers use ports 3310–3340; use only your own port and stop only your own server.
