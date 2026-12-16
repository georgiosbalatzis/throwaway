**STATUS** SUCCESS  
**MODEL / EFFORT** GPT‑6 Codex / effort unverified  
**OBJECTIVE** Keep gallery typography crops to whole headline lines.  
**SUMMARY** The capture script hides text from the first excluded line onward during the screenshot, clips six pixels below the last retained line box, and restores the original text nodes afterward.  
**FILES_CHANGED** [scripts/capture.mjs](/Users/giorgos/WebstormProjects/auto-parts-design-lab/.worktrees/crop/scripts/capture.mjs)  
**VERIFICATION** `node --check scripts/capture.mjs` and `git diff --check` passed. The requested desktop home capture completed against the served build with five home captures and five type samples, zero skipped, and zero failed. The script has no type-only flag, so I ran it from a temporary directory to keep generated files outside the worktree.  
**EVIDENCE** [All five generated previews](/tmp/motora-type-crop.nnm5ow/type-previews.png). I inspected each crop. All five show two complete lines with no glyphs from the next line, including the red third line in concept 04.  
**RISKS** None observed in the five desktop previews.  
**REQUESTED_SHARED_CHANGES** None.  
**COMMIT** None.