You are the implementation agent for a student's personal website. Generate the FIRST working version of the code.

## Read first (context)
Repository root: `C:\Users\tiker\Downloads\TSIS01_Kalmurzaev_Nurdaulet\personal-website`
1. `AGENTS.md` — scope, commands, conventions, forbidden actions. Follow it strictly.
2. `docs/01-requirements.md` — FR-01…FR-12, NFR-01…NFR-08, AC-01…AC-16.
3. `docs/03-design.md` — architecture, language switching (D1), storage (D3), page list.
4. `src/content/en.json` (and `ru.json`, `kk.json` with identical keys) — ALL visible text. Do not change these files and do not invent any text.

Repository map (existing): `AGENTS.md`, `LICENSE`, `.gitignore`, `docs/`, `ai-evidence/`, `src/content/*.json`.
Empty folders to fill: `src/templates/`, `src/assets/css/`, `src/assets/js/`, `scripts/`, `public/`.

## Create these files
- `scripts/build.mjs` — Node ≥ 20, built-in modules only. Reads the 3 JSON files, renders 7 pages per language (index, education, projects, activities, plans, contact, 404) into `dist/{lang}/`, copies `src/assets/` → `dist/assets/` and `public/` → `dist/` (root). Clean `dist/` first. Print a short summary.
- `src/templates/layout.mjs` — `layout({ t, lang, page, body })`: `<!DOCTYPE html>`, `<html lang>`, UTF-8 meta, viewport, unique `<title>` and `<meta name=description>` from `t.meta.pages[page]`, `<link rel=alternate hreflang>` for the 3 languages + x-default, an SVG favicon (`/assets/favicon.svg`), stylesheet `/assets/css/site.css`, a skip link, a header (monogram + name, `<nav aria-label>` with 6 links and `aria-current="page"`, the language switch linking to the SAME page in the other languages with `hreflang` and `lang` attributes, and a mobile menu `<button aria-expanded aria-controls>`), `<main id="main" tabindex="-1">`, a footer (from `t.ui.footer`, source-code link to `https://github.com/NurdauletKalm/tsis01-personal-website`, privacy link to `contact.html#privacy`), and `<script type="module" src="/assets/js/main.js">`. Escape all text with an `esc()` helper.
- `src/templates/pages.mjs` — one render function per page that returns only the `<main>` content, using the content keys exactly as named in the JSON. External links: `target="_blank" rel="noopener noreferrer"` + a visually hidden `t.ui.externalNote`.
- The contact page: a form `method="post" action="/contact.php"` with labelled inputs (name, email, message textarea), `required`, `minlength/maxlength`, a hidden `lang` field, a honeypot field named `website` hidden from humans and from screen readers, a submit button, an `aria-live="polite"` status region, and `data-msg-*` attributes holding the localized messages from `t.contact.messages` for the JS. The privacy section has `id="privacy"`.
- `src/assets/css/site.css` — mobile-first, custom properties, light theme plus dark via `prefers-color-scheme`, a 760 px breakpoint, max reading width ~720 px, cards, visible `:focus-visible`, `.visually-hidden`, contrast ≥ 4.5:1, subtle fade-in animations disabled under `prefers-reduced-motion`. No framework.
- `src/assets/js/main.js` — mobile menu toggle (Esc closes it, updates `aria-expanded`), remember the language choice in localStorage when a language link is clicked, contact form progressive enhancement: client validation with the localized `data-msg-*` texts, fetch POST, localized success/error/offline messages in the live region, and disabling the button while sending.
- `src/assets/favicon.svg` — a simple "NK" monogram.
- `public/index.html` — a root redirect: saved language → `navigator.language` (kk/ru/en) → `kk`, plus `<noscript>` links to all three languages.
- `public/contact.php` — POST only; same-origin check (Origin/Referer host == HTTP_HOST); honeypot; trim + validate (name 2–60, email `filter_var`, message 10–2000); a 60 s rate limit per `hash('sha256', IP + salt)` stored in `private/ratelimit/`; append a JSON line (time, lang, name, email, message — no IP) to `private/messages.jsonl` with `LOCK_EX`; respond with JSON `{ok, code}` when `Accept: application/json`, otherwise redirect to `/{lang}/contact.html?status=code#form`. Codes: ok, nameRequired, emailInvalid, messageLength, tooFast, serverError. Never echo input.
- `public/private/.htaccess` — deny all.
- `public/.htaccess` — force HTTPS, `ErrorDocument 404 /en/404.html`, security headers (`X-Content-Type-Options`, `Referrer-Policy`, `X-Frame-Options DENY`, a CSP that allows only 'self'), `AddDefaultCharset UTF-8`.
- `scripts/serve.mjs` — a tiny static server for `dist/` on 127.0.0.1:8090 (path traversal safe).
- `package.json` — `"type": "module"`, scripts `build`, `test` (`node scripts/build.mjs && node --test tests/`), `serve`; no dependencies.
- `README.md` — purpose, live URL placeholder `https://<subdomain>.infinityfreeapp.com`, structure, commands, deployment steps for InfinityFree, licenses.

## Constraints
- No dependencies. No external URLs other than github.com links from the content.
- Everything must work without JavaScript, except progressive enhancements.
- Do not write tests in this step and do not run git commands.
- When done, run `node scripts/build.mjs` once and fix any error it reports.

## Your final answer
Return: (1) a list of files created, with one line each; (2) the build output; (3) any requirement you could not fully meet; (4) any assumption you made.
