# Contract — Phase G: independent design review (read-only except the review doc)

Role: independent design reviewer. You did not build any concept. You write ONLY
`docs/design-review.md` (and may create scratch files under `artifacts/review/`). Do not change code.

## Inputs
- Brief context: `PRODUCT.md`, `orchestration/concept-briefs.md` (the intended direction and the
  differentiation matrix), `docs/design-research.md` (recommendations).
- Evidence: fresh screenshots in `artifacts/screenshots/0N/` (pages: home, category, search, product,
  cart, checkout, account (pro), quick-order; viewports 390×844, 768×1024, 1440×1000; `-full` = full page).
  Open them. Base every finding on what you actually see; cite the screenshot file.
- You may also open the running site at `{{BASE_URL}}` (`/01`–`/05`) to check interactions.
- Guidance to apply: `~/.claude/skills/web-design-guidelines/SKILL.md`,
  `~/.claude/skills/accessibility/SKILL.md`, `~/.claude/skills/impeccable/reference/critique.md`,
  frontend-design SKILL.md (`~/.claude/plugins/cache/claude-plugins-official/frontend-design/1.1.1/skills/frontend-design/SKILL.md`).

## Review
1. Score each concept 1–5 with one-line evidence on: distinctiveness, visual hierarchy, typography,
   Greek language quality (read the Greek: unnatural phrasing, untranslated strings, wrong terms),
   photography, brand credibility, commercial credibility, automotive relevance, search usability,
   product discovery, conversion potential, B2B usefulness, mobile usability, accessibility (visible),
   visual consistency. Scores are diagnostic only — do not declare a winner.
2. **Pairwise**: for all 10 pairs (01–02 … 04–05) state whether they read as different agencies; list
   any shared visual patterns (same section rhythm, same card anatomy, same header skeleton, same hero
   formula, token-only differences). For each problematic pair name the weaker proposal and what to
   redesign so it diverges along its own brief.
3. **AI-pattern scan** per concept: generic gradients, card soup, pill overuse, centred-everything,
   repeated 3-column features, eyebrow labels everywhere, decorative mono, oversized empty headlines,
   placeholder or filler copy, emoji, broken/empty imagery.
4. **Defects**: overflow, clipping, overlap (note the shared "Lab" button overlapping content in some
   concepts), illegible contrast, broken layout at 390/768, missing states.

## Output — `docs/design-review.md`
Sections: method and evidence; per-concept scorecard; pairwise matrix + findings; AI-pattern scan;
then for each concept a prioritised fix list split into
**Pass 1 (composition, typography, identity, layout)** and
**Pass 2 (interaction details, responsive, accessibility, polish)** — each item concrete, scoped to
that concept's own files, with the screenshot reference. Keep it actionable; no generic advice.
Final reply: the standard report format (STATUS … NEXT_ACTION) with a 10-line executive summary.
