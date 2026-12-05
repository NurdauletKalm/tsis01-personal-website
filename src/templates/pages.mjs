// Page renderers. Each returns only the content of <main>. All text comes from the content JSON.
import { esc, extLink } from './layout.mjs';

// Profile link derived from the repository URLs in the content files (all under this account).
export const GITHUB_PROFILE = 'https://github.com/NurdauletKalm';

const list = (items, fn) => items.map(fn).join('\n');

export function home(t, lang) {
  const h = t.home;
  return `    <section class="hero fade-in">
      <h1>${esc(h.greeting)}</h1>
      <p class="lead">${esc(h.intro)}</p>
      <p><a class="button" href="/${lang}/projects.html">${esc(h.cta)}</a></p>
    </section>
    <section class="card fade-in" aria-labelledby="focus-title">
      <h2 id="focus-title">${esc(h.focusTitle)}</h2>
      <ul class="check-list">
${list(h.focus, (f) => `        <li>${esc(f)}</li>`)}
      </ul>
    </section>
    <p class="note">${esc(h.langHint)}</p>`;
}

export function education(t) {
  const e = t.education;
  const inst = (x) => `      <article class="card fade-in">
        <h2>${esc(x.name)}</h2>
        ${x.degree ? `<p class="subtitle">${esc(x.degree)}</p>` : ''}
        <p class="meta">${esc(x.years)}</p>
        <p>${esc(x.detail)}</p>
      </article>`;
  return `    <h1>${esc(e.title)}</h1>
    <div class="stack">
${inst(e.kbtu)}
${inst(e.school)}
    </div>
    <section aria-labelledby="subjects-title">
      <h2 id="subjects-title">${esc(e.subjectsTitle)}</h2>
      <p class="note">${esc(e.subjectsNote)}</p>
      <ul class="card-grid">
${list(e.subjects, (s) => `        <li class="card fade-in">
          <h3>${esc(s.name)}</h3>
          <p>${esc(s.desc)}</p>
        </li>`)}
      </ul>
    </section>`;
}

export function projects(t) {
  const p = t.projects;
  return `    <h1>${esc(p.title)}</h1>
    <p class="lead">${esc(p.intro)}</p>
    <ul class="stack">
${list(p.items, (i) => `      <li class="card fade-in">
        <h2>${esc(i.name)}</h2>
        <p>${esc(i.desc)}</p>
        <p class="tags">${esc(i.tags)}</p>
        <p>${extLink(t, i.url, p.viewCode, 'button button-secondary')}</p>
      </li>`)}
    </ul>
    <section aria-labelledby="skills-title">
      <h2 id="skills-title">${esc(p.skillsTitle)}</h2>
      <ul class="chips">
${list(p.skills, (s) => `        <li>${esc(s)}</li>`)}
      </ul>
    </section>`;
}

export function activities(t) {
  const a = t.activities;
  return `    <h1>${esc(a.title)}</h1>
    <section aria-labelledby="exp-title">
      <h2 id="exp-title">${esc(a.experienceTitle)}</h2>
      <ul class="stack">
${list(a.experience, (x) => `        <li class="card fade-in">
          <h3>${esc(x.role)}</h3>
          <p class="subtitle">${esc(x.place)}</p>
          <p class="meta">${esc(x.years)}</p>
          <p>${esc(x.desc)}</p>
        </li>`)}
      </ul>
    </section>
    <section aria-labelledby="ach-title">
      <h2 id="ach-title">${esc(a.achievementsTitle)}</h2>
      <ul class="check-list card fade-in">
${list(a.achievements, (x) => `        <li>${esc(x)}</li>`)}
      </ul>
    </section>
    <section aria-labelledby="hob-title">
      <h2 id="hob-title">${esc(a.hobbiesTitle)}</h2>
      <ul class="card-grid">
${list(a.hobbies, (x) => `        <li class="card fade-in">
          <h3>${esc(x.name)}</h3>
          <p>${esc(x.desc)}</p>
        </li>`)}
      </ul>
    </section>`;
}

