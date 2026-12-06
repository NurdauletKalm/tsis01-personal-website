// Static checks of the contact handler, form and server config (FR-11, NFR-05, AC-14, AC-15, AC-16).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { LANGS, readRoot, readDist, tags, attr, section } from './helpers.mjs';

const php = readRoot('public/contact.php');
const htaccess = readRoot('public/.htaccess');
const privateHtaccess = readRoot('public/private/.htaccess');

// PHP without comments, so that a comment cannot satisfy or break a check.
const code = php.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*(\/\/|#(?!\[)).*$/gm, '');

const MESSAGE_CODES = ['success', 'name-required', 'email-invalid', 'message-length', 'too-fast', 'server-error', 'offline'];

test('NFR-05/AC-16 contact.php accepts POST only (405 otherwise)', () => {
  assert.match(code, /\$_SERVER\['REQUEST_METHOD'\][^;]*!==\s*'POST'/, 'no POST-only check');
  assert.match(code, /405/, 'no 405 status for other methods');
  assert.match(code, /Allow:\s*POST/, 'no Allow: POST header');
});

test('NFR-05/AC-16 contact.php rejects a filled honeypot field named "website"', () => {
  // Accepts direct $_POST access or the field('website') helper introduced after review R5/R9.
  assert.match(code, /\$_POST\['website'\]|field\('website'\)/, 'honeypot field "website" not read');
  assert.match(code, /if\s*\(\s*(?:trim\(\s*\(string\)\s*\(\s*\$_POST\['website'\][^)]*\)\s*\)|field\('website'\))\s*!==\s*''\s*\)\s*\{\s*respond\(/, 'filled honeypot does not lead to a rejection');
});

test('FR-11/AC-15 contact.php validates name 2–60, email via filter_var, message 10–2000', () => {
  assert.match(code, /\$nameLen\s*<\s*2\s*\|\|\s*\$nameLen\s*>\s*60/, 'name length 2–60 not enforced');
  assert.match(code, /filter_var\(\s*\$email\s*,\s*FILTER_VALIDATE_EMAIL\s*\)/, 'email not validated with filter_var');
  assert.match(code, /\$messageLen\s*<\s*10\s*\|\|\s*\$messageLen\s*>\s*2000/, 'message length 10–2000 not enforced');
  // Validation must happen before anything is written.
  const firstWrite = code.indexOf('file_put_contents');
  for (const needle of ['$nameLen < 2', 'FILTER_VALIDATE_EMAIL', '$messageLen < 10']) {
    assert.ok(code.indexOf(needle) < firstWrite, `${needle} is checked after a file write`);
  }
});

test('NFR-05/AC-16 contact.php enforces a 60-second rate limit', () => {
  assert.match(code, /RATE_LIMIT_SECONDS\s*=\s*60\b/, 'rate limit is not 60 seconds');
  assert.match(code, /<\s*RATE_LIMIT_SECONDS/, 'rate limit constant is not used in a comparison');
  assert.match(code, /respond\('tooFast'/, 'no tooFast response');
});

test('NFR-05/AC-14 contact.php appends to private/messages.jsonl with LOCK_EX', () => {
  assert.match(code, /'\/private'/, 'storage not under private/');
  assert.match(code, /'\/messages\.jsonl'/, 'messages.jsonl not used');
  assert.match(code, /file_put_contents\(\s*\$messagesFile\s*,[^;]*FILE_APPEND\s*\|\s*LOCK_EX/, 'messages not appended with LOCK_EX');
});

test('NFR-05 contact.php never echoes raw input (no echo $_POST / print_r / var_dump)', () => {
  assert.doesNotMatch(code, /echo[^;]*\$_(POST|GET|REQUEST|SERVER)/, 'echo of request data');
  assert.doesNotMatch(code, /print\s*\(?[^;]*\$_(POST|GET|REQUEST)/, 'print of request data');
  assert.doesNotMatch(code, /\b(print_r|var_dump|var_export)\s*\(/, 'debug output function');
  assert.doesNotMatch(code, /echo\s+\$(name|email|message)\b/, 'echo of a submitted field');
});

test('FR-11 the HTML form uses the same field names and maxlengths as contact.php', () => {
  for (const lang of LANGS) {
    const form = section(readDist(`${lang}/contact.html`), '<form\\b[^>]*>', 'form');
    const formTag = tags(form, 'form')[0];
    assert.equal(attr(formTag, 'method'), 'post', `${lang}: form method`);
    assert.equal(attr(formTag, 'action'), '../contact.php', `${lang}: form action`);
    const controls = Object.fromEntries(
      [...tags(form, 'input'), ...tags(form, 'textarea')].map((c) => [attr(c, 'name'), c]),
    );
    for (const name of ['lang', 'name', 'email', 'message', 'website']) {
      assert.ok(controls[name], `${lang}: no field named "${name}"`);
      // lang is read directly; the other fields go through field() after review R5/R9.
      assert.match(code, new RegExp(`\\$_POST\\['${name}'\\]|field\\('${name}'\\)`), `contact.php does not read "${name}"`);
    }
    assert.equal(attr(controls.name, 'minlength'), '2', `${lang}: name minlength`);
    assert.equal(attr(controls.name, 'maxlength'), '60', `${lang}: name maxlength`);
    assert.equal(attr(controls.email, 'type'), 'email', `${lang}: email type`);
    assert.equal(attr(controls.email, 'maxlength'), '254', `${lang}: email maxlength`);
    assert.match(code, /strlen\(\$email\)\s*>\s*254/, 'contact.php does not limit email to 254');
    assert.equal(attr(controls.message, 'minlength'), '10', `${lang}: message minlength`);
    assert.equal(attr(controls.message, 'maxlength'), '2000', `${lang}: message maxlength`);
    assert.equal(attr(controls.lang, 'value'), lang, `${lang}: hidden lang value`);
  }
});

test('FR-11/AC-14/AC-15 each contact page has data-msg-* for all 7 message codes', () => {
  for (const lang of LANGS) {
    const formTag = tags(readDist(`${lang}/contact.html`), 'form')[0];
    for (const c of MESSAGE_CODES) {
      const value = attr(formTag, `data-msg-${c}`);
      assert.ok(value && value.trim(), `${lang}: missing or empty data-msg-${c}`);
    }
  }
});

test('FR-11 every code contact.php can return has a localized message in main.js', () => {
  const js = readDist('assets/js/main.js');
  const phpCodes = new Set([...code.matchAll(/respond\('([a-zA-Z]+)'/g)].map((m) => m[1]));
  for (const c of phpCodes) {
    assert.match(js, new RegExp(`\\b${c}:\\s*'msg`), `main.js has no message mapping for "${c}"`);
  }
});

test('NFR-05 public/.htaccess forces HTTPS and sets security headers', () => {
  assert.match(htaccess, /RewriteCond\s+%\{HTTPS\}\s+!=on/, 'no HTTPS condition');
  assert.match(htaccess, /RewriteRule\s+\S+\s+https:\/\/%\{HTTP_HOST\}[^\s]*\s+\[[^\]]*R=301/, 'no 301 redirect to https');
  assert.match(htaccess, /Header\s+(always\s+)?set\s+X-Content-Type-Options\s+"nosniff"/, 'no X-Content-Type-Options');
  assert.match(htaccess, /Header\s+(always\s+)?set\s+Referrer-Policy\s+"[^"]+"/, 'no Referrer-Policy');
  const csp = htaccess.match(/Header\s+(always\s+)?set\s+Content-Security-Policy\s+"([^"]+)"/);
  assert.ok(csp, 'no Content-Security-Policy');
  assert.match(csp[2], /default-src 'self'/, 'CSP default-src is not self');
  assert.match(csp[2], /script-src 'self'/, 'CSP script-src is not self');
  assert.doesNotMatch(csp[2], /unsafe-inline|unsafe-eval/, 'CSP allows unsafe-inline/eval');
});

test('NFR-05 public/private/.htaccess denies all access', () => {
  assert.match(privateHtaccess, /Require\s+all\s+denied/, 'no "Require all denied"');
  assert.match(privateHtaccess, /Deny\s+from\s+all/, 'no Apache 2.2 "Deny from all" fallback');
});

test('DEF-12 HTML pages are revalidated instead of being cached for 30 days by the host', () => {
  assert.match(htaccess, /<FilesMatch\s+"\\.html\$">\s*Header\s+set\s+Cache-Control\s+"no-cache"\s*<\/FilesMatch>/, 'no no-cache rule for .html');
});
