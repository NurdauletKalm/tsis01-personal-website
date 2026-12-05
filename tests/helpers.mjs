// Shared helpers for the test suite. Node built-ins only (no dependencies).
// The tests run after `node scripts/build.mjs` has produced dist/ (see `npm test`).
import { readFileSync, readdirSync, existsSync, statSync } from 'node:fs';
import { dirname, join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

export const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
export const DIST = join(ROOT, 'dist');

export const LANGS = ['kk', 'ru', 'en'];
export const PAGE_NAMES = ['index', 'education', 'projects', 'activities', 'plans', 'contact', '404'];
export const NAV_PAGE_NAMES = PAGE_NAMES.filter((p) => p !== '404');

/** Read a file relative to the repository root. */
export function readRoot(rel) {
  return readFileSync(join(ROOT, rel), 'utf8');
}

/** Read a file relative to dist/. */
export function readDist(rel) {
  return readFileSync(join(DIST, rel), 'utf8');
}

/** True if the path (relative to dist/) exists and is a file. */
export function distFileExists(rel) {
  const p = join(DIST, rel);
  return existsSync(p) && statSync(p).isFile();
}

/** List every file under dir (recursive), as paths relative to dist/ with forward slashes. */
export function listDist(dir = DIST) {
  const out = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) out.push(...listDist(full));
    else out.push(relative(DIST, full).split(sep).join('/'));
  }
  return out.sort();
}

/** All HTML files in dist/ (including the root redirect page). */
export function listHtml() {
  return listDist().filter((f) => f.endsWith('.html'));
}

/** The 21 generated language pages: [{ lang, page, file, html }]. */
export function languagePages() {
  const pages = [];
  for (const lang of LANGS) {
    for (const page of PAGE_NAMES) {
      const file = `${lang}/${page}.html`;
      pages.push({ lang, page, file, html: distFileExists(file) ? readDist(file) : '' });
    }
  }
  return pages;
}

/** Load a content JSON file. */
export function loadContent(lang) {
  return JSON.parse(readRoot(`src/content/${lang}.json`));
}

/** All matches of a global regex, as arrays of capture groups. */
export function matchAll(text, re) {
  return [...text.matchAll(re)];
}

/** Value of an attribute inside one tag string, or null. */
export function attr(tag, name) {
  const m = tag.match(new RegExp(`\\s${name}\\s*=\\s*("([^"]*)"|'([^']*)'|([^\\s>]+))`, 'i'));
  if (!m) return null;
  return m[2] ?? m[3] ?? m[4] ?? '';
}

/** All opening tags with the given name, e.g. tags(html, 'a'). */
export function tags(html, name) {
  return matchAll(html, new RegExp(`<${name}\\b[^>]*>`, 'gi')).map((m) => m[0]);
}

/** Inner HTML of the first element matching an opening-tag regex source, up to its closing tag. */
export function section(html, openRe, tagName) {
  const m = html.match(new RegExp(`${openRe}([\\s\\S]*?)</${tagName}>`, 'i'));
  return m ? m[0] : '';
}
