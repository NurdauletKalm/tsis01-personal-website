# T7 — AI workflow and agentic code review

**Tool:** Claude Code (Anthropic), Claude desktop app. **Model:** Claude Opus 5.5 (`claude-opus-5-5`), used as the
main assistant and for six separate agent exchanges (general-purpose agents for writing code, read-only "Explore"
agents for planning and review). **Dates:** 5–6 December 2026. **Platform:** no paid vibe-coding platform; the
repository is on GitHub.

## 1. The six exchanges (exact prompts and complete responses in `ai-evidence/`)

| # | Purpose | Context given (context engineering) | Output used | My evaluation |
|---|---|---|---|---|
| E1 | Planning | CV facts, constraints, required content, privacy rules, output format | Requirements draft (FR/NFR/US/AC, backlog) | Good structure. It wrongly excluded the contact form, which the brief needs for form and validation testing. I added FR-11, US-09 and AC-14–16, merged the portfolio into Education, and added FR-12, NFR-08 and the risks. |
| E2 | Implementation (first version) | AGENTS.md, requirements, design, content files, exact file list, constraints | 15 files; 21 pages built on the first run (commit `v0.1-first-ai-output`) | Usable. It listed its own limits honestly (no PHP run, no-JS result missing, 404 issues), and I confirmed them in CP3. |
| E3 | Testing | requirements IDs, the private values to scan for, the file layout, the "keep failing tests" rule | 42 node:test tests mapped to IDs | All passed, so I ran a mutation check: all 6 deliberate defects were caught. It put my real private values into the test file, which I later had to remove (DEF-08). |
| E4 | Debugging | 3 observed symptoms, files, constraints (CSP, static pages), required key values | Root causes with file:line, fixes, 5 regression tests (fail before, pass after) | I verified DEF-01 myself in Chrome with JS off. Accepted. |
| E5 | Refactoring | allowed/forbidden files, hard rule: output must be byte-identical | Helpers in templates, single page list, build split | I confirmed byte-identity with my own snapshot (29 files). Accepted. |
| E6 | Agentic review | requirements, privacy rules, all code, four perspectives | 12 findings (R1–R12) | See §2: every important finding checked. |

## 2. Agentic review decisions (E6)

| Finding | Decision | Reason and evidence |
|---|---|---|
| R1 unbounded storage / rate files never deleted | **Accepted** | Confirmed by reading `contact.php`: no size check and no `unlink`. Added a 1 MB cap and 60 s pruning. |
| R2 non-atomic rate limit | **Accepted** | Read and write were separate calls. Now read-check-write happens under `flock(LOCK_EX)`. |
| R5 PHP error display | **Accepted** | No `display_errors` setting and no exception handler. Added both, plus a string-only `field()` helper. |
| R6 privacy statement incomplete | **Accepted** | DevTools showed `localStorage.lang` after switching language. Added a sentence in KK/RU/EN. |
| R7 focus order ≠ visual order | **Accepted** | Browser test TC-13b showed Tab going brand → KK/RU/EN → Home. After the fix: brand → Home…Contact → KK/RU/EN. |
| R8 redirected result not focused | **Accepted** | The status is now focused and scrolled into view. |
| R9 client/server length rules differ | **Accepted** | `'😀'.length` is 2 in JS vs 1 in PHP. Both now count code points and trim Unicode spaces. |
| R4 add HSTS, drop the `X-Forwarded-Proto` condition | **Corrected** | I added HSTS and Permissions-Policy, but **kept** the `X-Forwarded-Proto` condition. Free hosts often terminate TLS at a proxy, and removing it can cause an endless redirect. Confirmed on InfinityFree: `http://` gives one 301 to `https://` and no redirect loop. |
| R10 PHP never executed in tests | **Corrected** | Valid gap, but PHP is not installed on my PC and adding it is outside scope. Instead of adding a local PHP setup, I ran the runtime checks on the real InfinityFree host (valid message, honeypot, foreign origin, invalid fields, 405, rate limit, 403 on the stored file); `curl` is blocked there, so they run in Chrome. |
| R11 duplicated constants and CSP in dev server and tests | **Rejected** | The dev server is not deployed (its CSP never reaches visitors), and changing the test helpers just before the deadline adds risk for no user-visible gain. Recorded as a maintainability follow-up. |
| R3 proxy makes all visitors share one IP | Unverified | Needs two visitors on different networks within 60 s; not done (one network only). |
| R12 InfinityFree anti-bot cookie / JS challenge | **Accepted** (after checking on the host) | Confirmed: the host serves `aes.js` and sets a `__test` cookie; without JS a first visit sees a "requires Javascript" page. The privacy statement now names the cookie (KK/RU/EN), and the limitation is in `08-launch.md`. |

Summary: **8 accepted, 2 corrected, 1 rejected, 1 unverified**. The required minimum was 3 accepted, 1 corrected
and 1 rejected.

## 3. Other AI suggestions I corrected or rejected during the work

- E3 placed my real phone number, address, birth date and email in `tests/privacy.test.mjs` and in the prompt
  record. The push to GitHub was blocked, and I moved the values to a git-ignored file and rewrote the three
  unpushed commits (DEF-08). Lesson: privacy tests must not contain the private data they protect.
- E2's `.gitignore` change and its `redirect.js` (an extra file) were kept, because they were justified in its answer.
- AI-written text in E1 was promotional ("passionate"). I write content myself in a neutral first person.
