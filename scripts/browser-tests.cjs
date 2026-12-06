// Browser tests for TSIS #01 (run against a base URL: local dist server or the deployed site).
// Usage: node tsis-browser-tests.cjs <baseUrl> <out.json>
const { chromium } = require('playwright-core');
const fs = require('fs');
const [base, out] = process.argv.slice(2);
const LANGS = ['kk', 'ru', 'en'];
const PAGES = ['index', 'education', 'projects', 'activities', 'plans', 'contact'];
const results = [];
const rec = (id, name, pass, detail) => { results.push({ id, name, pass, detail }); console.log(`${pass ? 'PASS' : 'FAIL'} ${id} ${name}${detail ? ' — ' + detail : ''}`); };

(async () => {
  const b = await chromium.launch({ executablePath: process.env.BROWSER_EXE || 'C:/Program Files/Google/Chrome/Application/chrome.exe' });
  const ctx = await b.newContext({ viewport: { width: 1440, height: 900 } });
  const p = await ctx.newPage();
  const errors = [];
  p.on('pageerror', (e) => errors.push(e.message));
  p.on('response', (r) => { if (r.status() >= 400 && !r.url().includes('does-not-exist')) errors.push(r.status() + ' ' + r.url()); });

  // TC-02 / AC-01: language switch keeps the page, from every page
  let ok = true, bad = [];
  for (const l of LANGS) for (const pg of PAGES) {
    await p.goto(`${base}/${l}/${pg}.html`, { waitUntil: 'load' });
    for (const to of LANGS.filter((x) => x !== l)) {
      const href = await p.getAttribute(`.lang-switch a[hreflang="${to}"]`, 'href');
      await Promise.all([p.waitForNavigation(), p.click(`.lang-switch a[hreflang="${to}"]`)]);
      const lang = await p.getAttribute('html', 'lang');
      if (lang !== to || !p.url().endsWith(`/${to}/${pg}.html`)) { ok = false; bad.push(`${l}/${pg}->${to} got ${lang} ${p.url()}`); }
      await p.goBack();
    }
  }
  rec('TC-02', 'AC-01 language switch opens the same page (18 pages x 2 targets)', ok, bad.slice(0, 3).join('; '));

  // TC-03 / AC-02: navigation stays in the chosen language
  ok = true; bad = [];
  for (const l of LANGS) {
    await p.goto(`${base}/${l}/index.html`);
    const hrefs = await p.$$eval('#site-nav a', (as) => as.map((a) => a.getAttribute('href')));
    for (const h of hrefs) { const u = new URL(h, p.url()); if (!u.pathname.includes(`/${l}/`)) /* sub-folder safe (GitHub Pages) */ { ok = false; bad.push(`${l}: ${h}`); } }
  }
  rec('TC-03', 'AC-02 navigation links stay in the current language', ok, bad.join('; '));

  // TC-12 / NFR-01, AC-08: no horizontal scroll at 320/375/768/1440/1920 on all 21 pages
  ok = true; bad = [];
  for (const w of [320, 375, 768, 1440, 1920]) {
    await p.setViewportSize({ width: w, height: 900 });
    for (const l of LANGS) for (const pg of [...PAGES, '404']) {
      await p.goto(`${base}/${l}/${pg}.html`);
      const over = await p.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      if (over > 0) { ok = false; bad.push(`${w}px ${l}/${pg} +${over}px`); }
    }
  }
  rec('TC-12', 'NFR-01/AC-08 no horizontal scroll at 320–1920 px (105 checks)', ok, bad.slice(0, 5).join('; '));

  // TC-19 / AC-09: mobile menu at 375 px
  await p.setViewportSize({ width: 375, height: 800 });
  await p.goto(`${base}/kk/index.html`);
  const btn = p.locator('button[aria-controls]');
  const vis1 = await btn.isVisible();
  const navHiddenBefore = !(await p.locator('#site-nav a').first().isVisible());
  await btn.click(); const exp1 = await btn.getAttribute('aria-expanded');
  const navVisible = await p.locator('#site-nav a').last().isVisible();
  await p.keyboard.press('Escape'); const exp2 = await btn.getAttribute('aria-expanded');
  const langVisible = await p.locator('.lang-switch a').first().isVisible();
  rec('TC-19', 'AC-09 mobile menu opens/closes (aria-expanded, Esc) and language switch reachable', vis1 && navHiddenBefore && exp1 === 'true' && navVisible && exp2 === 'false' && langVisible, `button:${vis1} hiddenBefore:${navHiddenBefore} open:${exp1} links:${navVisible} afterEsc:${exp2} lang:${langVisible}`);

  // TC-13a / AC-10: first Tab focuses the skip link, Enter moves focus to main
  await p.setViewportSize({ width: 1440, height: 900 });
  await p.goto(`${base}/ru/projects.html`);
  await p.keyboard.press('Tab');
  const first = await p.evaluate(() => ({ href: document.activeElement.getAttribute('href'), text: document.activeElement.textContent.trim(), outline: getComputedStyle(document.activeElement).outlineStyle }));
  await p.keyboard.press('Enter'); await p.waitForTimeout(200);
  const afterSkip = await p.evaluate(() => document.activeElement.id);
  rec('TC-13a', 'AC-10 skip link is first, visible focus, moves focus to <main>', first.href === '#main' && afterSkip === 'main' && first.outline !== 'none', JSON.stringify({ ...first, afterSkip }));

  // TC-13b / AC-10: every nav/lang link reachable by Tab in order
  const tabStops = [];
  await p.goto(`${base}/en/index.html`);
  for (let i = 0; i < 14; i++) { await p.keyboard.press('Tab'); tabStops.push(await p.evaluate(() => document.activeElement.textContent.trim().slice(0, 20))); }
  rec('TC-13b', 'AC-10 header controls reachable with Tab in logical order', tabStops.includes('Contact') && tabStops.some((s) => s.startsWith('KK')), tabStops.join(' > '));

  // TC-08 / AC-15: client validation shows localized messages (kk), nothing sent
  await p.goto(`${base}/kk/contact.html`);
  let posted = false; p.on('request', (r) => { if (r.method() === 'POST') posted = true; });
  await p.click('form button[type="submit"]');
  await p.waitForTimeout(300);
  const status = (await p.locator('[aria-live]').first().innerText()).trim();
  const expected = JSON.parse(fs.readFileSync('C:/Users/tiker/Downloads/TSIS01_Kalmurzaev_Nurdaulet/personal-website/src/content/kk.json', 'utf8')).contact.messages.nameRequired;
  rec('TC-08', 'AC-15 empty form -> localized error (kk), no request sent', status.includes(expected) && !posted, `status="${status}" posted=${posted}`);
  await p.fill('#cf-name', 'Test'); await p.fill('#cf-email', 'not-an-email'); await p.fill('#cf-message', 'Hello, this is a test.');
  await p.click('form button[type="submit"]'); await p.waitForTimeout(300);
  const st2 = (await p.locator('[aria-live]').first().innerText()).trim();
  const exp2b = JSON.parse(fs.readFileSync('C:/Users/tiker/Downloads/TSIS01_Kalmurzaev_Nurdaulet/personal-website/src/content/kk.json', 'utf8')).contact.messages.emailInvalid;
  rec('TC-08b', 'AC-15 invalid email -> localized email error (kk)', st2.includes(exp2b) && !posted, `status="${st2}"`);

  // TC-11 / FR-12: unknown URL -> 404 page with link home
  const r404 = await p.goto(`${base}/ru/does-not-exist.html`);
  const has404 = (await p.locator('h1').innerText()).length > 0 && (await p.locator('main a[href$="index.html"]').count()) > 0;
  rec('TC-11', 'FR-12 unknown URL returns 404 page with a link home', r404.status() === 404 && has404, `status ${r404.status()} lang=${await p.getAttribute('html', 'lang')}`);

  // TC-18 / NFR-08: works without JavaScript (nav + language links visible, form posts natively)
  const nojs = await b.newContext({ javaScriptEnabled: false, viewport: { width: 375, height: 800 } });
  // Free hosts (InfinityFree) put a JavaScript cookie check in front of the site; reuse that cookie like a returning visitor.
  await nojs.addCookies(await ctx.cookies());
  const q = await nojs.newPage();
  await q.goto(`${base}/en/contact.html`);
  const navNoJs = await q.locator('#site-nav a').last().isVisible();
  const langNoJs = await q.locator('.lang-switch a').count();
  const action = await q.getAttribute('form', 'action'); const method = await q.getAttribute('form', 'method');
  rec('TC-18', 'NFR-08 without JS: menu links visible, language links present, form posts to /contact.php', navNoJs && langNoJs === 3 && /(^\/|^\.\.\/)contact\.php$/.test(action) && method === 'post', `nav:${navNoJs} lang:${langNoJs} ${method} ${action}`);
  await nojs.close();

  // TC-20 root redirect picks a language
  const r = await b.newContext({ locale: 'ru-RU' }); const rp = await r.newPage();
  await rp.goto(`${base}/`); await rp.waitForTimeout(800);
  rec('TC-20', 'Root / redirects to the browser language (ru-RU -> /ru/)', rp.url().includes('/ru/'), rp.url());
  await r.close();

  rec('TC-21', 'No JavaScript errors and no failed requests (except the intentional 404 test)', errors.length === 0, errors.slice(0, 3).join(' | '));
  fs.writeFileSync(out, JSON.stringify({ base, date: new Date().toISOString(), results }, null, 2));
  console.log(`\n${results.filter((x) => x.pass).length}/${results.length} passed`);
  await b.close();
})().catch((e) => { console.error(e); process.exit(1); });
