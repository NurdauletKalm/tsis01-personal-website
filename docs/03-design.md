# T3 — Software design

## 1. Sitemap

Source: [`diagrams/sitemap.mmd`](diagrams/sitemap.mmd) (Mermaid). Every language has the same six pages plus a 404 page:
`/{kk|ru|en}/index.html, education.html, projects.html, activities.html, plans.html, contact.html, 404.html`.
The root `/index.html` sends the visitor to the saved language, then to the browser language, and falls back to Kazakh.

## 2. Wireframes (low fidelity)

Desktop: [`diagrams/wireframe-desktop.svg`](diagrams/wireframe-desktop.svg). Mobile: [`diagrams/wireframe-mobile.svg`](diagrams/wireframe-mobile.svg).

- **Desktop (≥ 760 px):** a top bar with the name/monogram on the left, six navigation links in the middle and the KK | RU | EN switch on the right. Below it, a single 720 px reading column with the page heading, sections as cards or lists, and a footer with the source-code link.
- **Mobile (< 760 px):** a top bar with the name, the language switch and a menu button. The menu opens a full-width list of the six pages. Content is one column, cards stack, and touch targets are at least 44 px.

## 3. UML

| Diagram | Source |
|---|---|
| Sequence diagram: language switch + contact form | [`diagrams/sequence-contact.mmd`](diagrams/sequence-contact.mmd) |
| Component diagram: build time and run time | [`diagrams/components.mmd`](diagrams/components.mmd) |

## 4. Architecture

- **Static site generator (own, ~150 lines, no dependencies).** `scripts/build.mjs` reads `src/content/{kk,ru,en}.json`, renders every page with the template functions in `src/templates/`, and writes `dist/{lang}/{page}.html`. Assets and `contact.php` are copied to `dist/`. The content (JSON) is separate from the presentation (templates + CSS).
- **Page structure:** `layout()` builds `<html lang>`, `<head>` (title, description, `hreflang` alternates, canonical, CSP-compatible assets), a skip link, a header (nav + language switch), `<main id="main">` and a footer. Each page renderer returns only its `<main>` content.
- **Navigation:** the same six links on every page; the current page is marked with `aria-current="page"`. On mobile, a `<button aria-expanded>` toggles the menu, and without JavaScript the menu is always visible.
- **Language switching:** each page links to the *same page* in the other two languages (`/ru/projects.html` → `/kk/projects.html`). The links are plain `<a>` elements with `hreflang` and `lang` attributes, so switching works without JavaScript. The JS only remembers the choice (`localStorage`) for the root redirect.
- **Storage approach:** there is no database. Content is static JSON compiled into HTML at build time. Form messages are appended as JSON lines to `private/messages.jsonl`, and access to that folder is blocked by `.htaccess` (`Require all denied`). Rate-limit timestamps are stored per hashed IP in `private/ratelimit/`.
- **Contact handler:** `contact.php` accepts POST only. It checks the same origin, rejects a filled honeypot, validates and trims input, enforces a 60-second limit per hashed IP, stores the message, and returns JSON (fetch) or redirects back with a status (no-JS fallback).

## 5. Design decisions and trade-offs

| ID | Decision | Alternatives | Trade-off |
|---|---|---|---|
| D1 | **Build-time static pages per language** (`/kk/`, `/ru/`, `/en/`) | client-side JS translation of one page | ✔ correct `lang`, titles and metadata per URL, works without JS, shareable links per language, fast. ✘ requires a build step and 21 generated files; text changes need a rebuild. |
| D2 | **No CSS framework; one hand-written CSS file with custom properties** | Bootstrap / Tailwind CDN | ✔ ~10 KB, no third-party requests (privacy, CSP), full control of contrast and focus styles. ✘ more CSS to maintain myself; no ready components. |
| D3 | **Contact form stored in a protected file instead of sending email** | PHP `mail()`, third-party form service | ✔ works on the InfinityFree free plan (outgoing mail is restricted), no visitor data goes to third parties. ✘ I have to read messages in the file manager; no email notification. |
| D4 | **No login / private area** | PHP session login | ✔ no credentials to protect, and nothing private is published. ✘ no restricted photos (I chose not to publish personal photos at all). |

## 6. Reuse and licenses

| Component | Use | License |
|---|---|---|
| Own code (templates, CSS, JS, PHP, build, tests) | whole site | MIT (see `LICENSE`) |
| Node.js built-in modules (`fs`, `path`, `node:test`) | build and tests (dev only) | MIT (Node.js) |
| Mermaid syntax | diagram sources (rendered by GitHub / mermaid.live) | MIT |
| Playwright-core (dev tool on my PC, not in the repository) | screenshots and browser checks | Apache-2.0 |
| System fonts | text | provided by the visitor's OS |

No third-party CSS, JavaScript, images or fonts are shipped with the website.
