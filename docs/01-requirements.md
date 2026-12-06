# T1 — Requirements baseline and Agile plan

Baseline v1.1 (1–5 December 2026). The first draft came from AI exchange E1 (`ai-evidence/E1-planning-*`) and
was edited by me. My changes are listed in §6.

## 1. Audience, goals, scope, constraints, risks, exclusions

| Item | Content |
|---|---|
| Target audience | KBTU instructors and TAs; recruiters and internship coordinators (junior developer / DevOps); classmates and international contacts |
| User goals | understand who I am in under a minute; read in Kazakh, Russian or English; open my public projects safely; contact me without seeing my private data; use the site on a phone |
| Scope | Static trilingual site (KK/RU/EN) with 6 pages per language: Home, Education (with subjects), Projects (with skills), Activities (experience, achievements, hobbies), Plans, Contact (form, links, privacy) + 404; small PHP contact handler; InfinityFree free subdomain over HTTPS |
| Constraints | Free hosting only (InfinityFree, PHP 8, no SSH/Node on host); no purchases; truthful content only; deadline 6 Dec 2026; individual work |
| Risks | R1 host interstitial / downtime → keep site static and source on GitHub; R2 KK/RU translation errors → I review every string; R3 accidental personal data → privacy checklist + automated scan; R4 contact form spam/abuse → validation, honeypot, rate limit; R5 broken links → automated link check; R6 AI-generated false claims → every claim traced to my CV |
| Exclusions | Login/private area; phone, home address, date of birth, grades, documents, school name; analytics, cookies, trackers; paid domain; personal photos |

## 2. Functional requirements

| ID | Requirement | Verified by |
|---|---|---|
| FR-01 | Home shows my name, a short intro (KBTU, Information Systems, 3rd year), current focus and a link to projects. | TC-01 |
| FR-02 | Every page has a KK/RU/EN language switch that opens **the same page** in the chosen language. | TC-02, TC-03 |
| FR-03 | Education shows KBTU, BSc Information Systems 2024–2028 and "secondary school, Almaty, 2017–2024" (no school name). | TC-04 |
| FR-04 | Education lists at least 6 completed/current subjects, each with an accurate one-sentence description and no grades. | TC-04 |
| FR-05 | Projects lists my 3 public GitHub repositories with description, tags and link, plus a skills list. | TC-05 |
| FR-06 | External links open in a new tab with `rel="noopener noreferrer"` and an accessible "opens in a new tab" note. | TC-06 |
| FR-07 | Activities shows work experience (Work and Travel USA 2025, summer job 2026), achievements and hobbies. | TC-04 |
| FR-08 | Plans describes the goal of becoming a software developer and DevOps engineer. | TC-04 |
| FR-09 | Contact shows the GitHub profile link, a contact form and a privacy statement; no phone/email is published. | TC-07, TC-08 |
| FR-10 | Every page has a unique `<title>` and meta description in its language. | TC-09 |
| FR-11 | The contact form validates name (2–60), email (valid format) and message (10–2000) on the client **and** server, and shows a localized success or error message. | TC-08, TC-10 |
| FR-12 | Unknown URLs show a localized 404 page with a link back home. | TC-11 |

## 3. Non-functional requirements

