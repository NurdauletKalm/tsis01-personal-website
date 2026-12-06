// Page renderers. Each returns only the content of <main>. All text comes from the content JSON.
import { esc, extLink, pageHref, GITHUB_PROFILE } from './layout.mjs';

const BUTTON = 'button';
const BUTTON_SECONDARY = 'button button-secondary';
const CARD = 'card fade-in';

/* ---------- Markup helpers (output is indented two spaces per depth level) ---------- */

const lines = (...parts) => parts.join('\n');
const at = (depth, html) => '  '.repeat(depth) + html;
const classAttr = (cls) => (cls ? ` class="${cls}"` : '');
const heading = (level, text, attrs = '') => `<h${level}${attrs}>${esc(text)}</h${level}>`;
const para = (text, cls) => `<p${classAttr(cls)}>${esc(text)}</p>`;
const buttonTo = (lang, page, text) => `<a class="${BUTTON}" href="${pageHref(lang, page)}">${esc(text)}</a>`;

/** Opening tag, pre-rendered inner lines, closing tag. */
const block = (tag, cls, inner, depth) => lines(at(depth, `<${tag}${classAttr(cls)}>`), inner, at(depth, `</${tag}>`));

/** One rendered line per item. */
const items = (list, fn) => list.map(fn).join('\n');

/** Plain text list items. */
const textItems = (list, depth) => items(list, (x) => at(depth, `<li>${esc(x)}</li>`));

/** A card; each entry of `content` becomes one line one level deeper (an empty string keeps an empty line). */
const card = (tag, depth, content) => block(tag, CARD, items(content, (l) => at(depth + 1, l)), depth);

/** Card renderer for `{ name, desc }` items. */
const nameDescCard = (level, depth) => (x) => card('li', depth, [heading(level, x.name), para(x.desc)]);

/** Top-level <section> labelled by its <h2 id="<id>-title">. */
function section({ id, title, body, attrs = '', headingAttrs = '' }) {
  return lines(
    at(2, `<section${attrs} aria-labelledby="${id}-title">`),
    at(3, heading(2, title, ` id="${id}-title"${headingAttrs}`)),
    body,
    at(2, '</section>'),
  );
}

/* ---------- Pages ---------- */

export function home(t, lang) {
  const h = t.home;
  return lines(
    block('section', 'hero fade-in', lines(
      at(3, heading(1, h.greeting)),
      at(3, para(h.intro, 'lead')),
      at(3, `<p>${buttonTo(lang, 'projects', h.cta)}</p>`),
    ), 2),
    section({
      id: 'focus',
      title: h.focusTitle,
      attrs: ` class="${CARD}"`,
      body: block('ul', 'check-list', textItems(h.focus, 4), 3),
    }),
    at(2, para(h.langHint, 'note')),
  );
}

export function education(t) {
  const e = t.education;
  const institution = (x) => card('article', 3, [
    heading(2, x.name),
    x.degree ? para(x.degree, 'subtitle') : '',
    para(x.years, 'meta'),
    para(x.detail),
  ]);
  return lines(
    at(2, heading(1, e.title)),
    block('div', 'stack', lines(institution(e.kbtu), institution(e.school)), 2),
    section({
      id: 'subjects',
      title: e.subjectsTitle,
      body: lines(
        at(3, para(e.subjectsNote, 'note')),
        block('ul', 'card-grid', items(e.subjects, nameDescCard(3, 4)), 3),
      ),
    }),
  );
}

export function projects(t) {
  const p = t.projects;
  const project = (i) => card('li', 3, [
    heading(2, i.name),
    para(i.desc),
    para(i.tags, 'tags'),
    `<p>${extLink(t, i.url, p.viewCode, BUTTON_SECONDARY)}</p>`,
  ]);
  return lines(
    at(2, heading(1, p.title)),
    at(2, para(p.intro, 'lead')),
    block('ul', 'stack', items(p.items, project), 2),
    section({ id: 'skills', title: p.skillsTitle, body: block('ul', 'chips', textItems(p.skills, 4), 3) }),
  );
}

export function activities(t) {
  const a = t.activities;
  const experience = (x) => card('li', 4, [
    heading(3, x.role),
    para(x.place, 'subtitle'),
    para(x.years, 'meta'),
    para(x.desc),
  ]);
  return lines(
    at(2, heading(1, a.title)),
    section({ id: 'exp', title: a.experienceTitle, body: block('ul', 'stack', items(a.experience, experience), 3) }),
    section({
      id: 'ach',
      title: a.achievementsTitle,
      body: block('ul', `check-list ${CARD}`, textItems(a.achievements, 4), 3),
    }),
    section({ id: 'hob', title: a.hobbiesTitle, body: block('ul', 'card-grid', items(a.hobbies, nameDescCard(3, 4)), 3) }),
  );
}

