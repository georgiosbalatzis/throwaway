# AGENTS.md — MOTORA Design Lab (worker rules)

This repository is a **design laboratory**: five competing, independently art‑directed
automotive e‑commerce prototypes (`/01`–`/05`) plus a neutral gallery (`/`),
comparison environment (`/compare`) and evaluation environment (`/evaluate`).
Everything is local, simulated and illustrative. Read `PRODUCT.md` first.

## Roles

- Claude Code is the orchestrator. It assigns scope, integrates, verifies and commits.
- Codex workers implement, test and review **only the scope written in their task contract**.
- **Do not run `git commit`, `git merge`, `git rebase`, `git reset` or `git push`.**
  Leave changes uncommitted in the working tree; the orchestrator stages by explicit path.

## Hard rules

1. Stay inside your owned paths. If you believe a shared file must change, do **not** edit it:
   describe the exact change under "Requested shared changes" in your report.
2. Never publish, deploy, call paid services, purchase anything or connect to production systems.
3. Never collect real personal or payment data. All login, checkout, invoices and emails are simulated.
4. No real automotive/oil/filter brand logos or protected liveries as store identity. Product brands in
   the catalog are fictional (see `src/shared/data`). Car makes/models appear only as illustrative
   compatibility examples.
5. No lorem ipsum, no fake testimonials, no fabricated certifications, customer counts, years in business,
   awards, or manufacturer approvals. No fake countdowns or invented scarcity.
6. Greek (`el`) is the default language; English (`en`) via the language switcher. Greek copy must read like
   an experienced Greek automotive‑commerce professional wrote it. Prices use `el-GR` formatting (`1.234,50 €`).
7. Visual components are **never shared between concepts**. Concepts may import from `src/shared/**`
   (data, types, domain logic, i18n, state hooks, headless a11y primitives, test contract) but never from
   another concept's folder, and the lab (`src/lab/**`) never imports concept components.
8. Every visible primary action must work or produce a clear simulated outcome. No dead buttons.
9. Respect `prefers-reduced-motion`. Target WCAG 2.2 AA. Visible focus states everywhere.
10. Report honestly: never claim a test passed, a screenshot was inspected or an asset was generated
    unless it actually happened.

## Layout of the repo

```
src/app/            Next.js App Router routes (root layout is minimal and neutral)
src/app/0N/**       Concept N routes — owned by the concept N worker only
src/concepts/0N/**  Concept N components, styles, copy, tokens — owned by concept N worker only
src/lab/**          Gallery / compare / evaluate UI — owned by the lab worker
src/shared/**       Non-visual shared infrastructure — owned by the foundation worker
public/images/products/**   Shared product photography (identical across concepts)
public/images/concepts/0N/** Concept N photography
tests/e2e/**        Playwright suites (contract suite is shared; see src/shared/testing/contract.ts)
docs/**             Documentation
```

## Commands (after foundation lands)

```
npm run dev          # http://localhost:3000
npm run build && npm run preview
npm run typecheck
npm run lint
npm run test:unit    # vitest — domain logic
npm run test:e2e     # playwright — set CONCEPT=03 to scope, PW_PORT to choose a free port
```

## Browser automation inside the Codex sandbox

Chromium cannot launch inside the Codex macOS sandbox (mach `bootstrap_check_in` is denied). The
orchestrator keeps a Playwright browser server running **outside** the sandbox at
`ws://127.0.0.1:9323/pw` (same Playwright version as `node_modules`). Always use it:

- Playwright Test: `export PW_TEST_CONNECT_WS_ENDPOINT=ws://127.0.0.1:9323/pw` before `npx playwright test`.
- Scripts: `const browser = await chromium.connect(process.env.PW_TEST_CONNECT_WS_ENDPOINT ?? 'ws://127.0.0.1:9323/pw')`.
- Serve the site yourself on `127.0.0.1:<your port>`; the remote browser reaches it over localhost.
  Screenshots are written by your (sandboxed) client process into your worktree.
- If the endpoint is unreachable, report BLOCKED for browser steps — do not try to launch Chromium locally.

## Worker report format (required)

```
STATUS: SUCCESS | PARTIAL | BLOCKED | FAILED
MODEL / EFFORT: actual, when verifiable
OBJECTIVE:
SUMMARY: implemented scope + architectural decisions (concise)
FILES_CHANGED:
VERIFICATION: commands run and actual results
EVIDENCE: screenshot/log/report paths (and what you saw in screenshots)
RISKS: known limitations
REQUESTED_SHARED_CHANGES: exact changes needed outside your owned paths, if any
COMMIT: none (orchestrator commits)
NEXT_ACTION: only if genuinely needed
```
No full source files or full logs in the report.
