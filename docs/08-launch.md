# T8 — Deployment, launch evidence and reflection

## 1. Launch record

| Item | Value |
|---|---|
| Public HTTPS URL (live now) | https://nurdauletkalm.github.io/tsis01-personal-website/ (GitHub Pages, deployed by CI after the tests pass) |
| InfinityFree release | **Pending:** the InfinityFree account must be created and signed in by me (it cannot be done by the AI tool). The upload package and steps are ready (§2). |
| Repository | https://github.com/NurdauletKalm/tsis01-personal-website |
| Release tag | `v1.0` (final commit in `04_Demo.txt`) |
| Launch date | 6 December 2026 (GitHub Pages) |
| Screenshots | `docs/screenshots/live_01…live_13` (full-screen captures on my PC) |
| Checks on the hosted site | 12/12 browser tests in Chrome and in Edge; Lighthouse; HTTPS/UTF-8/language checks (see `06-testing.md`) |

### Hosting limitations

- **GitHub Pages:** static only, so the PHP contact form cannot run there. A submission shows the localized
  "could not be sent" message. Custom headers (CSP, HSTS) cannot be set, and missing pages show the English 404.
- **InfinityFree** (once deployed): free plans may show an anti-bot check page on the first visit, which needs
  JavaScript and sets a cookie. This was flagged in review R12 and will be checked on the host. Outgoing email is
  restricted, which is why messages are stored in a protected file (design decision D3).

## 2. InfinityFree deployment steps (release package ready)

1. Sign in at https://dash.infinityfree.com (for example "Log in with GitHub") → **Create Account** → choose a free
   subdomain, for example `nurdaulet-kalmurzayev.infinityfreeapp.com`.
2. Build the release with the public address: `SITE_URL=https://<subdomain> node scripts/build.mjs`.
3. Open **Control Panel → Online File Manager → htdocs**, delete the default `index2.html`, and upload the **contents** of
   `dist/`, including `.htaccess`, `contact.php` and `private/.htaccess`.
4. In the control panel, enable the free SSL certificate and wait until `https://` works.
5. Run the hosted checks: `node scripts/browser-tests.cjs https://<subdomain> out.json`, plus one real form
   submission, a second submission within 60 s (expect "wait a minute"), and `https://<subdomain>/private/messages.jsonl` (expect 403).

## 3. Reflection (what changed from first prompt to launch)

My first prompt asked an AI agent for a requirements baseline. I expected to keep most of it, but I changed more
than I thought. The agent produced a tidy list of requirements, user stories and a backlog. However, it excluded a
contact form, while the assignment explicitly asks for forms and validation messages. So my first real decision was
to disagree with the AI and add a form with server-side validation. That decision shaped the rest of the project,
because a form brings privacy, spam and security questions that a static page does not have.

The implementation agent produced a working first version quickly: 21 pages in three languages from my content
files. What I learned is that a working first version is not a finished one. When I reviewed the prototype, I found
that the form showed nothing when JavaScript was off, that the 404 page was always English on Apache, and that the
404 heading repeated the page title. None of these were visible in a quick look. I only found them because I
checked against my acceptance criteria.

Verification was the most important part of the work. When all 42 generated tests passed on the first run, I did
not trust it. I broke the site on purpose six times, and the tests caught every break. When the refactoring agent
said the output was unchanged, I compared every built file byte by byte with my own snapshot. When the review agent
listed twelve findings, I reproduced each one before acting. I accepted seven, corrected two and rejected one. For
example, it suggested removing the `X-Forwarded-Proto` condition from the HTTPS redirect. I kept it, because on a
proxied free host that change can create an endless redirect.

The most serious mistake was not in the website at all. To test that my phone number, address, birth date and
email never appear on the site, the generated test file contained those exact values. A public repository would
have published them. The push was blocked, and I moved the values to a git-ignored local file and rewrote the
unpushed commits. This taught me that security and privacy have to be checked in the repository and the evidence,
not only in the product.

Deployment also changed the code. On GitHub Pages the site lives in a sub-folder, so my root-absolute links broke.
I switched to relative links, which work on both hosts. Lighthouse then showed SEO at 82 because canonical links
must be absolute, so I generate them from the public address at build time. After these fixes the live site scores
100 for accessibility, best practices and SEO, and 96–100 for performance.

Remaining limitations: the InfinityFree release still needs my sign-in, so the PHP form has only been checked
statically and not on a real server. The manual test with another person has not been done yet. Firefox and Safari
were not tested. The next improvement I would make is to run the contact handler on the real host and to add
automated runtime tests for it (valid message, honeypot, foreign origin, rate limit). This would close the biggest
gap the review found.
