#!/bin/zsh
# usage: launch-concept.sh <id> ; creates worktree + renders contract + runs the Codex worker (foreground)
set -e
root=/Users/giorgos/WebstormProjects/auto-parts-design-lab
id=$1
case $id in
  01) name="Precision Engineering"; doc="01-precision-engineering.md"; slug=precision
      extra="\`~/.agents/skills/industrial-brutalist-ui/SKILL.md\` (grid discipline and type-scale contrast only — NOT the brutalist/terminal look)";;
  02) name="Premium Automotive"; doc="02-premium-automotive.md"; slug=premium
      extra="\`~/.agents/skills/high-end-visual-design/SKILL.md\`";;
  03) name="Automotive Marketplace"; doc="03-automotive-marketplace.md"; slug=marketplace
      extra="\`~/.claude/skills/ui-ux-pro-max/SKILL.md\` (e-commerce, search, filters, tables)";;
  04) name="Racing DNA"; doc="04-racing-dna.md"; slug=racing
      extra="\`~/.agents/skills/design-taste-frontend/SKILL.md\` (skim: layout variance, anti-generic rules)";;
  05) name="Professional Supply Platform"; doc="05-professional-supply.md"; slug=supply
      extra="\`~/.claude/skills/frontend-ui-engineering/SKILL.md\`, \`~/.agents/skills/minimalist-ui/SKILL.md\`";;
  *) echo "bad id"; exit 1;;
esac
branch=concept/$id-$slug
wt=$root/.worktrees/c$id
port=31${id#0}0
if [ ! -d $wt ]; then
  git -C $root worktree add -q -b $branch $wt main
  ln -s $root/node_modules $wt/node_modules
fi
prompt=$root/orchestration/prompts/rendered/concept-$id.md
mkdir -p ${prompt:h}
sed -e "s|{{ID}}|$id|g" -e "s|{{NAME}}|$name|g" -e "s|{{DOC}}|$doc|g" -e "s|{{WORKTREE}}|$wt|g" \
    -e "s|{{BRANCH}}|$branch|g" -e "s|{{PORT}}|$port|g" -e "s|{{EXTRA_SKILLS}}|$extra|g" \
    $root/orchestration/prompts/concept-common.md > $prompt
export CODEX_RUN_ROOT=$root/orchestration/runs CODEX_NETWORK=1
exec ~/.claude/scripts/codex-worker.sh concept-$id gpt-6.2-sol medium $wt concept $prompt
