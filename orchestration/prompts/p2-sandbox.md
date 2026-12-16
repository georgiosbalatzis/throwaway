
## Sandbox notes (Codex)
- Chromium cannot launch inside your sandbox. For Playwright tests and screenshots, follow AGENTS.md
  "Browser automation inside the Codex sandbox": `PW_TEST_CONNECT_WS_ENDPOINT=ws://127.0.0.1:9323/pw`
  for `npx playwright test`, and `chromium.connect(...)` in scripts.
- Use `npx next build --webpack` in the worktree (Turbopack rejects the symlinked node_modules).
- Other workers use ports 3310–3340; use only your own port and stop only your own server.
