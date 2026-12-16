# Contract: mobile LCP and CLS fixes (performance)

You are working in the worktree `/Users/giorgos/WebstormProjects/auto-parts-design-lab/.worktrees/perf` (branch `perf/images-cls`) on port 3510.
- Do not commit and do not run `npm install`. Only `cwebp` and `sharp` (if already in node_modules) are allowed.
- Stop only your own server.
- Read AGENTS.md (the browser automation section) and docs/project-architecture.md first.

## Measured problem
Live GitHub Pages, Lighthouse 12.8.2. Raw data is in `/Users/giorgos/WebstormProjects/auto-parts-design-lab/artifacts/lighthouse/*.json` and the summary in
`summary.txt` there.

Targets: Performance at least 90, CLS below 0.1, and accessibility and best practices must not regress.

| Page | Result | Cause |
|---|---|---|
| /04/ mobile | Performance 82, LCP 4.9 s | `.c4-hero-img` (images/concepts/04/pit-garage.webp, 127 KiB wasted) |
| /01/ mobile | Performance 86, LCP 4.2 s | `figure.hero-plate img` (01/hero-flatlay.webp, 178 KiB wasted) |
| /03/ mobile | Performance 88, LCP 3.9 s | `a.dispatch img` (03/van-dispatch.webp, 131 KiB wasted) |
| /03/category/engine-oils/ desktop | CLS 0.237 | `footer.footer` shifts |
| /02/product/vn-s530c3-1/ desktop | CLS 0.134 | `footer.footer` shifts, and the LCP gallery image `data-testid=pdp-gallery-main` is loading="lazy" |

Root cause of the LCP misses: `images.unoptimized` means every viewport downloads the 1920 px original.
Product images are also oversized in cards.

## Do
1. **Responsive variants.**
   - Add `scripts/image-variants.mjs`. It writes WebP width variants (e.g. 480, 828, 1200, plus the
     original) next to each file in `public/images/**`, named `<name>-w<width>.webp`.
   - Use cwebp: `-q 78 -resize W 0`, and never upscale.
   - Make it deterministic and idempotent. Commit-ready output: it is fine to add the variant files.
   - Add an npm script `images:variants`.
2. **Custom loader.**
   - Add a custom next/image loader that works with `output: 'export'` (`images: { loader: 'custom',
     loaderFile: ... }`). It maps `(src, width)` to the nearest variant at or above `width`, falling back
     to the original.
   - Respect the `/throwaway` basePath exactly as now. Check how the `assetPath()` helper in
     `src/shared/config/paths.ts` is used.
   - Restrict `deviceSizes` and `imageSizes` to the generated widths.
   - Keep `public/lab` previews and anything that is not under `public/images` working, either unoptimized
     or passed through unchanged.
3. **Hero images.**
   - In 01, 03 and 04, give the LCP image `priority` (or `preload` plus `fetchPriority="high"` per
     Next 16) and a correct `sizes`.
   - In 02, give the PDP main gallery image `priority` and `sizes`.
   - Check the other concepts' heroes and PDP images for the same problem, and fix it where present.
   - Product card images need realistic `sizes`.
   - These are minimal edits in `src/concepts/0N/**`; change nothing visual.
4. **CLS.**
   - Find why the footer shifts on client-rendered listing and PDP pages: a Suspense or useSearchParams
     fallback, or content that mounts after hydration.
   - Fix it so the initial HTML reserves the final layout. Options: render the real content in the static
     HTML where possible, use a fallback with matching dimensions, or give main a min-height that keeps the
     footer below the fold.
   - Check all five concepts' category, search and PDP pages, not just the two measured.

## Verify
- Run `npx tsc --noEmit` and `npx eslint .`, and `npm run test:unit`.
- Build: `BASE_PATH=/throwaway npx next build --webpack`.
- Serve: `node scripts/serve-static.mjs --port 3510 --base /throwaway`.
- Full e2e, which must pass in full:
  `PW_BASE_PATH=/throwaway PW_PORT=3510 PW_TEST_CONNECT_WS_ENDPOINT=ws://127.0.0.1:9323/pw npx playwright test`.
- Confirm in the built HTML that heroes have srcset with variant URLs under `/throwaway/images/`, and that
  those files exist in `out/`.
- Measure locally only if you can reach Chrome. Otherwise the orchestrator runs Lighthouse after merging.

## Report
Use the standard format (STATUS … NEXT_ACTION), with the actual command results. Make the report your final
message.
