// Page layout shared by every generated page (FR-02, FR-10, NFR-03).

export const LANGS = ['kk', 'ru', 'en'];

// Page slug -> key used in the content JSON (nav.*, meta.pages.*).
export const PAGES = {
  index: 'home',
  education: 'education',
  projects: 'projects',
  activities: 'activities',
  plans: 'plans',
  contact: 'contact',
  404: 'notFound',
};

export const NAV_PAGES = ['index', 'education', 'projects', 'activities', 'plans', 'contact'];

export const SOURCE_URL = 'https://github.com/NurdauletKalm/tsis01-personal-website';

const ESC = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };

/** Escape a value for use in HTML text or a double-quoted attribute. */
export function esc(value) {
  return String(value ?? '').replace(/[&<>"']/g, (c) => ESC[c]);
}

/** External link that opens in a new tab with an accessible note (FR-06). */
export function extLink(t, href, text, cls = '') {
  const c = cls ? ` class="${esc(cls)}"` : '';
  return `<a${c} href="${esc(href)}" target="_blank" rel="noopener noreferrer">${esc(text)}<span class="visually-hidden"> (${esc(t.ui.externalNote)})</span></a>`;
}

/**
 * @param {{ t: object, lang: string, page: string, body: string, langNames?: Record<string,string> }} args
 */
export function layout({ t, lang, page, body, langNames = {} }) {
  const key = PAGES[page];
  const meta = t.meta.pages[key];
  const file = `${page}.html`;

  const alternates = LANGS.map(
    (l) => `<link rel="alternate" hreflang="${l}" href="/${l}/${file}">`,
  ).join('\n    ');

  const nav = NAV_PAGES.map((p) => {
    const current = p === page ? ' aria-current="page"' : '';
    return `<li><a href="/${lang}/${p}.html"${current}>${esc(t.nav[PAGES[p]])}</a></li>`;
  }).join('\n          ');

  const switcher = LANGS.map((l) => {
    const label = esc(l.toUpperCase());
    const title = esc(langNames[l] || l);
    if (l === lang) {
      return `<li><a href="/${l}/${file}" hreflang="${l}" lang="${l}" aria-current="true" title="${title}"><span aria-hidden="true">${label}</span><span class="visually-hidden">${title}</span></a></li>`;
    }
    return `<li><a href="/${l}/${file}" hreflang="${l}" lang="${l}" data-lang-link="${l}" title="${title}"><span aria-hidden="true">${label}</span><span class="visually-hidden">${title}</span></a></li>`;
  }).join('\n          ');

  return `<!DOCTYPE html>
<html lang="${esc(lang)}">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>${esc(meta.title)}</title>
    <meta name="description" content="${esc(meta.description)}">
    <link rel="canonical" href="/${lang}/${file}">
    ${alternates}
    <link rel="alternate" hreflang="x-default" href="/en/${file}">
    <link rel="icon" href="/assets/favicon.svg" type="image/svg+xml">
    <link rel="stylesheet" href="/assets/css/site.css">
</head>
<body>
  <a class="skip-link" href="#main">${esc(t.ui.skip)}</a>
  <header class="site-header">
    <div class="header-inner">
      <a class="brand" href="/${lang}/index.html">
        <span class="monogram" aria-hidden="true">NK</span>
        <span class="brand-name">${esc(t.meta.siteName)}</span>
      </a>
      <nav class="lang-switch" aria-label="${esc(t.ui.language)}">
        <ul>
          ${switcher}
        </ul>
      </nav>
      <button class="menu-toggle" type="button" aria-expanded="false" aria-controls="site-nav" data-label-open="${esc(t.ui.menu)}" data-label-close="${esc(t.ui.close)}" hidden>${esc(t.ui.menu)}</button>
      <nav id="site-nav" class="site-nav" aria-label="${esc(t.ui.mainNav)}">
        <ul>
          ${nav}
        </ul>
      </nav>
    </div>
  </header>
  <main id="main" tabindex="-1">
${body}
  </main>
  <footer class="site-footer">
    <div class="footer-inner">
      <p>${esc(t.ui.footer)}</p>
      <p class="footer-links">
        ${extLink(t, SOURCE_URL, t.ui.sourceCode)}
        <a href="/${lang}/contact.html#privacy">${esc(t.ui.privacyLink)}</a>
      </p>
    </div>
  </footer>
  <script type="module" src="/assets/js/main.js"></script>
</body>
</html>
`;
}
