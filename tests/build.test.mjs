// Build output structure (FR-01, FR-10, NFR-03).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { LANGS, PAGE_NAMES, NAV_PAGE_NAMES, listHtml, languagePages, tags, attr, section } from './helpers.mjs';

const pages = languagePages();

test('FR-01/FR-10 exactly 21 language pages are generated (3 languages x 7)', () => {
  const langHtml = listHtml().filter((f) => /^(kk|ru|en)\//.test(f));
  const expected = LANGS.flatMap((l) => PAGE_NAMES.map((p) => `${l}/${p}.html`)).sort();
  assert.equal(langHtml.length, 21, `found: ${langHtml.join(', ')}`);
  assert.deepEqual(langHtml.sort(), expected);
});

test('FR-10 every page starts with <!DOCTYPE html> and has <meta charset="utf-8">', () => {
  for (const { file, html } of pages) {
    assert.match(html, /^<!DOCTYPE html>/i, `${file}: missing doctype`);
    assert.match(html, /<meta\s+charset="utf-8"\s*\/?>/i, `${file}: missing meta charset`);
  }
});

test('NFR-03 every page has the correct <html lang>', () => {
  for (const { file, lang, html } of pages) {
    const htmlTag = tags(html, 'html')[0] || '';
    assert.equal(attr(htmlTag, 'lang'), lang, `${file}: wrong lang`);
  }
});

test('NFR-03/FR-01 every page has exactly one <h1>', () => {
  for (const { file, html } of pages) {
    const count = (html.match(/<h1\b/gi) || []).length;
    assert.equal(count, 1, `${file}: ${count} <h1> elements`);
  }
});

test('NFR-03 every page has a <main id="main"> landmark', () => {
  for (const { file, html } of pages) {
    const mains = tags(html, 'main');
    assert.equal(mains.length, 1, `${file}: ${mains.length} <main> elements`);
    assert.equal(attr(mains[0], 'id'), 'main', `${file}: <main> without id="main"`);
  }
});

test('NFR-03/AC-10 the first link on every page is a skip link to #main', () => {
  for (const { file, html } of pages) {
    const body = html.slice(html.search(/<body\b/i));
    const first = tags(body, 'a')[0] || '';
    assert.equal(attr(first, 'href'), '#main', `${file}: first link is ${first}`);
    assert.match(attr(first, 'class') || '', /skip/, `${file}: first link is not the skip link`);
  }
});

test('NFR-03/FR-01 main nav has 6 links and exactly one aria-current="page" (none on 404)', () => {
  for (const { file, lang, page, html } of pages) {
    const nav = section(html, '<nav\\b[^>]*id="site-nav"[^>]*>', 'nav');
    assert.ok(nav, `${file}: main nav not found`);
    const links = tags(nav, 'a');
    assert.equal(links.length, 6, `${file}: nav has ${links.length} links`);
    assert.deepEqual(
      links.map((a) => attr(a, 'href')),
      NAV_PAGE_NAMES.map((p) => `../${lang}/${p}.html`),
      `${file}: nav links differ`,
    );
    const current = links.filter((a) => attr(a, 'aria-current') === 'page');
    if (page === '404') {
      assert.equal(current.length, 0, `${file}: 404 should have no aria-current`);
    } else {
      assert.equal(current.length, 1, `${file}: ${current.length} aria-current="page"`);
      assert.equal(attr(current[0], 'href'), `../${lang}/${page}.html`, `${file}: aria-current on wrong link`);
    }
    assert.equal((html.match(/aria-current="page"/g) || []).length, current.length, `${file}: aria-current="page" outside nav`);
  }
});
