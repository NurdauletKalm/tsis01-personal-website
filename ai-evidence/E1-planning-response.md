# Requirements Baseline: Personal Website of Nurdaulet Kalmurzayev (TSIS #01)

## 1. Overview

**Target audience**
- KBTU instructors and teaching assistants grading TSIS #01
- Recruiters and internship coordinators looking for junior developer or DevOps candidates
- Classmates, team members and international contacts (for example from Work and Travel)

**User goals**
- Quickly understand who Nurdaulet is: his studies, skills and goals
- Read the content in Kazakh, Russian or English
- Open public GitHub projects and professional contact links safely
- Use the site comfortably on a phone or a desktop

**Scope**
- A static, multilingual (KK/RU/EN) site with these sections: Home/Intro, Education, Learning Portfolio, Hobbies & Achievements, Projects, Future Plans, Contact & Privacy
- Hosted on a free InfinityFree subdomain over HTTPS

**Constraints**
- Free hosting only (InfinityFree, PHP available); no paid services or purchases
- Content must be truthful and limited to the facts provided
- Must work on modern desktop and mobile browsers

**Risks**
- InfinityFree downtime or security-check interstitials that block access → keep the site static and lightweight, and keep a GitHub copy of the source
- Translation errors in KK/RU → review each translation manually
- Personal data exposed by accident → run a privacy checklist before every deploy
- Broken external links → check links before each release

**Exclusions**
- Login, user accounts or a private area
- Phone number, home address, date of birth, grades, scanned documents, and the name of the previous school
- Databases, contact forms that store data, analytics trackers, and paid domains

## 2. Requirements

### Functional Requirements

