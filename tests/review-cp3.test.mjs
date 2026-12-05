// Regression tests for the checkpoint-3 review defects DEF-01, DEF-02, DEF-03 (NFR-08, FR-12, AC-14, AC-15).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { LANGS, readRoot, readDist, loadContent, tags, attr } from './helpers.mjs';

const content = Object.fromEntries(LANGS.map((l) => [l, loadContent(l)]));
const php = readRoot('public/contact.php');
const code = php.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*(\/\/|#(?!\[)).*$/gm, '');
const css = readDist('assets/css/site.css');

const ESC = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ESC[c]);

// Codes contact.php can send back, and the content key holding each message.
const phpCodes = [...new Set([...code.matchAll(/respond\('([a-zA-Z]+)'/g)].map((m) => m[1]))];
const keyFor = (c) => (c === 'ok' ? 'success' : c);

/** Text of the element with the given id (first closing tag of the same name). */
function elementById(html, id) {
  const m = html.match(new RegExp(`<(\\w+)\\b[^>]*\\sid="${id}"[^>]*>([\\s\\S]*?)</\\1>`));
  return m ? { tag: m[0].match(/^<[^>]*>/)[0], text: m[2] } : null;
}

test('DEF-01/NFR-08 no-JS redirect points to a per-code fragment (#status-<code>)', () => {
  assert.ok(phpCodes.includes('ok') && phpCodes.length >= 5, 'could not read the response codes from contact.php');
  assert.match(code, /Location:[^;]*\?status='\s*\.\s*rawurlencode\(\$code\)/, 'redirect lost ?status= (needed by main.js)');
  assert.match(code, /Location:[^;]*'#status-'\s*\.\s*rawurlencode\(\$code\)/, 'redirect fragment is not #status-<code>');
});

test('DEF-01/AC-14/AC-15 each contact page has a localized, CSS-revealed status block for every PHP code', () => {
  for (const lang of LANGS) {
    const html = readDist(`${lang}/contact.html`);
    assert.doesNotMatch(html, /<script\b(?![^>]*\ssrc=)[^>]*>/i, `${lang}: inline script (forbidden by the CSP)`);
    for (const c of phpCodes) {
      const el = elementById(html, `status-${c}`);
      assert.ok(el, `${lang}: no element with id="status-${c}"`);
      assert.match(attr(el.tag, 'class') || '', /\bform-result\b/, `${lang}: #status-${c} lacks class form-result`);
      const expected = esc(content[lang].contact.messages[keyFor(c)]);
      assert.equal(el.text.trim(), expected, `${lang}: #status-${c} text is not the localized message`);
    }
    const ok = elementById(html, 'status-ok');
    assert.equal(attr(ok.tag, 'data-state'), 'success', `${lang}: #status-ok is not marked as success`);
  }
  assert.match(css, /\.form-result\s*\{[^}]*display:\s*none/, 'status blocks are not hidden by default');
  assert.match(css, /\.form-result:target\s*\{[^}]*display:\s*block/, 'status blocks are not revealed with :target');
});

test('DEF-01 JS behaviour is kept: main.js still shows ?status and the :target block is hidden when JS runs', () => {
  const js = readDist('assets/js/main.js');
  assert.match(js, /params\.get\('status'\)/, 'main.js no longer reads ?status');
  assert.match(css, /\.js\s+\.form-result:target\s*\{[^}]*display:\s*none/, 'with JS the message would be shown twice');
  for (const lang of LANGS) {
    const formTag = tags(readDist(`${lang}/contact.html`), 'form')[0];
    assert.ok(attr(formTag, 'data-msg-success'), `${lang}: data-msg-success missing`);
  }
});

/**
 * Minimal model of Apache 2.4 ErrorDocument 404 resolution in .htaccess: a top-level directive,
 * overridden by the first matching <If>/<ElseIf>/<Else> block whose condition is `%{REQUEST_URI} =~ m#re#`.
 */
function errorDocumentFor(raw, uri) {
  const htaccess = raw.replace(/^\s*#.*$/gm, ''); // Apache comments are whole lines starting with #
  let result = null;
  const top = htaccess.replace(/<(If|ElseIf|Else)\b[\s\S]*?<\/\1>/g, '');
  const t = top.match(/^\s*ErrorDocument\s+404\s+(\S+)/m);
  if (t) result = t[1];
  let chainMatched = false;
  for (const m of htaccess.matchAll(/<(If|ElseIf|Else)\b([^>]*)>([\s\S]*?)<\/\1>/g)) {
    const [, kind, cond, body] = m;
    if (kind === 'If') chainMatched = false;
    if (chainMatched) continue;
    let hit = kind === 'Else';
    if (!hit) {
      const c = cond.match(/"%\{REQUEST_URI\}\s*=~\s*m#(.+)#"/);
      assert.ok(c, `unsupported <${kind}> condition: ${cond}`);
      hit = new RegExp(c[1]).test(uri);
    }
    if (hit) {
      chainMatched = true;
      const d = body.match(/^\s*ErrorDocument\s+404\s+(\S+)/m);
      if (d) result = d[1];
    }
  }
  return result;
}

test('DEF-02/FR-12 .htaccess serves the 404 page in the language of the requested URL', () => {
  const htaccess = readRoot('public/.htaccess');
  for (const lang of LANGS) {
    assert.equal(errorDocumentFor(htaccess, `/${lang}/missing.html`), `/${lang}/404.html`, `/${lang}/missing.html`);
    assert.equal(errorDocumentFor(htaccess, `/${lang}/a/b/missing`), `/${lang}/404.html`, `/${lang}/a/b/missing`);
  }
  assert.equal(errorDocumentFor(htaccess, '/missing.html'), '/en/404.html', 'fallback for URLs without a language');
  assert.equal(errorDocumentFor(htaccess, '/kkx/missing.html'), '/en/404.html', '/kkx/ must not match kk');
});

test('DEF-03/FR-12 the 404 <h1> is ui.notFoundHeading with the exact required text', () => {
  const expected = { en: 'Page not found', ru: 'Страница не найдена', kk: 'Бет табылмады' };
  for (const lang of LANGS) {
    assert.equal(content[lang].ui.notFoundHeading, expected[lang], `${lang}.json: ui.notFoundHeading`);
    const h1 = readDist(`${lang}/404.html`).match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/);
    assert.ok(h1, `${lang}/404.html: no <h1>`);
    assert.equal(h1[1].trim(), expected[lang], `${lang}/404.html: <h1> text`);
  }
});
