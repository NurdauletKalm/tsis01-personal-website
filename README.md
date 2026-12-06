# Personal website — Nurdaulet Kalmurzayev (KBTU TSIS #01)

A trilingual (Kazakh / Russian / English) personal website for a KBTU Software Engineering assignment.
It is a static site generated at build time from JSON content, plus one small PHP contact handler.

- **Live site (HTTPS, InfinityFree, PHP form working):** https://24b031830.freedev.app/
- Mirror (GitHub Pages, static, deployed by CI after the tests pass): https://nurdauletkalm.github.io/tsis01-personal-website/

## Documents (submission evidence)

| Task | File |
|---|---|
| T1 Requirements, backlog, checkpoints | `docs/01-requirements.md` |
| T2 Content inventory, privacy, ethics | `docs/02-content-privacy.md` |
| T3 Design, sitemap, wireframes, UML (Mermaid sources in `docs/diagrams/`) | `docs/03-design.md` |
| T4 Implementation: first AI output = tag `v0.1-first-ai-output` | `ai-evidence/E2-*` |
| T6 Testing, traceability, defects, security | `docs/06-testing.md`, `docs/evidence/` |
| T7 AI workflow and agentic review | `docs/07-ai-workflow.md`, `ai-evidence/E1…E6` |
| T8 Launch and reflection | `docs/08-launch.md` |
| Manual user-test checklist | `docs/user-test-checklist.md` |
- Requirements: [`docs/01-requirements.md`](docs/01-requirements.md) · Design: [`docs/03-design.md`](docs/03-design.md)
- Instructions for AI coding agents: [`AGENTS.md`](AGENTS.md)

## Structure

```
src/content/{kk,ru,en}.json   all visible text (identical keys in every language)
src/templates/layout.mjs      <head>, header, navigation, language switch, footer
src/templates/pages.mjs       one render function per page (returns the <main> content)
src/assets/css/site.css       the only stylesheet (mobile-first, light/dark)
src/assets/js/main.js         progressive enhancement: menu, language memory, form via fetch
src/assets/js/redirect.js     root redirect to the saved / browser language
src/assets/favicon.svg        "NK" monogram
public/                       copied as-is to dist/: index.html, contact.php, .htaccess, private/.htaccess
scripts/build.mjs             generator → dist/{kk,ru,en}/{index,education,projects,activities,plans,contact,404}.html
scripts/serve.mjs             local static preview of dist/
tests/                        automated tests (node:test)
docs/, ai-evidence/           assignment documentation and AI prompts/responses
```

## Commands

Node.js 20 or newer is required. There are no dependencies, so `npm install` is not needed.

| Command | What it does |
|---|---|
| `npm run build` (or `node scripts/build.mjs`) | cleans and regenerates `dist/` |
| `npm test` | builds, then runs `node --test tests/` |
| `npm run serve` | serves `dist/` at http://127.0.0.1:8090 (static only — PHP is not executed locally) |

## Deployment to InfinityFree

Current release: `https://24b031830.freedev.app` (hosting account `if0_43628332`; the `freedev.app` subdomain is served over HTTPS by the host).

1. Create a free InfinityFree account and hosting account with a free subdomain.
2. Check that `https://<subdomain>/` works (free subdomains use the host's certificate; custom domains need the free SSL certificate from the control panel).
3. Build with the public address: `SITE_URL=https://<subdomain> node scripts/build.mjs` (do not run `npm test` afterwards, it rebuilds without `SITE_URL`).
4. Upload the **contents** of `dist/` (including the hidden `.htaccess` files and the `private/` folder) into
   `htdocs/` with the file manager ("Upload & Unzip" a zip of `dist/`) or an FTP client, and delete the default `index2.html`.
5. Open `http://<subdomain>/` and check that it redirects to HTTPS and then to a language.
6. Send a test message from the contact form and check that `htdocs/private/messages.jsonl` was created and that
   `https://<subdomain>/private/messages.jsonl` returns 403.
   The host blocks non-browser clients such as curl, so run these checks in a browser (`scripts/browser-tests.cjs`).
7. Read messages in the file manager and delete them after replying (see the privacy statement).

Never upload or commit `private/` data, credentials or `.env` files.

## Licenses

- Code (templates, CSS, JavaScript, PHP, scripts, tests): MIT — see [`LICENSE`](LICENSE).
- Content (texts in `src/content/`): © 2026 Nurdaulet Kalmurzayev.
- No third-party CSS, JavaScript, images or fonts are shipped; system fonts are used.
