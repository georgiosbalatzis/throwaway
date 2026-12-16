# Skill and capability inventory (Phase A, 2026-12-16)

Discovered by the orchestrator (Claude Code, Opus 5.5) on the owner's machine. "Used" means read and
applied by the orchestrator or written into a worker contract with an instruction to read it;
it is reported per worker in `orchestration/runs/*/report.md`.

## Orchestration and delegation

| Capability | Status | Use |
|---|---|---|
| Codex CLI 0.177.4, ChatGPT-subscription auth (no API key) | verified | all delegated implementation, research, review |
| Models (verified in `~/.codex/models_cache.json` + live runs) | gpt-6.3-astra, gpt-6.2-astra, gpt-6.2-sol, gpt-6.1-terra, gpt-6.1-sol, gpt-6-astra, gpt-6-sol, gpt-6-luna, gpt-5.6-luna | routing per `~/.claude/CLAUDE.md` (sol/medium default) |
| `codex exec --worktree` / git worktrees | available | one worktree per concept + lab |
| Codex sandbox cannot write git metadata in worktrees | known from owner's other projects | workers never commit; orchestrator commits |
| Routing helper `~/.claude/scripts/codex-worker.sh` | created + smoke-tested | explicit model/effort, metrics in `orchestration/runs/metrics.jsonl` |
| Claude subagents (Agent tool) | available | **not used** — owner policy: Codex-only delegation |

## Image generation and assets

| Capability | Status | Use |
|---|---|---|
| Codex built-in `image_generation` | verified (test image 1536×1024) | all product and concept photography |
| cwebp, avifenc, ImageMagick, sips, ffmpeg | installed | optimisation, contact sheets |
| Higgsfield MCP (claude.ai connector) | available | **not used** — credit-based paid service |
| Apify MCP | available | not used (paid actors; not needed) |

## Browser automation and testing

| Capability | Status | Use |
|---|---|---|
| Playwright 1.66 (npm) + cached Chromium 1248 | available | contract e2e suite, screenshots |
| Playwright MCP (Claude plugin) | available | orchestrator spot checks |
| `@axe-core/playwright` | installed by foundation | automated a11y checks |
| Lighthouse | via `npx lighthouse` + local Chrome | performance/a11y measurements (Phase J) |

## Design skills (read and applied)

| Skill | Location | Applied to |
|---|---|---|
| frontend-design (Anthropic plugin) | `~/.claude/plugins/cache/claude-plugins-official/frontend-design/1.1.1/skills/frontend-design/SKILL.md` | orchestrator art direction (two-pass plan → anti-default review); every concept + lab worker |
| impeccable v4.5.0 | `~/.claude/skills/impeccable` (+ `~/.agents/skills/impeccable`) | `PRODUCT.md` (init inferred from brief, assumptions labelled); `craft-floor.md` in every UI contract; `impeccable detect` run per concept |
| ui-ux-pro-max | `~/.claude/skills/ui-ux-pro-max` | concept 03 (e-commerce patterns), lab (forms, tables) |
| high-end-visual-design | `~/.agents/skills/high-end-visual-design` | concept 02 |
| industrial-brutalist-ui | `~/.agents/skills/industrial-brutalist-ui` | concept 01 (grid discipline only; not the brutalist look) |
| design-taste-frontend | `~/.agents/skills/design-taste-frontend` | concept 04 (anti-generic layout variance) |
| frontend-ui-engineering | `~/.claude/skills/frontend-ui-engineering` | concept 05 (data UI, accessibility, state) |
| minimalist-ui | `~/.agents/skills/minimalist-ui` | concept 05 (restraint, whitespace) |
| web-design-guidelines | `~/.claude/skills/web-design-guidelines` | design review pass (Phase G) |
| accessibility (WCAG review) | `~/.claude/skills/accessibility` | design review pass, a11y review |
| webapp-testing | `~/.claude/skills/webapp-testing` | e2e/screenshot workflow conventions |
| react-best-practices (Vercel) | `~/.claude/skills/react-best-practices` | foundation + performance pass |

## Discovered but not used

apple-design (gesture-heavy native motion; not this brief), brandkit / imagegen-frontend-web /
image-to-code (generate full-page design comps — the owner asked for real implementations, and comps
would cost image quota), hyperframes* / motion-graphics / video skills (video), gpt-taste (GSAP-centric),
stitch-design-taste (Google Stitch specific), resume/career skills (unrelated), graphify (codebase graph;
repo was empty).

## Missing optional capabilities and alternatives

| Missing | Alternative |
|---|---|
| Licensed stock photography | original generated photography with an explicit art direction per concept |
| Real brand assets / packaging | fictional brands (VELNOR, DRAVA, KORVEX, PURALIS, VOLTARK, TORVIK, WERKA) with generated packaging |
| Live font licensing review | Google Fonts (OFL) only, Greek coverage verified by rendering |
| Real users for usability testing | the owner's own evaluation in `/evaluate` + automated journeys |
| Remaining-quota visibility for Codex | not exposed by the CLI; concurrency kept at ≤ 4 |

Newer Impeccable (v4.13.16) is available; it was not installed during this phase (it would change the
skill files mid-session). Update with `npx impeccable update` when convenient.
