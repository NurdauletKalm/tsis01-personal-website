# AGENTS.md — instructions for AI coding agents

## Project
Trilingual (Kazakh / Russian / English) personal website of Nurdaulet Kalmurzayev, built for KBTU Software
Engineering TSIS #01. It is a static site generated at build time, plus one small PHP contact handler, hosted on
InfinityFree over HTTPS.

## Scope (fixed)
- Pages per language: index (Home), education, projects, activities, plans, contact, 404. Requirements are in
  `docs/01-requirements.md` (FR-01…FR-12, NFR-01…NFR-08, AC-01…AC-16) and the design is in `docs/03-design.md`.
- All visible text comes from `src/content/{kk,ru,en}.json`. **Never** hard-code user-facing text in templates
  or JS, and never invent facts, achievements, grades or links that are not in the content files.
- Private data must never appear in the output: phone number, home address, date of birth, email address,
  grades, school name. `tests/privacy.test.mjs` enforces this.
- No login, analytics, cookies, CDNs, web fonts or third-party scripts.

## Commands
- Build: `node scripts/build.mjs` → `dist/`
- Test: `npm test` (runs `node --test tests/`, after building)
- Local preview: `node scripts/serve.mjs` → http://127.0.0.1:8090 (static only; PHP is tested on the host)
- No `npm install` is needed: the project has no dependencies.

## Conventions
- Semantic HTML5, one CSS file (`src/assets/css/site.css`) with custom properties, mobile-first, 760 px breakpoint.
- Vanilla ES modules for JS; the site must work without JavaScript (navigation, language switch, form POST fallback).
- Accessibility: correct `lang`, skip link, landmarks, `aria-current`, labelled inputs, visible focus,
  contrast ≥ 4.5:1, `prefers-reduced-motion` respected.
- PHP 8: validate on the server, return JSON for fetch and redirect for no-JS posts, never echo raw input.
- Commits: small, imperative, and they reference requirement IDs (e.g. `feat: language switch keeps page (FR-02)`).

## Forbidden
- Adding dependencies, frameworks or external requests without asking.
- Committing secrets, `.env` files, hosting credentials or `private/` data.
- Deploying, pushing to `main` directly, or rewriting history.

## Definition of done for a change
Build succeeds, `npm test` passes, no new privacy-scan hits, and the acceptance criteria named in the change are
checked in a browser at 375 px and 1440 px.
