// Page layout shared by every generated page (FR-02, FR-10, NFR-03).

export const LANGS = ['kk', 'ru', 'en'];

/** Language used for hreflang="x-default". */
const DEFAULT_LANG = 'en';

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

/** Every page except the 404 page appears in the main navigation, in PAGES order. */
const NAV_PAGES = Object.keys(PAGES).filter((p) => p !== '404');

/** Profile link derived from the repository URLs in the content files (all under this account). */
export const GITHUB_PROFILE = 'https://github.com/NurdauletKalm';
const SOURCE_URL = `${GITHUB_PROFILE}/tsis01-personal-website`;

const ESC = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };

/** Escape a value for use in HTML text or a double-quoted attribute. */
export function esc(value) {
  return String(value ?? '').replace(/[&<>"']/g, (c) => ESC[c]);
}

/** Root-relative URL of a page in a language, e.g. /en/projects.html. */
export function pageHref(lang, page) {
  // Relative to a page in /{lang}/, so the site works at a domain root (InfinityFree) and in a sub-folder (GitHub Pages).
  return `../${lang}/${page}.html`;
}

/**
 * Absolute URL for canonical / hreflang links (search engines require absolute URLs). The public address is
 * given at build time with SITE_URL (e.g. https://user.github.io/repo); without it the links stay relative.
 */
export function absoluteHref(lang, page) {
  const site = (process.env.SITE_URL || '').replace(/\/+$/, '');
  return site ? `${site}/${lang}/${page}.html` : pageHref(lang, page);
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
  const meta = t.meta.pages[PAGES[page]];

  const alternates = LANGS.map(
    (l) => `<link rel="alternate" hreflang="${l}" href="${absoluteHref(l, page)}">`,
  ).join('\n    ');

  const nav = NAV_PAGES.map((p) => {
    const current = p === page ? ' aria-current="page"' : '';
    return `<li><a href="${pageHref(lang, p)}"${current}>${esc(t.nav[PAGES[p]])}</a></li>`;
  }).join('\n          ');

  // Same page in every language; the current language is marked, the others carry data-lang-link.
  const switcher = LANGS.map((l) => {
    const label = esc(l.toUpperCase());
    const title = esc(langNames[l] || l);
    const state = l === lang ? 'aria-current="true"' : `data-lang-link="${l}"`;
    return `<li><a href="${pageHref(l, page)}" hreflang="${l}" lang="${l}" ${state} title="${title}"><span aria-hidden="true">${label}</span><span class="visually-hidden">${title}</span></a></li>`;
  }).join('\n          ');

  return `<!DOCTYPE html>
<html lang="${esc(lang)}">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>${esc(meta.title)}</title>
    <meta name="description" content="${esc(meta.description)}">
    <link rel="canonical" href="${absoluteHref(lang, page)}">
    ${alternates}
    <link rel="alternate" hreflang="x-default" href="${absoluteHref(DEFAULT_LANG, page)}">
    <link rel="icon" href="../assets/favicon.svg" type="image/svg+xml">
    <link rel="stylesheet" href="../assets/css/site.css">
</head>
<body>
  <a class="skip-link" href="#main">${esc(t.ui.skip)}</a>
  <header class="site-header">
    <div class="header-inner">
      <a class="brand" href="${pageHref(lang, 'index')}">
        <span class="monogram" aria-hidden="true">NK</span>
        <span class="brand-name">${esc(t.meta.siteName)}</span>
      </a>
      <button class="menu-toggle" type="button" aria-expanded="false" aria-controls="site-nav" data-label-open="${esc(t.ui.menu)}" data-label-close="${esc(t.ui.close)}" hidden>${esc(t.ui.menu)}</button>
      <nav id="site-nav" class="site-nav" aria-label="${esc(t.ui.mainNav)}">
        <ul>
          ${nav}
        </ul>
      </nav>
      <nav class="lang-switch" aria-label="${esc(t.ui.language)}">
        <ul>
          ${switcher}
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
        <a href="${pageHref(lang, 'contact')}#privacy">${esc(t.ui.privacyLink)}</a>
      </p>
    </div>
  </footer>
  <script type="module" src="../assets/js/main.js"></script>
</body>
</html>
`;
}
