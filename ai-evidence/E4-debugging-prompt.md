You are debugging defects found during my prototype review (checkpoint 3) of this repository:
`C:\Users\tiker\Downloads\TSIS01_Kalmurzaev_Nurdaulet\personal-website` (read `AGENTS.md` first).

Relevant files: `public/contact.php`, `public/.htaccess`, `src/templates/pages.mjs`, `src/templates/layout.mjs`,
`src/assets/js/main.js`, `src/assets/css/site.css`, `scripts/build.mjs`, `src/content/*.json`, and `tests/*.test.mjs`
(42 tests; `npm test` must stay green).

## Defects (observed symptoms)
**DEF-01 (NFR-08, AC-14, AC-15): no feedback without JavaScript.** With JS disabled, submitting the contact form
posts to `/contact.php`, which redirects to `/{lang}/contact.html?status=<code>#form`. The page looks unchanged: the
visitor never sees "Thank you…" or the error message, because only `main.js` reads `?status`. Requirement: the
result must be visible and localized with JS disabled. The site is static (no PHP rendering of pages), and the
CSP forbids inline scripts.

**DEF-02 (FR-12): the 404 page is always English on the host.** `public/.htaccess` has
`ErrorDocument 404 /en/404.html`, so `/kk/missing.html` and `/ru/missing.html` show the English 404 on Apache
(InfinityFree, Apache 2.4). The local `serve.mjs` picks the language correctly.

**DEF-03 (FR-12, content): wrong 404 heading.** The 404 `<h1>` shows the full `<title>` text, for example
"Page not found — Nurdaulet Kalmurzayev", because no heading key exists. Add a key `ui.notFoundHeading` to all
three JSON files with exactly these values: en "Page not found", ru "Страница не найдена", kk "Бет табылмады".
Do not change any other content text.

## Task
1. For each defect, explain the root cause in 1–3 sentences, pointing to file:line.
2. Implement the smallest correct fix. For DEF-01, prefer a no-JS mechanism that works with the static pages and
   the CSP (for example status blocks that CSS reveals with `:target`, generated from the existing
   `contact.messages`). JS behaviour must keep working.
3. Add or extend tests in `tests/` that would have caught each defect (they must fail on the old code). Run them
   against the old code first if possible, then the new code.
4. Run `npm test` (Node: `export PATH="/c/Program Files/nodejs:$PATH"`). Do not run git.

## Final answer
For each DEF: root cause, the fix (files changed), the test that covers it, and the test result before/after.
Then the final `npm test` summary.
