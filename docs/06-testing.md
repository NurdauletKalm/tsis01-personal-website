# T6 — Testing, security and quality

## 1. Test runs (executed)

| Run | Where | Result | Evidence |
|---|---|---|---|
| Unit / static suite (`npm test`, node:test) | my PC (Node 26) and GitHub Actions (Node 22) | **50 / 50** on my PC; 49 + 1 skipped on CI (exact-value privacy check needs my local private file) | `npm test`, Actions runs |
| Mutation check (6 deliberate defects) | my PC | **6 / 6 detected** | `evidence/mutation-check.txt` |
| Browser tests (`scripts/browser-tests.cjs`), Chrome, local | my PC | 12 / 12 | `evidence/browser-tests-relative-local.json` |
| Browser tests, Chrome, **live HTTPS site** | public URL | **12 / 12** | `evidence/browser-tests-live-github-pages.json` |
| Browser tests, **Microsoft Edge**, live site | public URL | **12 / 12** | `evidence/browser-tests-live-edge.json` |
| Browser tests, Chrome, **InfinityFree** | https://24b031830.freedev.app | **12 / 12** | `evidence/browser-tests-live-infinityfree.json` |
| Hosted server checks on InfinityFree (headers, HTTPS, PHP form, rate limit, 403, 404, cache) | https://24b031830.freedev.app | **21 / 21** | `evidence/infinityfree-hosted-checks.json`, screenshots `if_01…if_06` |
| Lighthouse (mobile), 3 live pages | public URL | Performance 96–100, Accessibility 100, Best Practices 100, SEO 100; 8–9 KB per page | `evidence/lighthouse/` |
| Live HTTPS checks (curl) | public URL | HTTP→HTTPS 301; UTF-8; correct `lang`; Kazakh letters intact; 21/21 pages and assets 200 | `evidence/live-https-checks.txt` |
| No-JS form result (DEF-01) | my PC, Chrome with JS off | localized message shown | `evidence/def01-nojs-check.txt` |
| Refactor safety (E5) | my PC | `dist/` byte-identical (29 files) | `evidence/e5-refactor-verification.txt` |
| Manual test with another person (Aiman) | Xiaomi Redmi Note 10 Pro, live InfinityFree site | **Pass** — tasks U1–U7 completed, no defects reported | `user-test-checklist.md` |

## 2. Test cases

| TC | What is tested | Type | Result |
|---|---|---|---|
| TC-01 | Home shows name, KBTU, major, year, focus; one `<h1>`; nav with 6 links | unit (`build.test`) + screenshot | Pass |
| TC-02 | Language switch opens the same page (18 pages × 2 targets) | browser + unit (`i18n.test`) | Pass |
| TC-03 | Navigation stays in the chosen language | browser + unit | Pass |
| TC-04 | Education / Activities / Plans content complete in 3 languages; key parity; no empty strings; Kazakh letters present | unit (`i18n.test`) + my manual review of every string | Pass |
| TC-05 | Every internal link resolves; project links go to `github.com/NurdauletKalm/` | unit (`links.test`) | Pass |
| TC-06 | External links: HTTPS, `target=_blank`, `rel=noopener noreferrer`, hidden "new tab" note | unit | Pass |
| TC-07 | Contact page: GitHub link, privacy section, no email/phone/`mailto:`/`tel:` | unit + screenshot | Pass |
| TC-08 | Client validation shows localized errors and sends nothing (empty, bad email) | browser | Pass |
| TC-09 | Unique `<title>` and description on all 21 pages | unit | Pass |
| TC-10 | Server validation, honeypot, rate limit, storage, never echoes input | static checks of `contact.php` (unit) + runtime on InfinityFree (valid, foreign origin, honeypot, invalid email, short fields, 405, rate limit, 403 on stored file) | Pass |
| TC-11 | Unknown URL → 404 page with link home | browser (local + live) | Pass (InfinityFree: 404 in the language of the URL; GitHub Pages mirror: English 404) |
| TC-12 | No horizontal scroll at 320, 375, 768, 1440, 1920 px on all 21 pages (105 checks) | browser | Pass |
| TC-13 | Keyboard: skip link first, visible focus, logical Tab order, labels, `aria-live`, contrast | browser + unit (`a11y.test`) + Lighthouse 100 | Pass |
| TC-14 | Privacy scan: no phone, address, birth date, email, KZ phone or dd.mm.yyyy pattern; no trackers | unit (`privacy.test`) | Pass |
| TC-15 | HTTPS on the deployed site, HTTP→HTTPS redirect | live curl (Pages), Chrome request (InfinityFree) | Pass (301 on both hosts) |
| TC-16 | Security headers (CSP, nosniff, HSTS, frame-ancestors) | static check of `.htaccess` (unit) + live headers on InfinityFree | Pass on InfinityFree (the GitHub Pages mirror cannot set headers) |
| TC-17 | Build + tests run in CI on every push | GitHub Actions | Pass |
| TC-18 | Works without JavaScript: menu visible, language links, form posts natively | browser (JS disabled) | Pass (on InfinityFree after the host's cookie check; a first visit without JS sees the host's "requires Javascript" page) |
| TC-19 | Mobile menu: opens, `aria-expanded`, Esc closes, language switch reachable | browser | Pass |
| TC-20 | Root `/` redirects to the browser language (ru-RU → /ru/) | browser (live) | Pass |
| TC-21 | No JavaScript errors and no failed requests | browser | Pass |
| TC-22 | Browser compatibility: Chrome and Edge (Chromium); Firefox not installed | browser | Pass (Chrome, Edge) |
| TC-23 | Performance / page weight | Lighthouse | Pass (96–100, ≤ 9 KB) |
| TC-24 | Manual user test with another person (Aiman, Xiaomi Redmi Note 10 Pro) | manual | Pass (no defects reported) |

