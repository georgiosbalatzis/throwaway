#!/bin/zsh
# Project wrapper around the global routing helper (~/.claude/scripts/codex-worker.sh).
# usage: run-worker.sh <name> <model> <effort> <workdir> <category> <prompt files...>
export CODEX_RUN_ROOT=/Users/giorgos/WebstormProjects/auto-parts-design-lab/orchestration/runs
exec ~/.claude/scripts/codex-worker.sh "$@"
