// Static site generator: src/content/*.json + src/templates/*.mjs -> dist/ (NFR-07).
// Node >= 20, built-in modules only.
import { readFile, writeFile, mkdir, rm, cp, stat } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { layout, LANGS, PAGES } from '../src/templates/layout.mjs';
import { renderers } from '../src/templates/pages.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const dist = join(root, 'dist');

async function exists(p) {
  try {
    await stat(p);
    return true;
  } catch {
    return false;
  }
}

async function main() {
  const started = Date.now();
  await rm(dist, { recursive: true, force: true });
  await mkdir(dist, { recursive: true });

  const content = {};
  for (const lang of LANGS) {
    const file = join(root, 'src', 'content', `${lang}.json`);
    content[lang] = JSON.parse(await readFile(file, 'utf8'));
  }
  const langNames = Object.fromEntries(LANGS.map((l) => [l, content[l].meta.langName]));

  let pages = 0;
  let bytes = 0;
  for (const lang of LANGS) {
    const t = content[lang];
    await mkdir(join(dist, lang), { recursive: true });
    for (const page of Object.keys(PAGES)) {
      const render = renderers[page];
      if (!render) throw new Error(`No renderer for page "${page}"`);
      const html = layout({ t, lang, page, body: render(t, lang), langNames });
      await writeFile(join(dist, lang, `${page}.html`), html, 'utf8');
      pages += 1;
      bytes += Buffer.byteLength(html);
    }
  }

  const assets = join(root, 'src', 'assets');
  if (await exists(assets)) await cp(assets, join(dist, 'assets'), { recursive: true });
  const pub = join(root, 'public');
  if (await exists(pub)) await cp(pub, dist, { recursive: true });

  console.log(
    `Built ${pages} pages (${LANGS.length} languages x ${Object.keys(PAGES).length} pages, ` +
      `${(bytes / 1024).toFixed(1)} KB HTML) + assets + public/ -> dist/ in ${Date.now() - started} ms`,
  );
}

main().catch((err) => {
  console.error('Build failed:', err);
  process.exit(1);
});