| ID | Category | Requirement (testable) | Verified by |
|---|---|---|---|
| NFR-01 | Responsiveness | No horizontal scroll from 320 px to 1920 px; mobile menu below 760 px. | TC-12 |
| NFR-02 | Usability | Any page reachable in one click from any page; identical navigation on all pages. | TC-01, TC-02 |
| NFR-03 | Accessibility | `lang` matches the page; skip link; landmarks; visible focus; labels on all inputs; alt text on all images; colour contrast ≥ 4.5:1; Lighthouse Accessibility ≥ 90. | TC-13 |
| NFR-04 | Privacy | Automated scan finds no phone number, address, birth date or grades in the built site; privacy statement on Contact; no trackers and no cookies set by the site (the host's anti-bot cookie is disclosed). | TC-14 |
| NFR-05 | Security | HTTPS only (HTTP → HTTPS redirect); server-side validation; CSRF-safe same-origin check; honeypot and 60 s rate limit; messages stored outside public access (`.htaccess` deny); no secrets in the repository; security headers. | TC-10, TC-15, TC-16 |
| NFR-06 | Performance | No framework or CDN; each page < 200 KB total transfer; Lighthouse Performance ≥ 85 on mobile. | TC-13 |
| NFR-07 | Maintainability | Content in `src/content/{kk,ru,en}.json`, templates separate; one CSS file; a build script generates all pages; README and AGENTS.md; automated tests. | TC-17 |
| NFR-08 | Dependability | Graceful failure: form shows an error if offline or the server fails; site works without JavaScript (form posts normally); source backed up on GitHub with a release tag. | TC-10, TC-18 |

## 4. User stories and acceptance criteria

| Story | Acceptance criteria (Given / When / Then) |
|---|---|
| **US-01** As an international visitor I want to switch language so that I can read in my language. | **AC-01** Given I am on any page, when I choose another language, then the same page opens in that language. **AC-02** Given I switched language, when I follow a navigation link, then I stay in that language. |
| **US-02** As a recruiter I want a short summary on Home so that I can judge relevance quickly. | **AC-03** Given I open Home on a desktop, when it loads, then name, university, major, year and focus are visible without scrolling. |
| **US-03** As an instructor I want to check education details so that I can verify the required content. | **AC-04** Given I open Education, when I read it, then KBTU, the major, years, the previous school and ≥ 6 described subjects are shown. **AC-05** Given any page, when I search the text, then no grades, documents or private identifiers appear. |
| **US-04** As a developer I want to open the projects so that I can review the code. | **AC-06** Given I am on Projects, when I click a project, then the correct GitHub repository opens in a new tab. **AC-07** Given any external link, when I inspect it, then it uses HTTPS and `rel="noopener noreferrer"`. |
| **US-05** As a mobile user I want a readable layout so that I can browse on my phone. | **AC-08** Given a 375 px screen, when I open any page, then text is readable and there is no horizontal scroll. **AC-09** Given a mobile screen, when I open the menu, then all pages and the language switch are reachable. |
| **US-06** As a keyboard / screen-reader user I want accessible navigation so that I can use the site without a mouse. | **AC-10** Given I press Tab from the top, when focus moves, then a skip link appears first and every control is reachable with a visible focus ring. **AC-11** Given a screen reader, when it reaches images and form fields, then alt text and labels are announced. |
| **US-07** As a visitor I want a privacy statement so that I know what data is published and stored. | **AC-12** Given I open Contact, when I read the privacy section, then it says there are no cookies/trackers and how form messages are stored and deleted. |
| **US-08** As a recruiter I want to read future plans so that I understand the career direction. | **AC-13** Given I open Plans, when I read it, then software development and DevOps goals are described. |
| **US-09** As a visitor I want to send a message without seeing private contact data so that I can reach the owner safely. | **AC-14** Given valid name, email and message, when I submit, then I see a success message in my language. **AC-15** Given an invalid field, when I submit, then I see a specific error in my language and nothing is stored. **AC-16** Given I send twice within 60 s or fill the hidden honeypot, when I submit, then the server rejects it. |

## 5. Backlog and iterations (MoSCoW)

| ID | Item | Priority | Iteration |
|---|---|---|---|
| B-01 | Content JSON for EN/RU/KK from my CV (FR-01, FR-03–FR-08) | Must | 1 |
| B-02 | Build script + templates: 6 pages × 3 languages + 404 (FR-02, FR-10, FR-12, NFR-07) | Must | 1 |
| B-03 | Responsive CSS and mobile menu (NFR-01) | Must | 1 |
| B-04 | Contact page with privacy statement and GitHub link (FR-09) | Must | 1 |
| B-05 | Contact form + PHP handler with validation, honeypot, rate limit (FR-11, NFR-05) | Must | 2 |
| B-06 | Accessibility pass: skip link, focus, labels, contrast (NFR-03) | Must | 2 |
| B-07 | Automated tests: build, i18n completeness, links, privacy scan, a11y basics (NFR-07) | Must | 2 |
| B-08 | Deployment to InfinityFree over HTTPS + hosted checks (NFR-05) | Must | 2 |
| B-09 | Subtle animations with `prefers-reduced-motion` support | Should | 2 |
| B-10 | Dark theme following the system setting | Could | 2 |
| B-11 | Login / private area, analytics, custom domain | Won't | – |

**Iteration 1 (5 Dec, morning):** B-01–B-04 — the first AI-generated version (E2), built locally in three languages.
**Iteration 2 (5 Dec, afternoon–evening):** B-05–B-10 — form, tests, review fixes (E3–E6), deployment.

## 6. Checkpoint log: what changed after each review

There was no live teacher supervision meeting during this work, so the checkpoints below are my own
reviews at the same five stages. Teacher feedback will be added to this table if I receive it.

| Checkpoint | What I reviewed | What changed |
|---|---|---|
| CP1 Requirements | AI draft (E1) against the brief | Added the contact form (FR-11, US-09, AC-14–16): the brief requires forms and validation messages, but the AI had excluded forms. Merged "Learning portfolio" into Education to keep 6 pages. Added FR-12 (404), NFR-08 (dependability) and risks R4 and R6. |
| CP2 Design | sitemap, wireframes, UML (docs/03) | Chose build-time static pages per language instead of client-side JS translation (see D1) |
| CP3 Prototype | first AI output (E2) | see docs/06-testing.md: defects found in the first version and their fixes |
| CP4 Quality | tests, agentic review (E6) | see docs/07-ai-workflow.md |
| CP5 Launch | public URL, evidence | see docs/08-launch.md |
