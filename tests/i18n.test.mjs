// Internationalisation completeness (FR-02, FR-10, AC-01, AC-02).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { LANGS, NAV_PAGE_NAMES, loadContent, languagePages, tags, attr, section } from './helpers.mjs';

const content = Object.fromEntries(LANGS.map((l) => [l, loadContent(l)]));
const pages = languagePages();

/** Shape of a JSON value: object keys, array lengths and element shapes, leaf types. */
function shape(value) {
  if (Array.isArray(value)) return { array: value.length, items: value.map(shape) };
  if (value && typeof value === 'object') {
    return Object.fromEntries(Object.keys(value).sort().map((k) => [k, shape(value[k])]));
  }
  return typeof value;
}

/** All string leaves as [path, value]. */
function strings(value, path = '') {
  if (typeof value === 'string') return [[path, value]];
  if (Array.isArray(value)) return value.flatMap((v, i) => strings(v, `${path}[${i}]`));
  if (value && typeof value === 'object') return Object.entries(value).flatMap(([k, v]) => strings(v, path ? `${path}.${k}` : k));
  return [];
}

// Values that are legitimately identical in every language (URLs, codes, proper names in Latin script).
const isLanguageNeutral = (path) => /(^|\.)(url|lang)$/.test(path) || path.startsWith('projects.items') && path.endsWith('.tags');

test('FR-02/FR-10 KK, RU and EN content files have identical key structure and array lengths', () => {
  const en = shape(content.en);
  for (const lang of ['kk', 'ru']) {
    assert.deepEqual(shape(content[lang]), en, `${lang}.json structure differs from en.json`);
  }
});

test('FR-02/FR-10 no content string is empty', () => {
  for (const lang of LANGS) {
    for (const [path, value] of strings(content[lang])) {
      assert.ok(value.trim().length > 0, `${lang}.json: ${path} is empty`);
    }
  }
});

test('FR-02/AC-01 KK and RU content is written in Cyrillic', () => {
  for (const lang of ['kk', 'ru']) {
    const all = strings(content[lang]).filter(([p]) => !isLanguageNeutral(p)).map(([, v]) => v).join(' ');
    assert.match(all, /[Ѐ-ӿ]/, `${lang}.json has no Cyrillic text`);
    for (const key of ['nav', 'ui', 'home', 'contact']) {
      const part = strings(content[lang][key]).map(([, v]) => v).join(' ');
      assert.match(part, /[Ѐ-ӿ]/, `${lang}.json: section "${key}" has no Cyrillic text`);
    }
  }
});

test('FR-02/AC-01 KK content contains Kazakh-specific letters', () => {
  const all = strings(content.kk).map(([, v]) => v).join(' ');
  assert.match(all, /[әғқңөұүһіӘҒҚҢӨҰҮҺІ]/, 'kk.json contains no Kazakh-specific letter');
});

test('FR-10 every page has a non-empty <title> and they are unique across all 21 pages', () => {
  const seen = new Map();
  for (const { file, html } of pages) {
    const m = html.match(/<title>([^<]*)<\/title>/i);
    assert.ok(m && m[1].trim(), `${file}: missing or empty <title>`);
    const title = m[1].trim();
    assert.ok(!seen.has(title), `duplicate <title> "${title}" in ${file} and ${seen.get(title)}`);
    seen.set(title, file);
  }
  assert.equal(seen.size, 21);
});

test('FR-10 every page has a non-empty meta description', () => {
  for (const { file, html } of pages) {
    const meta = tags(html, 'meta').find((t) => attr(t, 'name') === 'description');
    assert.ok(meta && (attr(meta, 'content') || '').trim(), `${file}: missing meta description`);
  }
});

test('FR-02/AC-01 language switch links to the same page in all three languages with matching hreflang', () => {
  for (const { file, lang, page, html } of pages) {
    const sw = section(html, '<nav\\b[^>]*class="lang-switch"[^>]*>', 'nav');
    assert.ok(sw, `${file}: language switch not found`);
    const links = tags(sw, 'a');
    assert.equal(links.length, 3, `${file}: switch has ${links.length} links`);
    const byLang = {};
    for (const a of links) {
      const hreflang = attr(a, 'hreflang');
      const href = attr(a, 'href');
      assert.equal(href, `../${hreflang}/${page}.html`, `${file}: switch link ${href} (hreflang ${hreflang}) is not the same page`);
      byLang[hreflang] = href;
    }
    for (const other of LANGS.filter((l) => l !== lang)) {
      assert.equal(byLang[other], `../${other}/${page}.html`, `${file}: no switch link to ${other}`);
    }
  }
});

test('FR-02/AC-02 navigation links stay in the current language', () => {
  for (const { file, lang, html } of pages) {
    const nav = section(html, '<nav\\b[^>]*id="site-nav"[^>]*>', 'nav');
    const hrefs = tags(nav, 'a').map((a) => attr(a, 'href'));
    assert.deepEqual(hrefs, NAV_PAGE_NAMES.map((p) => `../${lang}/${p}.html`), `${file}: nav leaves the language`);
  }
});