## 3. Requirements traceability

| AC | Requirement | Test cases | Result |
|---|---|---|---|
| AC-01 | FR-02 | TC-02 | Pass |
| AC-02 | FR-02 | TC-03 | Pass |
| AC-03 | FR-01 | TC-01, screenshots live_02–04 | Pass |
| AC-04 | FR-03, FR-04 | TC-04 | Pass |
| AC-05 | NFR-04 | TC-14 | Pass |
| AC-06 | FR-05 | TC-05 | Pass |
| AC-07 | FR-06 | TC-06 | Pass |
| AC-08 | NFR-01 | TC-12 | Pass |
| AC-09 | NFR-01 | TC-19 | Pass |
| AC-10 | NFR-03 | TC-13 | Pass |
| AC-11 | NFR-03 | TC-13 (labels; site has no `<img>`, icons are decorative inline SVG with `aria-hidden`) | Pass |
| AC-12 | FR-09, NFR-04 | TC-07, privacy text review | Pass |
| AC-13 | FR-08 | TC-04 | Pass |
| AC-14 | FR-11 | TC-08, TC-10 | Pass (message stored on InfinityFree, success shown) |
| AC-15 | FR-11 | TC-08, TC-10 | Pass (client and server) |
| AC-16 | NFR-05 | TC-10, TC-15, TC-16 | Pass |

## 4. Defect log

| ID | Found by | Defect | Fix (commit) | Verified by |
|---|---|---|---|---|
| DEF-01 | my CP3 review | No form result without JavaScript | CSS `:target` status blocks (E4) | new tests + Chrome with JS off |
| DEF-02 | my CP3 review | 404 always English on Apache | per-language `ErrorDocument` (E4) | new test |
| DEF-03 | my CP3 review | 404 heading repeated the full title | `ui.notFoundHeading` (E4) | new test |
| DEF-04 | AI review R7 | Tab order did not match the visual order (language switch before nav) | DOM order changed | TC-13b before/after |
| DEF-05 | AI review R1/R2 | Unbounded storage; non-atomic rate limit | size cap, pruning, `flock` | static tests; rate limit checked on InfinityFree |
| DEF-06 | AI review R5 | PHP errors could be displayed | `display_errors=0`, exception handler | static tests |
| DEF-07 | AI review R6 | Privacy statement did not mention localStorage and hashed IP | text added in KK/RU/EN | review |
| DEF-08 | push guard | **The test files contained my real phone, address, birth date and email** (needed for the privacy scan) | values moved to a git-ignored local file; 3 unpushed commits rewritten; repository scanned clean | object scan: 0 hits |
| DEF-09 | CI | `node --test tests/` not supported on Node 22 | explicit test file list | CI green |
| DEF-10 | live test | Root-absolute links broke under the GitHub Pages sub-folder | relative internal URLs | live browser tests 12/12 |
| DEF-11 | Lighthouse | SEO 82: relative canonical/hreflang | absolute URLs via `SITE_URL` | Lighthouse SEO 100 |
| DEF-12 | InfinityFree check | The host caches every file for 30 days, so my updated page did not appear | `.htaccess`: HTML `Cache-Control: no-cache` | new unit test (fails without the fix) + live header `no-cache` |
| DEF-13 | InfinityFree check | Privacy statement said "no cookies", but the host sets an anti-bot cookie `__test` (R12) | statement rewritten in KK/RU/EN | live page + screenshot `if_06` |

## 5. Security and dependability review

| Area | Status |
|---|---|
| HTTPS | Both hosts serve only HTTPS (301 from HTTP); on InfinityFree `.htaccess` forces it and adds HSTS. |
| Input validation | Client (localized messages) **and** server (`contact.php`): types, lengths in code points, email via `filter_var`, Unicode trim; raw input never echoed. |
| XSS | All template text escaped (`esc()`); JS writes only `textContent`; CSP `script-src 'self'` without inline scripts. |
| CSRF / abuse | Same-origin check, honeypot, 60 s rate limit per salted IP hash (atomic), 1 MB storage cap, POST only. |
| Secret handling | No secrets in the repository (scanned); IP salt generated on the server; `.env`, `*.local.json`, `private/` git-ignored; account passwords entered only by me. |
| Authentication | Not used (no private area), so there are no credentials to protect. |
| Graceful failure | Offline / server error messages in 3 languages; no-JS fallback; localized 404. |
| Backup | Source on GitHub (public) + local Git; release tag `v1.0`; the build can be reproduced with `npm test`. |
| Dependencies | None at runtime or build time (Node built-ins only); dev tools on my PC (playwright-core, lighthouse) are not part of the repository. |