| ID | Requirement | Test |
|---|---|---|
| FR-01 | The Home page shows the student's name, a short intro (KBTU, Information Systems, 3rd year) and the main navigation. | Open `/`: the name, intro and navigation are visible. |
| FR-02 | A language selector (KK/RU/EN) appears on every page and switches to the same page in the chosen language. | On each page, choose each language: the matching translated page loads. |
| FR-03 | The Education page lists KBTU, BSc Information Systems 2024–2028, and "secondary school in Almaty, 2017–2024" with no school name. | Inspect the page: all three items are present and no school name appears. |
| FR-04 | The Learning Portfolio page lists the completed subjects (Programming Principles 1, Calculus II, Discrete Structures, Theoretical Mechanics, Software Engineering) and the Software Engineering practice works. | Every listed subject and practice is visible. |
| FR-05 | The Projects page lists the 3 public GitHub repositories, each with a short description and a link. | Each link opens the correct `github.com/NurdauletKalm/...` repository. |
| FR-06 | Every external link opens in a new tab with `rel="noopener noreferrer"`. | Inspect the HTML of every external `<a>`. |
| FR-07 | The Hobbies & Achievements page shows interests, languages spoken, and Work and Travel USA 2025 (server at Landry's Seafood, Galveston, TX, May–Sep 2025). | The content is present in all 3 languages. |
| FR-08 | The Future Plans page describes the goal of becoming a software developer and DevOps engineer. | The page exists and its text matches the facts. |
| FR-09 | The Contact page shows professional links (GitHub, and email if provided) and a short privacy statement. | The links work and the privacy statement is visible. |
| FR-10 | Every page has a unique, descriptive `<title>` in the active language. | Check the `<title>` of all pages in all 3 languages: none are duplicated. |

### Non-Functional Requirements

| ID | Category | Requirement (testable) |
|---|---|---|
| NFR-01 | Responsiveness | The layout works with no horizontal scrolling from 320px to 1920px wide. Checked in DevTools at 320, 768 and 1440px. |
| NFR-02 | Usability | Any section can be reached from any page in 2 clicks or fewer. Navigation looks the same on every page. |
| NFR-03 | Accessibility | The Lighthouse Accessibility score is 90 or higher on every page. All images have meaningful `alt` text. The `lang` attribute matches the page language. The site can be fully used with the keyboard and has visible focus styles. |
| NFR-04 | Privacy | A manual audit and a text search find no phone number, address, date of birth, grades or documents. The privacy statement says what is published and what is not. |
| NFR-05 | Security | The site is served only over HTTPS (HTTP redirects to HTTPS). There are no inline secrets, no forms that store data, and no mixed content. Checked in the browser security panel. |
| NFR-06 | Performance | The Lighthouse Performance score is 85 or higher on mobile. Each page weighs under 1 MB in total. No third-party JavaScript frameworks are required. |
| NFR-07 | Maintainability | The code is semantic HTML5 with one shared CSS file and consistent file naming per language (for example `/en/`, `/ru/`, `/kk/`). The source is version-controlled in Git with a README. |

## 3. User Stories

**US-01 Language choice.** As an international visitor, I want to switch the site language so that I can read the content in my preferred language.
- **AC-01:** Given I am on any page, when I select "EN", then the same page loads in English.
- **AC-02:** Given I switched the language, when I follow a navigation link, then the new page stays in the chosen language.

**US-02 Quick introduction.** As a recruiter, I want to see a short summary on the Home page so that I can quickly judge if the candidate is relevant.
- **AC-03:** Given I open the Home page, when it loads, then I see the name, university, major, year and career goal without scrolling on a desktop.

**US-03 Education check.** As an instructor, I want to see the education details so that I can verify the required content.
- **AC-04:** Given I open Education, when I read the page, then KBTU, BSc Information Systems 2024–2028 and the previous school (Almaty, 2017–2024) are listed.
- **AC-05:** Given I open Education, when I search the page, then no grades or documents are shown.

**US-04 Project review.** As a developer or recruiter, I want to open the student's public projects so that I can review his code.
- **AC-06:** Given I am on Projects, when I click a project link, then the correct GitHub repository opens in a new tab.
- **AC-07:** Given I inspect any project link, when I check its attributes, then it uses HTTPS and `rel="noopener noreferrer"`.

**US-05 Mobile browsing.** As a mobile user, I want a readable layout so that I can browse comfortably on my phone.
- **AC-08:** Given a 375px-wide screen, when I open any page, then the text is readable without zooming and there is no horizontal scrolling.
- **AC-09:** Given a mobile screen, when I open the navigation menu, then all sections and the language selector can be reached.

**US-06 Accessible navigation.** As a keyboard or screen-reader user, I want accessible navigation so that I can use the site without a mouse.
- **AC-10:** Given I press Tab from the top of the page, when focus moves, then every link is reachable in a logical order with a visible focus indicator.
- **AC-11:** Given a screen reader, when it reads an image, then meaningful alt text is announced.

**US-07 Privacy awareness.** As a visitor, I want to read a privacy statement so that I know what personal data the site publishes.
- **AC-12:** Given I open Contact, when I scroll to the privacy section, then a short statement explains that no tracking, forms or sensitive personal data are used.

**US-08 Future plans.** As a recruiter, I want to read the student's future plans so that I understand his career direction.
- **AC-13:** Given I open Future Plans, when I read the page, then software development and DevOps goals are described.

## 4. Prioritized Backlog (MoSCoW)

### Iteration 1: Core site (MVP)

| Priority | Items |
|---|---|
| **Must** | FR-01, FR-02, FR-03, FR-05, FR-06, FR-09, FR-10; NFR-01, NFR-04, NFR-05; US-01, US-02, US-03, US-04, US-05, US-07 (AC-01–AC-09, AC-12) |
| **Should** | NFR-07 (folder structure, Git, README) |

Goal: all required pages exist in EN, the language switch works, the site is deployed to InfinityFree over HTTPS, and the privacy audit passes.

### Iteration 2: Content completion and quality

| Priority | Items |
|---|---|
| **Must** | FR-04, FR-07, FR-08; full KK/RU translations; NFR-03; US-06, US-08 (AC-10, AC-11, AC-13) |
| **Should** | NFR-02, NFR-06 (Lighthouse tuning, image optimization) |
| **Could** | A dark/light theme toggle; a "back to top" button on long pages |
| **Won't (this release)** | Login or a private area; a contact form that stores data; analytics; a paid domain |

Goal: complete trilingual content, accessibility of 90 or higher, performance of 85 or higher, and a final link and privacy check before submission.
