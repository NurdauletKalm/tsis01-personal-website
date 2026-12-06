// Static site generator: src/content/*.json + src/templates/*.mjs -> dist/ (NFR-07).
// Node >= 20, built-in modules only.
import { readFile, writeFile, mkdir, rm, cp, stat } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { layout, LANGS, PAGES } from '../src/templates/layout.mjs';
import { renderers } from '../src/templates/pages.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const dist = join(root, 'dist');
const PAGE_NAMES = Object.keys(PAGES);

async function exists(p) {
  try {
    await stat(p);
    return true;
  } catch {
    return false;
  }
}

/** Parsed src/content/<lang>.json for every language. */
async function loadContent() {
  const content = {};
  for (const lang of LANGS) {
    const file = join(root, 'src', 'content', `${lang}.json`);
    content[lang] = JSON.parse(await readFile(file, 'utf8'));
  }
  return content;
}

/** Write dist/<lang>/<page>.html for every language and page; returns the number of pages and HTML bytes. */
async function buildPages(content) {
  const langNames = Object.fromEntries(LANGS.map((l) => [l, content[l].meta.langName]));
  let pages = 0;
  let bytes = 0;
  for (const lang of LANGS) {
    const t = content[lang];
    await mkdir(join(dist, lang), { recursive: true });
    for (const page of PAGE_NAMES) {
      const render = renderers[page];
      if (!render) throw new Error(`No renderer for page "${page}"`);
      const html = layout({ t, lang, page, body: render(t, lang), langNames });
      await writeFile(join(dist, lang, `${page}.html`), html, 'utf8');
      pages += 1;
      bytes += Buffer.byteLength(html);
    }
  }
  return { pages, bytes };
}

/** Copy src/assets/ to dist/assets/ and public/ to the root of dist/. */
async function copyStatic() {
  const assets = join(root, 'src', 'assets');
  if (await exists(assets)) await cp(assets, join(dist, 'assets'), { recursive: true });
  const pub = join(root, 'public');
  if (await exists(pub)) await cp(pub, dist, { recursive: true });
}

/**
 * GitHub Pages only (set PAGES_BASE, e.g. "/tsis01-personal-website/"): Pages serves dist/404.html for every
 * missing URL at any depth, so it gets a <base> pointing at the site root. Apache (InfinityFree) uses
 * ErrorDocument in .htaccess instead, so the file is not generated for that release.
 */
async function buildPagesNotFound() {
  const base = process.env.PAGES_BASE;
  if (!base) return false;
  if (!/^\/[\w.-]+\/$/.test(base)) throw new Error(`PAGES_BASE must look like "/repo-name/", got "${base}"`);
  const en = await readFile(join(dist, 'en', '404.html'), 'utf8');
  const html = en
    .replaceAll('"../', '"')
    .replace('<head>', `<head>\n    <base href="${base}">`);
  await writeFile(join(dist, '404.html'), html, 'utf8');
  return true;
}

async function main() {
  const started = Date.now();
  await rm(dist, { recursive: true, force: true });
  await mkdir(dist, { recursive: true });

  const { pages, bytes } = await buildPages(await loadContent());
  await copyStatic();
  if (await buildPagesNotFound()) console.log(`GitHub Pages root 404.html generated for base ${process.env.PAGES_BASE}`);

  console.log(
    `Built ${pages} pages (${LANGS.length} languages x ${PAGE_NAMES.length} pages, ` +
      `${(bytes / 1024).toFixed(1)} KB HTML) + assets + public/ -> dist/ in ${Date.now() - started} ms`,
  );
}

main().catch((err) => {
  console.error('Build failed:', err);
  process.exit(1);
});
