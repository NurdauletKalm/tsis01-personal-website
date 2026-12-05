All 42 tests pass on the first run of `npm test`, with no failures and nothing skipped. I only created files under `tests/`, changed no other file and did not run git.

**(1) Files created**
- `C:\Users\tiker\Downloads\TSIS01_Kalmurzaev_Nurdaulet\personal-website\tests\helpers.mjs`: small helpers to list and read `dist/` files, the 21 language pages and the content JSON, plus regex helpers for tags and attributes. It has no HTML parser and no dependencies.
- `C:\Users\tiker\Downloads\TSIS01_Kalmurzaev_Nurdaulet\personal-website\tests\build.test.mjs` (7 tests: FR-01, FR-10, NFR-03, AC-10)
- `C:\Users\tiker\Downloads\TSIS01_Kalmurzaev_Nurdaulet\personal-website\tests\i18n.test.mjs` (8 tests: FR-02, FR-10, AC-01, AC-02)
- `C:\Users\tiker\Downloads\TSIS01_Kalmurzaev_Nurdaulet\personal-website\tests\links.test.mjs` (5 tests: FR-05, FR-06, AC-06, AC-07, NFR-06)
- `C:\Users\tiker\Downloads\TSIS01_Kalmurzaev_Nurdaulet\personal-website\tests\privacy.test.mjs` (5 tests: NFR-04, AC-05)
- `C:\Users\tiker\Downloads\TSIS01_Kalmurzaev_Nurdaulet\personal-website\tests\a11y.test.mjs` (6 tests: NFR-03, NFR-05, AC-10, AC-11)
- `C:\Users\tiker\Downloads\TSIS01_Kalmurzaev_Nurdaulet\personal-website\tests\contact.test.mjs` (11 tests: FR-11, NFR-05, AC-14, AC-15, AC-16)

The tests use only `node:test` and `node:assert`, and every test name starts with the requirement IDs it checks.

**(2) `npm test` summary** (Node v26.13.1)
The build printed: "Built 21 pages (3 languages x 7 pages, 110.0 KB HTML) + assets + public/ -> dist/".
```
ℹ tests 42
ℹ suites 0
ℹ pass 42
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
```
No tests failed.

**(3) Failures: real defect or test mistake?**
There were no failures, so no site defects were found.

Things to know about how some checks behave:
- **21 pages:** `dist/` actually holds 22 HTML files, because the root redirect page `public/index.html` is copied in. The page-count test counts only `dist/{kk,ru,en}/*.html`. The link, privacy and inline-script checks also cover the root page.
- **Image alt text:** the site has no `<img>` elements at the moment, so this check passes without checking anything. It will start working when an image is added.
- **Checks beyond the brief:**
  - every page has a meta description;
  - every external link has the hidden "opens in a new tab" note;
  - there are no inline `<style>` elements or `on*=` event handlers;
  - every code `contact.php` can return has a message in `main.js`;
  - the Content-Security-Policy has no `unsafe-inline` or `unsafe-eval`;
  - the HTML pages contain no `mailto:`, `tel:` or email address.
- **The checks on `contact.php`** read the code as text after removing comments; they do not run PHP. For example, they confirm that validation comes before the first file write, but they do not prove how the handler behaves when it runs on the host.
- **Not tested against deliberately broken pages:** I did not break the site on purpose to confirm each test would catch the problem.
