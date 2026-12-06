# T2 — Content inventory, privacy and ethics

## 1. Content inventory (all three languages)

All text was written by me from my own CV (`Nurdaulet Kalmurzayev CV.pdf`, Aug 2026, and `RESUMENurdaulet.pdf`,
Nov 2026), my course syllabi and my GitHub repositories. Kazakh and Russian are my native languages; I reviewed
every KK and RU string myself.

| Item | Pages | EN | RU | KK | Source | Owner |
|---|---|---|---|---|---|---|
| Name, intro, current focus | Home | ✓ | ✓ | ✓ | CV (objective, skills) | me |
| KBTU, Information Systems, 2024–2028, 3rd year | Education | ✓ | ✓ | ✓ | CV (education) | me |
| Previous school: "Secondary school, Almaty, 2017–2024" | Education | ✓ | ✓ | ✓ | CV ("finished school in Almaty") | me |
| 6 subjects with descriptions | Education | ✓ | ✓ | ✓ | syllabi in my Downloads folder; descriptions written by me | me |
| 3 projects + links | Projects | ✓ | ✓ | ✓ | my public GitHub repositories | me |
| Skills list | Projects | ✓ | ✓ | ✓ | CV (skills) | me |
| Experience: Work and Travel USA 2025; summer sales job 2026 | Activities | ✓ | ✓ | ✓ | CV (work experience) | me |
| Achievements (3) | Activities | ✓ | ✓ | ✓ | CV; GitHub | me |
| Hobbies: football, swimming, music, travelling | Activities | ✓ | ✓ | ✓ | CV (interests) | me |
| Future plans | Plans | ✓ | ✓ | ✓ | CV cover letter (software developer + DevOps) | me |
| Contact form, GitHub link, privacy statement | Contact | ✓ | ✓ | ✓ | written by me | me |
| Navigation, buttons, validation messages, titles, descriptions, 404 | all | ✓ | ✓ | ✓ | written by me | me |
| Icons | all | inline SVG drawn in code (no icon library) | | | own | me |
| Favicon | all | SVG monogram "NK" drawn in code | | | own | me |
| Photographs, certificates, third-party images | – | **none used** | | | – | – |
| Fonts | all | system font stack (no web font download) | | | OS fonts | – |

No information or photographs about other people are published. The CV names a co-worker preference and a
company brand (car dealership). The person's name is not used, and the dealership is described generically
as "car dealership, Almaty".

## 2. Classification of personal details

| Detail | Class | Where |
|---|---|---|
| Full name | Public | all pages |
| University, major, years of study, city (Almaty) | Public | Home, Education |
| Previous school period and city | Public | Education |
| Previous school name / number | Omitted | – |
| Subjects (names + descriptions) | Public | Education |
| Grades / GPA / transcripts | Omitted | – |
| Work experience (employer type, city, months) | Public | Activities |
| Hobbies, languages spoken | Public | Activities, Home |
| GitHub username | Public | Projects, Contact, footer |
| Email address | Private (used only to reply to form messages, not shown) | – |
| Phone number | Omitted | – |
| Home address | Omitted | – |
| Date of birth, gender | Omitted | – |
| Photos of me / others | Omitted (no photos in this release) | – |
| Visitor form data (name, email, message) | Private, stored in a protected file on the host, deleted after reply | server only |

## 3. Privacy and ethical risk assessment

| Risk | Likelihood / impact | Mitigation |
|---|---|---|
| Oversharing (address, phone, DOB from the CV) | Medium / high | The content JSON was written from scratch, not pasted from the CV; an automated test (`tests/privacy.test.mjs`) fails the build if a phone pattern, my address, birth date or the email appear in any page. |
| Copyright | Low / medium | No third-party images, fonts or icons. The code is MIT licensed and the content is © me. Reused code and tools are listed in README "Licenses". |
| False claims | Medium / high | Every achievement is checkable: Work and Travel and the summer job are in my CV, and the projects link to public repositories. AI-generated text was compared with my CV, and claims that I did not make (e.g. "expert", "certified") were removed. |
| Bias in generated text | Medium / medium | AI drafts tended to be promotional ("passionate", "expert"). I rewrote the text in a neutral first person and checked that the KK/RU/EN versions say the same thing. |
| Account security | Medium / high | InfinityFree, GitHub and email accounts use unique passwords that I entered myself (never given to the AI tool). The repository contains no credentials (secret scan). Form messages are stored outside public access. |
| Form abuse / spam | Medium / low | Server-side validation, honeypot field, 60-second rate limit per IP hash, size limits. |
| Visitor privacy | Low / medium | No analytics, trackers, third-party requests or cookies of my own. The host adds one technical anti-bot cookie (`__test`), which the privacy statement names. IP addresses are hashed for rate limiting and not stored with messages. Messages are deleted after reply. |

## 4. Contact method

Visitors use the contact form (stored privately on the host, which I read through the InfinityFree file manager) or
my GitHub profile. My phone number, email address and home address are not published.
