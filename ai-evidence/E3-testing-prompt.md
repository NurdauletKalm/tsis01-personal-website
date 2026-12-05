You are the test engineer for this repository: `C:\Users\tiker\Downloads\TSIS01_Kalmurzaev_Nurdaulet\personal-website`.

## Context to read
- `AGENTS.md` (commands, conventions, forbidden actions)
- `docs/01-requirements.md` — FR/NFR/AC IDs; tests must name the IDs they verify
- `docs/02-content-privacy.md` — what is private and must never be published
- `scripts/build.mjs`, `src/templates/*.mjs`, `src/assets/js/main.js`, `public/contact.php`, `public/.htaccess`, `src/content/*.json`

Private values that must NEVER appear in `dist/` (from my CV): phone `[REDACTED-PHONE]` (also two other formats of it), the address words `[REDACTED-ADDRESS]` / `[REDACTED-POSTCODE]`, the birth date `[REDACTED-DOB]`, and the email `[REDACTED-EMAIL]`.

> **Redaction note (added before publishing):** the original prompt sent to the agent contained my real values here. They were replaced with placeholders in this public copy; the real values are kept only in the git-ignored file `tests/private-values.local.json` on my PC.

## Task
Write automated tests with **Node's built-in `node:test` and `node:assert` only** (no dependencies) in `tests/`. They run after `node scripts/build.mjs` (see `npm test`). Split them into these files:
1. `tests/build.test.mjs` — exactly 21 HTML pages (3 languages × 7); each has `<!DOCTYPE html>`, `<meta charset="utf-8">`, the correct `<html lang>`, exactly one `<h1>`, a `<main id="main">`, a skip link as the first link, and a nav with 6 links and exactly one `aria-current="page"` (except 404). (FR-01, FR-10, NFR-03)
2. `tests/i18n.test.mjs` — all three JSON files have identical key structure and array lengths; no empty strings; KK and RU text contains Cyrillic; KK contains at least one Kazakh-specific letter (ә ғ қ ң ө ұ ү һ і); `<title>`s are unique across all 21 pages; every page's language switch links to the SAME page name in the other two languages, with matching `hreflang`. (FR-02, FR-10, AC-01, AC-02)
3. `tests/links.test.mjs` — every internal `href`/`src` in `dist/` resolves to an existing file (ignore `#fragment`/`?query`); every external link is `https://`, has `target="_blank"` and `rel` containing `noopener` and `noreferrer`; project links point to `github.com/NurdauletKalm/`; no `<script src>`, `<link href>` or `<img src>` loads from another origin. (FR-05, FR-06, AC-06, AC-07, NFR-06)
4. `tests/privacy.test.mjs` — none of the private values above appear in any `dist/` file (case-insensitive, also with spaces/dashes removed for the phone); no `cookie`/analytics/tracker strings in the JS. (NFR-04, AC-05)
5. `tests/a11y.test.mjs` — every `<img>` has a non-empty `alt`; every form control (except the honeypot) has a `<label for>`; the honeypot is inside `aria-hidden="true"` and has `tabindex="-1"`; the contact form has a status region with `aria-live`; the CSS contains `:focus-visible`, `prefers-reduced-motion` and a 760px media query; no inline `style=` or inline `<script>` without `src` (CSP). (NFR-03, NFR-05, AC-10, AC-11)
6. `tests/contact.test.mjs` — static checks of `public/contact.php`: POST only, honeypot field name `website`, limits name 2–60 / message 10–2000 / email via `filter_var`, a 60-second rate limit, writes to `private/messages.jsonl` with `LOCK_EX`, never `echo $_POST`/`print_r`; the HTML form uses the same field names and `maxlength`s; each language's contact page has `data-msg-*` for all 7 message codes. Also `public/.htaccess` forces HTTPS and sets `X-Content-Type-Options`, `Referrer-Policy` and `Content-Security-Policy`; `public/private/.htaccess` denies all. (FR-11, NFR-05, AC-14–AC-16)

Use small helper functions (`tests/helpers.mjs`) to list and read files from `dist/`, and simple regexes (no HTML parser dependency). Each `test()` name must start with the requirement IDs, e.g. `"FR-02/AC-01 language switch keeps the page"`.

## Then
Run `npm test` (Node is in `C:\Program Files\nodejs`; in bash use `export PATH="/c/Program Files/nodejs:$PATH"`). **Do not change any non-test file.** If a test fails because of a real defect in the site, keep the test, mark nothing as skipped, and report the defect.

## Final answer
(1) the files you created; (2) the full `npm test` summary (pass/fail counts) and the names and messages of any failing tests; (3) for each failure, whether it is a real site defect or a test mistake, and why.
