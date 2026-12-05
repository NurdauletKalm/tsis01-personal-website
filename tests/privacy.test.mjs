// Privacy scan of the built site (NFR-04, AC-05).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { listDist, readDist } from './helpers.mjs';

const TEXT_EXT = /\.(html|css|js|mjs|json|svg|txt|xml|php|htaccess|webmanifest)$|(^|\/)\.htaccess$/i;
const files = listDist()
  .filter((f) => TEXT_EXT.test(f))
  .map((file) => ({ file, text: readDist(file) }));

// Private values from my CV that must never be published. They are NOT stored in the repository:
// they live in the git-ignored file tests/private-values.local.json on my own PC (see docs/02-content-privacy.md).
// Without that file (e.g. on GitHub) the exact-value checks are skipped and only the generic patterns below run.
import { existsSync, readFileSync } from 'node:fs';
const LOCAL = new URL('./private-values.local.json', import.meta.url);
const local = existsSync(LOCAL) ? JSON.parse(readFileSync(LOCAL, 'utf8')) : null;
const PRIVATE_WORDS = local ? local.words : [];
const PHONE_DIGITS = local ? local.phoneDigits : [];
const PHONE_FORMATS = local ? local.phoneFormats : [];
// Generic patterns that need no private data: Kazakhstan mobile numbers and dd.mm.yyyy birth dates.
const KZ_PHONE = /(?:\+7|\b8)[\s-]?\(?7\d{2}\)?[\s-]?\d{3}[\s-]?\d{2}[\s-]?\d{2}\b/;
const BIRTH_DATE = /\b(0[1-9]|[12]\d|3[01])\.(0[1-9]|1[0-2])\.(19|20)\d{2}\b/;

test('NFR-04/AC-05 dist/ contains text files to scan', () => {
  assert.ok(files.length >= 21, `only ${files.length} text files found in dist/`);
});

test('NFR-04/AC-05 no private address, birth date or email appears in dist/ (case-insensitive)', () => {
  const hits = [];
  for (const { file, text } of files) {
    const lower = text.toLowerCase();
    for (const word of [...PRIVATE_WORDS, ...PHONE_FORMATS]) {
      if (lower.includes(word.toLowerCase())) hits.push(`${file}: "${word}"`);
    }
  }
  assert.deepEqual(hits, [], hits.join('\n'));
});

test('NFR-04/AC-05 the phone number does not appear in dist/, even with spaces/dashes/dots removed', () => {
  const hits = [];
  for (const { file, text } of files) {
    const squashed = text.replace(/[\s\-().]/g, '');
    for (const phone of PHONE_DIGITS) {
      if (squashed.includes(phone)) hits.push(`${file}: ${phone}`);
    }
  }
  assert.deepEqual(hits, [], hits.join('\n'));
});

test('NFR-04/AC-05 no Kazakhstan phone number or dd.mm.yyyy date pattern appears in dist/', () => {
  const hits = [];
  for (const { file, text } of files) {
    const p = text.match(KZ_PHONE); if (p) hits.push(`${file}: phone-like "${p[0]}"`);
    const d = text.match(BIRTH_DATE); if (d) hits.push(`${file}: date-like "${d[0]}"`);
  }
  assert.deepEqual(hits, [], hits.join('\n'));
});

test('NFR-04/AC-05 local private-value list is present on the owner PC (exact-value checks active)', { skip: local ? false : 'tests/private-values.local.json not present (expected outside the owner PC)' }, () => {
  assert.ok(PRIVATE_WORDS.length >= 4 && PHONE_DIGITS.length >= 1);
});

test('NFR-04/AC-05 no email address is published in dist/ HTML', () => {
  const hits = [];
  for (const { file, text } of files.filter((f) => f.file.endsWith('.html'))) {
    for (const m of text.matchAll(/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g)) hits.push(`${file}: ${m[0]}`);
    if (/mailto:/i.test(text)) hits.push(`${file}: mailto:`);
    if (/href="tel:/i.test(text)) hits.push(`${file}: tel:`);
  }
  assert.deepEqual(hits, [], hits.join('\n'));
});

test('NFR-04 JavaScript uses no cookies, analytics or trackers', () => {
  const js = files.filter((f) => /\.m?js$/.test(f.file));
  assert.ok(js.length > 0, 'no JavaScript files found in dist/');
  const forbidden = /cookie|analytics|gtag|google-?tag|googletagmanager|ga\(|_paq|matomo|plausible|umami|hotjar|yandex|metrika|mixpanel|segment\.(io|com)|facebook|fbq\(|pixel|tracker|tracking|sendBeacon/i;
  for (const { file, text } of js) {
    const m = text.match(forbidden);
    assert.equal(m, null, `${file}: contains "${m && m[0]}"`);
  }
});
