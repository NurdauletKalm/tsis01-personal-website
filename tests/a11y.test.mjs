// Accessibility basics and CSP-friendly markup (NFR-03, NFR-05, AC-10, AC-11).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { LANGS, listHtml, readDist, tags, attr, section } from './helpers.mjs';

const htmlFiles = listHtml().map((file) => ({ file, html: readDist(file) }));
const css = readDist('assets/css/site.css');

test('NFR-03/AC-11 every <img> has a non-empty alt', () => {
  for (const { file, html } of htmlFiles) {
    for (const img of tags(html, 'img')) {
      const alt = attr(img, 'alt');
      assert.ok(alt !== null && alt.trim() !== '', `${file}: <img> without alt: ${img}`);
    }
  }
});

test('NFR-03/AC-11 every form control (except the honeypot) has a <label for>', () => {
  let controls = 0;
  for (const { file, html } of htmlFiles) {
    const labelFors = new Set(tags(html, 'label').map((l) => attr(l, 'for')).filter(Boolean));
    const all = [...tags(html, 'input'), ...tags(html, 'textarea'), ...tags(html, 'select')];
    for (const control of all) {
      const type = (attr(control, 'type') || '').toLowerCase();
      if (['hidden', 'submit', 'button', 'reset'].includes(type)) continue;
      if (attr(control, 'name') === 'website') continue; // honeypot, checked separately
      controls += 1;
      const id = attr(control, 'id');
      assert.ok(id, `${file}: control without id: ${control}`);
      assert.ok(labelFors.has(id), `${file}: no <label for="${id}">`);
    }
  }
  assert.equal(controls, 9, 'expected 3 labelled controls on each of the 3 contact pages');
});

test('NFR-05/AC-11 the honeypot is inside aria-hidden="true" and has tabindex="-1"', () => {
  for (const lang of LANGS) {
    const html = readDist(`${lang}/contact.html`);
    const hp = html.match(/<div\b[^>]*aria-hidden="true"[^>]*>([\s\S]*?)<\/div>/i);
    assert.ok(hp, `${lang}/contact.html: no aria-hidden wrapper`);
    const input = tags(hp[1], 'input').find((i) => attr(i, 'name') === 'website');
    assert.ok(input, `${lang}/contact.html: honeypot not inside the aria-hidden wrapper`);
    assert.equal(attr(input, 'tabindex'), '-1', `${lang}/contact.html: honeypot is focusable`);
    assert.equal(attr(input, 'autocomplete'), 'off', `${lang}/contact.html: honeypot autocomplete not off`);
  }
});

test('NFR-03/AC-11 the contact form has a status region with aria-live', () => {
  for (const lang of LANGS) {
    const form = section(readDist(`${lang}/contact.html`), '<form\\b[^>]*>', 'form');
    const live = [...form.matchAll(/<[a-z]+\b[^>]*aria-live="(polite|assertive)"[^>]*>/gi)];
    assert.ok(live.length >= 1, `${lang}/contact.html: no aria-live status region in the form`);
  }
});

test('NFR-03/AC-10 the CSS has :focus-visible, prefers-reduced-motion and a 760px media query', () => {
  assert.match(css, /:focus-visible\s*[,{]/, 'no :focus-visible rule');
  assert.match(css, /@media\s*\(\s*prefers-reduced-motion\s*:\s*reduce\s*\)/, 'no prefers-reduced-motion query');
  assert.match(css, /@media[^{]*\(\s*(min|max)-width\s*:\s*760px\s*\)/, 'no 760px media query');
});

test('NFR-05 no inline style= attributes or inline <script> without src (CSP)', () => {
  for (const { file, html } of htmlFiles) {
    assert.doesNotMatch(html, /<[a-z][^>]*\sstyle\s*=/i, `${file}: inline style= attribute`);
    assert.doesNotMatch(html, /<style\b/i, `${file}: inline <style> element`);
    for (const script of tags(html, 'script')) {
      assert.ok(attr(script, 'src'), `${file}: inline <script> without src`);
    }
    assert.doesNotMatch(html, /\son[a-z]+\s*=\s*["']/i, `${file}: inline event handler attribute`);
  }
});
