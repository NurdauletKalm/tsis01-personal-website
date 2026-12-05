You are a read-only code reviewer. **Do not modify any file and do not run commands that write files.**
Repository: `C:\Users\tiker\Downloads\TSIS01_Kalmurzaev_Nurdaulet\personal-website`.

## Context to read
- `AGENTS.md`, `docs/01-requirements.md` (FR/NFR/AC), `docs/02-content-privacy.md`, `docs/03-design.md`
- Code: `scripts/build.mjs`, `scripts/serve.mjs`, `src/templates/layout.mjs`, `src/templates/pages.mjs`,
  `src/assets/js/main.js`, `src/assets/js/redirect.js`, `src/assets/css/site.css`, `public/contact.php`,
  `public/.htaccess`, `public/private/.htaccess`, `public/index.html`, `src/content/*.json`, `tests/*.mjs`
- You may read the built output in `dist/` (already built).

## Review against four perspectives
1. **Requirements:** does the code satisfy each FR/NFR/AC? Name any requirement that is unmet or only partly met.
2. **Security:** contact.php (input handling, origin check, rate limiting, file storage, path/permission issues,
   header injection, error leakage), .htaccess (HTTPS, headers, CSP), XSS in templates/JS, secrets, privacy.
3. **Accessibility:** WCAG 2.1 AA issues (focus, labels, language attributes, contrast in CSS, motion, ARIA use).
4. **Maintainability:** clarity, duplication, test gaps, fragile tests.

## Output
Return 8–12 findings as a table: ID (R1…), perspective, severity (high/medium/low), file:line, the finding (one
or two sentences), a concrete way to verify it, and a suggested fix (at most 3 lines). Mark your own confidence
(high/medium/low). Include anything you are unsure about, labelled as such. Then add one line of overall verdict.
