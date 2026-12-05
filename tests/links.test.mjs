// Links and external resources (FR-05, FR-06, AC-06, AC-07, NFR-06).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { posix } from 'node:path';
import { listHtml, readDist, distFileExists, tags, attr, LANGS } from './helpers.mjs';

const htmlFiles = listHtml().map((file) => ({ file, html: readDist(file) }));

/** Every href/src attribute value in a document, with the tag it came from. */
function refs(html) {
  const out = [];
  for (const m of html.matchAll(/<([a-z][a-z0-9]*)\b[^>]*>/gi)) {
    for (const name of ['href', 'src']) {
      const value = attr(m[0], name);
      if (value !== null) out.push({ tag: m[0], tagName: m[1].toLowerCase(), name, value });
    }
  }
  return out;
}

const isExternal = (v) => /^[a-z][a-z0-9+.-]*:/i.test(v) || v.startsWith('//');

test('FR-05/NFR-06 every internal href/src in dist/ resolves to an existing file', () => {
  const missing = [];
  for (const { file, html } of htmlFiles) {
    for (const { value } of refs(html)) {
      if (isExternal(value)) continue;
      const path = value.split('#')[0].split('?')[0];
      if (path === '') continue; // pure fragment, e.g. #main
      const target = path.startsWith('/')
        ? path.slice(1)
        : posix.normalize(posix.join(posix.dirname(file), path));
      const resolved = target === '' || target.endsWith('/') ? `${target}index.html` : target;
      if (!distFileExists(resolved)) missing.push(`${file} -> ${value}`);
    }
  }
  assert.deepEqual(missing, [], `broken internal links:\n${missing.join('\n')}`);
});

test('FR-06/AC-07 every external link uses https, target="_blank" and rel="noopener noreferrer"', () => {
  let count = 0;
  for (const { file, html } of htmlFiles) {
    for (const a of tags(html, 'a')) {
      const href = attr(a, 'href');
      if (href === null || !isExternal(href)) continue;
      count += 1;
      assert.match(href, /^https:\/\//, `${file}: external link is not https: ${href}`);
      assert.equal(attr(a, 'target'), '_blank', `${file}: ${href} has no target="_blank"`);
      const rel = (attr(a, 'rel') || '').split(/\s+/);
      assert.ok(rel.includes('noopener') && rel.includes('noreferrer'), `${file}: ${href} rel="${rel.join(' ')}"`);
    }
  }
  assert.ok(count > 0, 'no external links found at all');
});

test('FR-06 every external link has an accessible "opens in a new tab" note', () => {
  for (const { file, html } of htmlFiles) {
    for (const m of html.matchAll(/<a\b([^>]*)>([\s\S]*?)<\/a>/gi)) {
      const href = attr(`<a${m[1]}>`, 'href');
      if (href === null || !isExternal(href)) continue;
      assert.match(m[2], /class="visually-hidden"/, `${file}: ${href} has no hidden new-tab note`);
    }
  }
});

test('FR-05/AC-06 project links point to github.com/NurdauletKalm/ (3 per language)', () => {
  for (const lang of LANGS) {
    const html = readDist(`${lang}/projects.html`);
    const projectLinks = [...html.matchAll(/<li class="card[^"]*">[\s\S]*?<\/li>/g)]
      .flatMap((m) => tags(m[0], 'a'))
      .map((a) => attr(a, 'href'));
    assert.equal(projectLinks.length, 3, `${lang}/projects.html: ${projectLinks.length} project links`);
    for (const href of projectLinks) {
      assert.match(href, /^https:\/\/github\.com\/NurdauletKalm\/[A-Za-z0-9._-]+$/, `${lang}: bad project link ${href}`);
    }
  }
});

test('NFR-06 no <script src>, <link href> or <img src> loads from another origin', () => {
  const offenders = [];
  for (const { file, html } of htmlFiles) {
    for (const { tagName, name, value } of refs(html)) {
      const loads = (tagName === 'script' && name === 'src') || (tagName === 'link' && name === 'href') || (tagName === 'img' && name === 'src');
      if (loads && isExternal(value)) offenders.push(`${file}: <${tagName} ${name}="${value}">`);
    }
  }
  assert.deepEqual(offenders, [], offenders.join('\n'));
});
