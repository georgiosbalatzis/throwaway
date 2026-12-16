# Resume note (Claude worker taking over a stopped Codex worker)

The Codex worker for this contract stopped when the account hit its usage limit. Its partial work is
committed on your branch as a "WIP concept {{ID}}" checkpoint. You continue it:

1. `cd {{WORKTREE}}` — work ONLY inside this worktree (never in the main checkout or other worktrees).
2. Inspect what exists (`git show --stat HEAD`, routes, `src/concepts/{{ID}}`, screenshots in
   `artifacts/screenshots/{{ID}}/`). Look at a few existing screenshots before changing anything:
   keep the established art direction; improve it where it falls short of the brief.
3. Complete everything in the contract below that is missing or failing, then run the full
   verification list. You are NOT in a sandbox: you can launch Chromium directly
   (`npx playwright test` works without `PW_TEST_CONNECT_WS_ENDPOINT`; the external server at
   ws://127.0.0.1:9323/pw also works). Use port {{PORT}}.
4. Do not commit; do not touch files outside the owned paths; do not run `npm install`.
5. Finish with the report format from AGENTS.md (STATUS … NEXT_ACTION), including the gallery registry
   details (palette, fonts, Greek + English description). Keep the report concise.

---
