The refactor is finished. The rebuilt `dist/` is byte-for-byte identical to the build from before the changes (all 29 files), and `npm test` passes 47/47. I changed three files and left `main.js` alone, because the build copies it into `dist/` unchanged and any edit would break the identical-output check. I did not run git.

**(1) Before/after per file** (all under `C:\Users\tiker\Downloads\TSIS01_Kalmurzaev_Nurdaulet\personal-website\`)

| File | Lines before → after | What was extracted or removed |
|---|---|---|
| `src\templates\pages.mjs` | 185 → 223 | See below. |
| `src\templates\layout.mjs` | 109 → 117 | See below. |
| `scripts\build.mjs` | 62 → 77 | See below. |
| `src\assets\js\main.js` | 164 → 164 | Not changed (see 4). |

- **`pages.mjs`** got longer because of comments and one-argument-per-line calls, but each page renderer is now a short list of helper calls.
  - **Markup helpers:** `lines`, `at(depth, html)` for indentation, `classAttr`, `heading`, `para`, `buttonTo`, `block(tag, cls, inner, depth)` for an opening tag, its contents and the closing tag, `items` and `textItems` for lists, `card(tag, depth, content)` for the `card fade-in` cards, and `nameDescCard(level, depth)`.
  - **Name/description cards:** subjects, hobbies and plans used to repeat the same name-plus-description card; all three now use `nameDescCard`.
  - **Labelled sections:** `section({ id, title, body, attrs, headingAttrs })` replaces 8 hand-written `<section aria-labelledby="X-title"><h2 id="X-title">` blocks.
  - **Contact page:** split into `field()` (the three name/email/message fields were near-copies), `statusBlocks()`, `contactForm()` and `kebab()`.
  - **Repeated strings:** `'button'`, `'button button-secondary'` and `'card fade-in'` are now the constants `BUTTON`, `BUTTON_SECONDARY` and `CARD`.
  - **Moved out:** `GITHUB_PROFILE` now lives in `layout.mjs`.
- **`layout.mjs`**
  - **One page list:** the hard-coded `NAV_PAGES` array is now built from `PAGES` (every page except 404), so there is a single page list.
  - **Unused exports removed:** `NAV_PAGES` and `SOURCE_URL` are no longer exported; nothing imported them.
  - **Shared account URL:** `SOURCE_URL` is now built from `GITHUB_PROFILE`.
  - **Page links:** new exported `pageHref(lang, page)` replaces 8 copies of the `/${lang}/${page}.html` pattern in `layout.mjs` and `pages.mjs`.
  - **Defaults and leftovers:** `DEFAULT_LANG` replaces the hard-coded `/en/` for x-default, and the leftover `key` and `file` variables are gone.
  - **Language switch:** the two almost identical branches are now one template with a `state` attribute.
- **`build.mjs`**
  - **Split `main()`:** it now calls `loadContent()`, `buildPages(content)` and `copyStatic()`.
  - **Page list:** `Object.keys(PAGES)` is computed once as `PAGE_NAMES`, and the console message is unchanged.

**(2) Byte-for-byte comparison** (Git Bash). The baseline was taken before any change with `node scripts/build.mjs && cp -r dist "$TEMP/dist-e5-before"`. After the refactor:
```
node scripts/build.mjs && B="$TEMP/dist-e5-before"; diff -r "$B" dist && echo "diff -r: no differences"; (cd "$B" && find . -type f | sort | xargs sha256sum) > "$TEMP/e5-before.sha"; (cd dist && find . -type f | sort | xargs sha256sum) > "$TEMP/e5-after.sha"; wc -l < "$TEMP/e5-after.sha"; cmp "$TEMP/e5-before.sha" "$TEMP/e5-after.sha" && echo "SHA-256 manifests identical"
```
Output:
```
Built 21 pages (3 languages x 7 pages, 113.1 KB HTML) + assets + public/ -> dist/ in 21 ms
diff -r: no differences
29
SHA-256 manifests identical
```
All 29 files (HTML, CSS, JS, PHP, `.htaccess`, SVG) are identical. A separate `cmp` of `src/assets/js/main.js` against the baseline copy also matched.

**(3) `npm test`:** `tests 47, pass 47, fail 0, cancelled 0, skipped 0`.

**(4) Considered and rejected**
- **Splitting `main.js`:** any edit changes `dist/assets/js/main.js`, so it would fail the hard check. The candidate was moving `validate()`, `setFieldError()` and the fetch handler out of `initForm()` into top-level functions.
- **Sharing the form length limits (2/60, 254, 10/2000):** they are written out in `pages.mjs`, `main.js` and `contact.php`. Sharing one constant would mean changing `main.js` and `public/`, which are both off-limits.
- **Building the honeypot `<div class="hp" aria-hidden="true">` with `block()`:** that only works by slipping an extra attribute in through the class name, which is a hack. I kept it as plain lines.
- **Removing the empty line on the school card:** the school card has no degree, so it renders a line with only spaces. The `card()` helper keeps that line on purpose, because removing it would change the HTML.
- **Making `renderers` the only page list:** `build.mjs` still checks `PAGES` against `renderers` and fails loudly if one is missing. Merging the two would mix content keys with render functions in one object.
- **Dropping `langNames = {}`, the `exists()` helper, or `extLink`'s escaping of `cls`:** left as they were. They cost nothing, and changing them gains little.
- **A shared constants file:** a new file is outside the allowed scope, so the site constants live in `layout.mjs`. The tests keep their own copy of `LANGS`, but `tests/` was off-limits.
