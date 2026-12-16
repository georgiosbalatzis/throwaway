# Contract: independent re-review after the refinement passes

Repository: the main checkout `/Users/giorgos/WebstormProjects/auto-parts-design-lab`.
- You may append only to `docs/design-review.md`. Do not commit.
- You are a reviewer, not an implementer: change no code.

## Inputs
- `docs/design-review.md`, the original review. Read all of it: scorecard, pairwise matrix, AI-pattern
  scan, defects D1–D12, and the §6 Pass 1/Pass 2 lists.
- The fresh screenshots from the final refined build in `artifacts/screenshots/0N/*.png` (concepts 01–05),
  plus `artifacts/screenshots/{gallery,comparison,evaluation}`. Open the images you judge; look at them, do
  not infer from file names.
- `public/lab/previews/*`.
- The "Pass 1", "Pass 2" and "Pass 2 QA" sections of `docs/concepts/0N-*.md`. These are the implementers'
  claims: verify them against the screenshots.
- `orchestration/concept-briefs.md`.

## Write
Append a section `## 8. Re-review after refinement (Pass 1 + Pass 2)` containing:

1. **Method:** what you looked at, and the limits of screenshot-only review.
2. **Per concept** (01–05):
   - A table of every §6 item for that concept, marked Resolved / Partly / Not resolved / Cannot verify,
     each with a one-line piece of evidence (a screenshot file name).
   - An updated score for each scorecard criterion, using the same scale as §2, with a short reason
     wherever it changed.
3. **Pairwise re-check** of all 10 pairs, especially 01–05 and 02–04: "Different agency?" with yes, mostly
   or no, plus the evidence.
4. **Shared patterns:** recheck the four patterns listed in §3.
5. **Defects D1–D12:** the status of each.
6. **Remaining issues:** issues found now, ranked by severity, as concrete and actionable items with a
   screenshot reference. Include only issues you can see; nothing speculative.
7. **Neutral standing:** a short statement of how the five concepts compare now. Do NOT recommend a winner:
   the owner runs a blind evaluation. Keep any recommendation out of this section.

Style: plain English, tables where useful, no marketing tone. Do not claim WCAG compliance.

## Report
Use the standard format (STATUS … NEXT_ACTION) with a 5-line summary of the biggest changes and the top
remaining issues. Make the report your final message.
