You are refactoring this repository for maintainability (NFR-07) with **no behaviour change**:
`C:\Users\tiker\Downloads\TSIS01_Kalmurzaev_Nurdaulet\personal-website` (read `AGENTS.md` first).

## Scope
Files you may change: `src/templates/pages.mjs`, `src/templates/layout.mjs`, `scripts/build.mjs`, `src/assets/js/main.js`.
Do NOT change: `src/content/*.json`, `public/*`, `src/assets/css/site.css`, `tests/*`, `docs/`, `ai-evidence/`, `AGENTS.md`.

## Goals
1. Find duplicated markup patterns in `pages.mjs` (for example the repeated card / list / section-heading markup
   across education, projects, activities and plans) and extract small, well-named helper functions (e.g.
   `section()`, `card()`, `list()`), keeping each page renderer short and readable.
2. Remove dead code, unused parameters/exports and magic strings (e.g. repeated page lists or language arrays
   that should come from one constant shared by `build.mjs` and the templates).
3. In `main.js`, split long functions into named functions with single responsibilities if that improves clarity.
4. Keep everything dependency-free.

## Hard acceptance check: byte-identical output
Before you change anything, run `node scripts/build.mjs`, then copy `dist/` to a temporary folder outside the repo
(for example `$TEMP/dist-e5-before`). After refactoring, rebuild and compare EVERY file byte for byte (for
example `diff -r` or SHA-256 per file). **The built HTML/CSS/JS/PHP must be identical.** If an improvement would
change the output, don't do it (or explain why the output change is harmless and revert it anyway). `npm test`
must stay 47/47 (Node: `export PATH="/c/Program Files/nodejs:$PATH"`). Do not run git.

## Final answer
(1) a short before/after summary per file (line counts and what was extracted or removed); (2) the result of the
byte-for-byte comparison, with the exact command and output; (3) the `npm test` summary; (4) anything you
considered and rejected, and why.
