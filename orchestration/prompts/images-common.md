# Worker contract — image generation

Model: gpt-6.2-sol, effort low. Repository: this directory. Read `AGENTS.md` and
`orchestration/asset-plan.md` first (global rules, label rules, output/optimisation rules).

Objective: generate the images assigned below with your built-in image generation tool,
inspect each one visually, optimise it, and log it.

For each assigned image:
1. Write a precise photographic prompt from the asset plan row + the section's art direction
   + the global rules (no logos/badges/flags/plates/readable text except the fictional wordmark).
   For products: square 1:1, identical studio setup across all products: seamless light-grey
   (#ECEDEE) background, soft key light from upper left, gentle contact shadow, product centred
   filling ~70% of frame, 3/4 front view (alternates: different angle, e.g. side/top/back).
2. Generate it. Copy the produced file from wherever the tool saved it into
   `assets-src/<relative path>.png` (create dirs).
3. Open/view the image and check: correct subject, no logos/flags/plates, no garbled text,
   correct anatomy. Regenerate at most once if flawed.
4. Optimise into `public/images/...webp` with cwebp per the asset plan
   (products: `cwebp -q 82 -resize 1200 1200 in.png -o out.webp`;
   photos: `cwebp -q 80 -resize 1920 0 in.png -o out.webp`).
5. Append one JSON line to your own log file `orchestration/asset-log-<WORKER>.jsonl`.

Do not edit any other files. Do not commit. Finish with the AGENTS.md report format, including a
table of every file produced with its final pixel size and any remaining flaw.