export function plans(t) {
  const p = t.plans;
  return lines(
    at(2, heading(1, p.title)),
    at(2, para(p.intro, 'lead')),
    block('ol', 'stack timeline', items(p.items, nameDescCard(2, 3)), 2),
  );
}

/* ---------- Contact page ---------- */

const kebab = (key) => key.replace(/[A-Z]/g, (m) => '-' + m.toLowerCase());

/** One labelled form control with its error placeholder. */
function field({ name, label, required, tag = 'input', attrs }) {
  const id = `cf-${name}`;
  const close = tag === 'textarea' ? '</textarea>' : '';
  return block('div', 'field', lines(
    at(5, `<label for="${id}">${esc(label)} ${required}</label>`),
    at(5, `<${tag} id="${id}" name="${name}" ${attrs} aria-describedby="${id}-error">${close}`),
    at(5, `<p id="${id}-error" class="field-error" hidden></p>`),
  ), 4);
}

/**
 * No-JS result of a POST (NFR-08): contact.php redirects to #status-<code>; CSS shows the block via :target.
 * `offline` is JS-only, so it has no block.
 */
function statusBlocks(messages) {
  return Object.entries(messages)
    .filter(([k]) => k !== 'offline')
    .map(([k, v]) => {
      const code = k === 'success' ? 'ok' : k;
      const state = code === 'ok' ? 'success' : 'error';
      return at(3, `<p id="status-${code}" class="form-status form-result" data-state="${state}" role="status" tabindex="-1">${esc(v)}</p>`);
    })
    .join('\n');
}

function contactForm(c, lang) {
  const f = c.form;
  const required = `<span class="req">(${esc(f.required)})</span>`;
  const msgAttrs = Object.entries(c.messages)
    .map(([k, v]) => `data-msg-${kebab(k)}="${esc(v)}"`)
    .join('\n' + at(4, ''));
  return lines(
    at(3, '<form id="form" class="contact-form" method="post" action="../contact.php"'),
    at(4, `data-sending="${esc(f.sending)}"`),
    at(4, `${msgAttrs}>`),
    at(4, `<input type="hidden" name="lang" value="${esc(lang)}">`),
    field({ name: 'name', label: f.name, required, attrs: 'type="text" autocomplete="name" required minlength="2" maxlength="60"' }),
    field({ name: 'email', label: f.email, required, attrs: 'type="email" autocomplete="email" required maxlength="254"' }),
    field({ name: 'message', label: f.message, required, tag: 'textarea', attrs: 'rows="6" required minlength="10" maxlength="2000"' }),
    at(4, '<div class="hp" aria-hidden="true">'), // honeypot: hidden from people, filled by bots
    at(5, '<label for="cf-website">website</label>'),
    at(5, '<input id="cf-website" name="website" type="text" tabindex="-1" autocomplete="off">'),
    at(4, '</div>'),
    at(4, para(f.consent, 'note')),
    at(4, `<button class="${BUTTON}" type="submit">${esc(f.submit)}</button>`),
    at(4, '<p class="form-status" role="status" aria-live="polite"></p>'),
    at(3, '</form>'),
  );
}

export function contact(t, lang) {
  const c = t.contact;
  return lines(
    at(2, heading(1, c.title)),
    at(2, para(c.intro, 'lead')),
    at(2, `<p>${extLink(t, GITHUB_PROFILE, c.githubLabel, BUTTON_SECONDARY)}</p>`),
    section({
      id: 'form',
      title: c.title,
      attrs: ' class="card"',
      headingAttrs: ' class="visually-hidden"',
      body: lines(statusBlocks(c.messages), contactForm(c, lang)),
    }),
    section({
      id: 'privacy',
      title: c.privacyTitle,
      attrs: ' id="privacy" class="card"',
      body: block('ul', '', textItems(c.privacy, 4), 3),
    }),
  );
}

export function notFound(t, lang) {
  return lines(
    at(2, heading(1, t.ui.notFoundHeading)),
    at(2, para(t.ui.notFoundText, 'lead')),
    at(2, `<p>${buttonTo(lang, 'index', t.ui.backHome)}</p>`),
  );
}

/** Page slug (see PAGES in layout.mjs) -> renderer. */
export const renderers = {
  index: home,
  education,
  projects,
  activities,
  plans,
  contact,
  404: notFound,
};
