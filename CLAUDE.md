# CLAUDE.md — MOTORA Design Lab

- Orchestration and model routing: follow the global policy in `~/.claude/CLAUDE.md`
  ("Codex orchestration and model routing"). Claude orchestrates; Codex workers implement, test, review.
- Launch workers with `orchestration/run-worker.sh <name> <model> <effort> <workdir> <category> <prompt files…>`
  (wraps `~/.claude/scripts/codex-worker.sh`; runs and `metrics.jsonl` land in `orchestration/runs/`).
- Worker rules, folder ownership and report format: `AGENTS.md`. Product context: `PRODUCT.md`.
- Codex workers never commit; Claude stages by explicit path and commits.
- Delivery scope: the owner authorised publishing ONLY to GitHub Pages from `georgiosbalatzis/throwaway`
  (push `main`; `.github/workflows/pages.yml` builds with `BASE_PATH=/throwaway`). Push only verified builds
  (typecheck, lint, unit, full Playwright at `/throwaway`). No other deployment, purchases or paid services.
