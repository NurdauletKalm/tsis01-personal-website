I fixed all three defects and added 5 regression tests in a new file, `tests/review-cp3.test.mjs`. All 5 failed against the old code and pass now; `npm test` is green at 47/47. Two things are not checked: the `.htaccess` change has not run on the real Apache host, and I did not open the page in a browser with JavaScript off. I did not modify `docs/`, `ai-evidence/` or `AGENTS.md`, and did not run git.

**Before** means the new test file run against the old code after a build (`node --test tests/review-cp3.test.mjs`): 0 pass, 5 fail. The 42 existing tests passed before any change.

### DEF-01: no feedback without JavaScript (NFR-08, AC-14, AC-15)
- **Root cause:** After a no-JS post, `public/contact.php:29` redirects to `?status=<code>#form`. The only code that reads `?status` is `src/assets/js/main.js:113-115`. The page itself (`src/templates/pages.mjs:113-159`) is static and has no message for that result, so with JS off nothing changes on screen.
- **Fix:**
  - `public/contact.php`: the redirect now goes to `?status=<code>#status-<code>`. `?status=` stays because `main.js` still uses it.
  - `src/templates/pages.mjs`: the contact page now has one hidden message block per code the PHP can return (`ok`, `nameRequired`, `emailInvalid`, `messageLength`, `tooFast`, `serverError`). Each block's text comes from that language's existing `contact.messages`; I left out `offline` because only the JS uses it. There is no inline script, so the CSP is still met.
  - `src/assets/css/site.css`: a block is hidden unless the URL points at it (`.form-result:target`). When JS is running, the CSS hides the block too, because `main.js` already shows the same message and it would otherwise appear twice.
- **Tests:**
  - "DEF-01/NFR-08 no-JS redirect points to a per-code fragment"
  - "DEF-01/AC-14/AC-15 each contact page has a localized, CSS-revealed status block for every PHP code"
  - "DEF-01 JS behaviour is kept"
- **Result:** all three FAIL before, PASS after.

### DEF-02: the 404 page is always English on the host (FR-12)
- **Root cause:** `public/.htaccess:13` has a single `ErrorDocument 404 /en/404.html` that does not depend on the URL. Every missing page under `/kk/` or `/ru/` gets the English 404. The local `scripts/serve.mjs:73` picks the language from the path, which is why the bug only shows on the host.
- **Fix (`public/.htaccess`):** English stays the default. An Apache 2.4 `<If "%{REQUEST_URI} =~ m#^/kk/#">` block sets `/kk/404.html`, and an `<ElseIf>` block for `^/ru/` sets `/ru/404.html`.
- **Test:** "DEF-02/FR-12 .htaccess serves the 404 page in the language of the requested URL". It is a small model of how Apache picks the error page:
  - `/{kk,ru,en}/missing.html` and deeper paths get the matching language's 404.
  - `/missing.html` and `/kkx/missing.html` fall back to `/en/404.html`.
- **Result:** FAIL before, PASS after. My first version of the test also failed after the fix, because it didn't skip `#` comment lines in `.htaccess`. I made it ignore them, as Apache does.

### DEF-03: wrong 404 heading (FR-12, content)
- **Root cause:** `src/templates/pages.mjs:162` used `t.meta.pages.notFound.title`, which is the full page title ("Page not found — Nurdaulet Kalmurzayev"). There was no separate heading key.
- **Fix:**
  - Added `ui.notFoundHeading` to `src/content/en.json` ("Page not found"), `ru.json` ("Страница не найдена") and `kk.json` ("Бет табылмады"). No other content text changed.
  - `pages.mjs` now uses that key for the 404 heading.
- **Test:** "DEF-03/FR-12 the 404 <h1> is ui.notFoundHeading with the exact required text". It checks the exact value in each JSON file and in each built `404.html`.
- **Result:** FAIL before, PASS after.

### Final `npm test`
```
ℹ tests 47
ℹ pass 47
ℹ fail 0
ℹ duration_ms 137.2386
```
That is the original 42 plus the 5 new ones.

Files changed:
- `C:\Users\tiker\Downloads\TSIS01_Kalmurzaev_Nurdaulet\personal-website\public\contact.php`
- `C:\Users\tiker\Downloads\TSIS01_Kalmurzaev_Nurdaulet\personal-website\public\.htaccess`
- `C:\Users\tiker\Downloads\TSIS01_Kalmurzaev_Nurdaulet\personal-website\src\templates\pages.mjs`
- `C:\Users\tiker\Downloads\TSIS01_Kalmurzaev_Nurdaulet\personal-website\src\assets\css\site.css`
- `C:\Users\tiker\Downloads\TSIS01_Kalmurzaev_Nurdaulet\personal-website\src\content\en.json`
- `C:\Users\tiker\Downloads\TSIS01_Kalmurzaev_Nurdaulet\personal-website\src\content\ru.json`
- `C:\Users\tiker\Downloads\TSIS01_Kalmurzaev_Nurdaulet\personal-website\src\content\kk.json`
- `C:\Users\tiker\Downloads\TSIS01_Kalmurzaev_Nurdaulet\personal-website\tests\review-cp3.test.mjs` (new)