export function plans(t) {
  const p = t.plans;
  return `    <h1>${esc(p.title)}</h1>
    <p class="lead">${esc(p.intro)}</p>
    <ol class="stack timeline">
${list(p.items, (x) => `      <li class="card fade-in">
        <h2>${esc(x.name)}</h2>
        <p>${esc(x.desc)}</p>
      </li>`)}
    </ol>`;
}

export function contact(t, lang) {
  const c = t.contact;
  const f = c.form;
  const req = `<span class="req">(${esc(f.required)})</span>`;
  const msgAttrs = Object.entries(c.messages)
    .map(([k, v]) => `data-msg-${k.replace(/[A-Z]/g, (m) => '-' + m.toLowerCase())}="${esc(v)}"`)
    .join('\n        ');
  // No-JS result of a POST (NFR-08): contact.php redirects to #status-<code>; CSS shows the block via :target.
  const results = Object.entries(c.messages)
    .filter(([k]) => k !== 'offline')
    .map(([k, v]) => {
      const code = k === 'success' ? 'ok' : k;
      const state = code === 'ok' ? 'success' : 'error';
      return `      <p id="status-${code}" class="form-status form-result" data-state="${state}" role="status" tabindex="-1">${esc(v)}</p>`;
    })
    .join('\n');
  return `    <h1>${esc(c.title)}</h1>
    <p class="lead">${esc(c.intro)}</p>
    <p>${extLink(t, GITHUB_PROFILE, c.githubLabel, 'button button-secondary')}</p>
    <section class="card" aria-labelledby="form-title">
      <h2 id="form-title" class="visually-hidden">${esc(c.title)}</h2>
${results}
      <form id="form" class="contact-form" method="post" action="/contact.php"
        data-sending="${esc(f.sending)}"
        ${msgAttrs}>
        <input type="hidden" name="lang" value="${esc(lang)}">
        <div class="field">
          <label for="cf-name">${esc(f.name)} ${req}</label>
          <input id="cf-name" name="name" type="text" autocomplete="name" required minlength="2" maxlength="60" aria-describedby="cf-name-error">
          <p id="cf-name-error" class="field-error" hidden></p>
        </div>
        <div class="field">
          <label for="cf-email">${esc(f.email)} ${req}</label>
          <input id="cf-email" name="email" type="email" autocomplete="email" required maxlength="254" aria-describedby="cf-email-error">
          <p id="cf-email-error" class="field-error" hidden></p>
        </div>
        <div class="field">
          <label for="cf-message">${esc(f.message)} ${req}</label>
          <textarea id="cf-message" name="message" rows="6" required minlength="10" maxlength="2000" aria-describedby="cf-message-error"></textarea>
          <p id="cf-message-error" class="field-error" hidden></p>
        </div>
        <div class="hp" aria-hidden="true">
          <label for="cf-website">website</label>
          <input id="cf-website" name="website" type="text" tabindex="-1" autocomplete="off">
        </div>
        <p class="note">${esc(f.consent)}</p>
        <button class="button" type="submit">${esc(f.submit)}</button>
        <p class="form-status" role="status" aria-live="polite"></p>
      </form>
    </section>
    <section id="privacy" class="card" aria-labelledby="privacy-title">
      <h2 id="privacy-title">${esc(c.privacyTitle)}</h2>
      <ul>
${list(c.privacy, (x) => `        <li>${esc(x)}</li>`)}
      </ul>
    </section>`;
}

export function notFound(t, lang) {
  return `    <h1>${esc(t.ui.notFoundHeading)}</h1>
    <p class="lead">${esc(t.ui.notFoundText)}</p>
    <p><a class="button" href="/${lang}/index.html">${esc(t.ui.backHome)}</a></p>`;
}

export const renderers = {
  index: home,
  education,
  projects,
  activities,
  plans,
  contact,
  404: notFound,
};
