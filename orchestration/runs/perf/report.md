**STATUS: PARTIAL.** All five target pages met the local Lighthouse thresholds. The prescribed remote Playwright run passed 93 of 94 tests. A temporary copy of the suite passed all 94 after replacing one unsupported download API call.

**MODEL / EFFORT:** GPT-6. Reasoning effort was unavailable.

**OBJECTIVE:** Reduce mobile LCP and eliminate the measured footer shifts while preserving accessibility and best practices.

**SUMMARY:** Generated 630 WebP variants for 74 originals and added a static image loader that preserves the `/throwaway` prefix. The three measured mobile heroes transfer 70–88% fewer image bytes. All five concepts preload their hero and initial PDP images. PDPs render during export, and category and search routes reserve space through hydration. Concept 04 loads body fonts on demand to reduce competition with the hero.

**FILES_CHANGED:** `next.config.ts`, `package.json`, `scripts/image-{variants,widths}.mjs`, `src/image-loader.ts`, `src/image-variants.json`, the generated WebPs under `public/images/`, and route and component files across concepts 01–05.

**VERIFICATION:** `npx tsc --noEmit`, `npx eslint .`, and the `/throwaway` webpack build passed. Vitest passed 29 tests with `--configLoader native` after its default loader hit a write restriction in the linked `node_modules`. Regeneration preserved the variant files byte for byte. Export checks confirmed all 10 responsive preloads and their files. Across 30 desktop and mobile category, search, and PDP checks, maximum CLS was 0.0004.

Local Lighthouse 12.8.2 over compressed HTTP/2 scored all five target pages 100 for accessibility and best practices.

| Page | Performance | LCP | CLS |
|---|---:|---:|---:|
| `/01/` mobile | 99 | 2.10 s | 0 |
| `/03/` mobile | 98 | 2.40 s | 0 |
| `/04/` mobile | 96 | 2.70 s | 0.0002 |
| `/03/category/engine-oils/` desktop | 100 | 0.55 s | 0 |
| `/02/product/vn-s530c3-1/` desktop | 100 | 0.44 s | 0 |

**EVIDENCE:** [Lighthouse results](/tmp/motora-perf-evidence/results.tsv) · [Export checks](/tmp/motora-perf-evidence/export.log) · [Layout checks](/tmp/motora-perf-evidence/layout.log) · [Prescribed e2e run](/tmp/motora-perf-e2e.log) · [Portable e2e run](/tmp/motora-perf-e2e-portable.log)

**RISKS:** `/01/` scored 99 in both local runs, with LCP 0.15 s higher on the candidate despite the smaller image. GitHub Pages performance remains to be verified.

**REQUESTED_SHARED_CHANGES:** In the evaluate export/import test, accept `testInfo`, replace `json.path()` with `testInfo.outputPath('evaluation.json')`, and call `await json.saveAs(path)` before reading and re-uploading the file. The required remote connection does not support `download.path()`. [lab.spec.ts](/Users/giorgos/WebstormProjects/auto-parts-design-lab/.worktrees/perf/tests/e2e/lab.spec.ts:31)

**COMMIT:** None. Changes are in the working tree.

**NEXT_ACTION:** Apply the shared test fix, rerun the prescribed suite, and confirm Lighthouse scores on Pages after integration.