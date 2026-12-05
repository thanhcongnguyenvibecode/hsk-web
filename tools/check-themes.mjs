// Run: node tools/check-themes.mjs [absolute/path/to/playwright]
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { createServer } from 'node:http';
import { readFile, readdir, mkdir } from 'node:fs/promises';
import { resolve, extname, sep } from 'node:path';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { chromium } = require(process.argv[2] || 'playwright');
const root = resolve(import.meta.dirname, '..');
const output = resolve(root, 'tools/.cache/r3-themes');
await mkdir(output, { recursive: true });
async function scripts(dir) {
  const result = [];
  for (const file of await readdir(resolve(root, dir), { withFileTypes: true })) {
    if (file.name === '.cache') continue;
    const name = dir ? dir + '/' + file.name : file.name;
    if (file.isDirectory()) result.push(...await scripts(name));
    else if (/\.m?js$/.test(name)) result.push(name);
  }
  return result;
}
const sources = ['sw.js', ...await scripts('js'), ...await scripts('views'), ...await scripts('tools')];
for (const source of sources) execFileSync(process.execPath, ['--check', source], { cwd: root });
console.log('node --check passed: ' + sources.length + ' files');
const server = createServer(async (req, res) => {
  try {
    const name = decodeURIComponent(new URL(req.url, 'http://localhost').pathname).slice(1) || 'index.html';
    const file = resolve(root, name);
    if (!file.startsWith(root + sep)) return res.writeHead(403).end();
    const body = name === 'js/firebase-config.js' ? 'export const firebaseConfig = null;' : await readFile(file);
    res.setHeader('Content-Type', ({ '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml' })[extname(file)] || 'application/octet-stream');
    res.end(body);
  } catch { res.writeHead(404).end(); }
});
await new Promise(done => server.listen(0, '127.0.0.1', done));
const base = 'http://127.0.0.1:' + server.address().port;
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true });
const errors = [];
async function open(width = 1280, theme = 'son', options = {}) {
  const context = await browser.newContext({ viewport: { width, height: 900 }, colorScheme: theme === 'toi' ? 'dark' : 'light', serviceWorkers: 'block', ...options });
  await context.addInitScript(theme => localStorage.setItem('hsk-theme', theme), theme);
  await context.addInitScript(() => { Math.random = () => .25; });
  await context.route('https://fonts.**/**', route => route.abort());
  const page = await context.newPage();
  page.on('pageerror', error => errors.push(error.message));
  await page.goto(base);
  await page.waitForSelector('#home-grammar-nums b');
  return { context, page };
}
async function navigate(page, hash) {
  await page.evaluate(hash => { location.hash = hash; }, hash);
  await page.waitForFunction(hash => {
    const ids = { 'tong-quan': 'home', hoc: 'learn', 'ngu-phap': 'grammar', 'luyen-cau': 'practice', 'tu-dien': 'dict', 'cai-dat': 'set', 'khoi-phuc': 'restore' };
    return !document.querySelector('#v-' + ids[hash]).hidden;
  }, hash);
}
async function capture(page, name) {
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false, name + ': horizontal overflow');
  await page.screenshot({ path: resolve(output, name + '.png'), fullPage: true, animations: 'disabled' });
}
async function backdrop(page, selector) { return page.locator(selector).first().evaluate(node => getComputedStyle(node).backdropFilter); }
try {
  for (const width of [390, 1280]) for (const theme of ['son', 'toi', 'hong', 'bac-ha']) {
    const { context, page } = await open(width, theme);
    const label = width + '-' + theme;
    assert.equal(await page.evaluate(() => document.documentElement.dataset.theme), theme);
    await capture(page, label + '-home');
    const refracted = page.locator('[data-glass-refract]');
    if (width === 390) {
      assert.equal(await refracted.count(), 0);
      const spacing = await page.locator('.tabs').evaluate(node => {
        const rect = node.getBoundingClientRect();
        return { left:rect.left, right:innerWidth-rect.right, bottom:innerHeight-rect.bottom, height:rect.height, padding:parseFloat(getComputedStyle(document.querySelector('main')).paddingBottom) };
      });
      assert.ok(spacing.left >= 12 && spacing.right >= 12 && spacing.bottom >= 12);
      assert.ok(spacing.padding >= spacing.height + spacing.bottom + 12);
    }
    else {
      await page.waitForFunction(() => document.querySelectorAll('.glass-filters filter').length === 4);
      assert.ok(await refracted.count() <= 6);
      assert.match(await backdrop(page, '.home-card'), /url\(/);
      const positions = await page.locator('.home-card').evaluateAll(nodes => nodes.slice(0, 2).map(node => [...node.querySelectorAll('.home-nums,.home-actions,.drawer')].map(el => el.getBoundingClientRect().top)));
      assert.deepEqual(positions[0], positions[1], 'home subgrid alignment');
    }
    const primary = await page.locator('.home-card .pri').first().evaluate(node => getComputedStyle(node).backgroundColor);
    assert.notEqual(primary, 'rgba(0, 0, 0, 0)', 'primary fill must paint');
    await page.locator('#account-button').click();
    await capture(page, label + '-account');
    assert.ok(await page.locator('#account-settings').evaluate(node => {
      const b = node.getBoundingClientRect();
      return node.contains(document.elementFromPoint(b.left+b.width/2,b.top+b.height/2));
    }), 'account menu paints above cards');
    await page.keyboard.press('Escape');
    await navigate(page, 'hoc');
    await page.waitForSelector('[data-flip]');
    await capture(page, label + '-learn-front');
    await page.locator('[data-flip]').click();
    await page.waitForSelector('#learn-examples .sentence-example');
    await capture(page, label + '-learn-back');
    await page.locator('.sentence-token').first().click();
    await page.waitForSelector('#word-popover[open]');
    await capture(page, label + '-word');
    await page.keyboard.press('Escape');
    await navigate(page, 'ngu-phap');
    await page.waitForSelector('.grammar-row');
    assert.equal(await backdrop(page, '.grammar-row'), 'none');
    await capture(page, label + '-grammar-list');
    await page.locator('#grammar-start').click();
    await page.waitForSelector('#grammar-panel:not([hidden])');
    await capture(page, label + '-grammar-review');
    await navigate(page, 'luyen-cau');
    await page.locator('#practice-card [data-action="start"]').click();
    await page.waitForSelector('#practice-card [data-action="check"]');
    // Re-play the deterministic first question to cover both feedback states.
    async function answerFirst() {
      if (await page.locator('#practice-card [data-choice]').count()) await page.locator('#practice-card [data-choice]').first().click();
      else await page.locator('#practice-card .sentence-chips:not(.placed) [data-chip]').first().click();
      await page.locator('#practice-card [data-action="check"]').click();
    }
    await answerFirst();
    const wasRight = await page.locator('#practice-card .verdict.ok').count() > 0;
    await capture(page, label + (wasRight ? '-practice-right' : '-practice-wrong'));
    const rightOption = page.locator('#practice-card .opt.right');
    const correct = await rightOption.count() ? await rightOption.textContent() : null;
    await page.evaluate(async () => { (await import('/views/practice/practice.js')).resetPractice(); });
    await page.locator('#practice-card [data-action="start"]').click();
    await page.waitForSelector('#practice-card [data-action="check"]');
    if (correct) {
      const choices = page.locator('#practice-card [data-choice]');
      const texts = await choices.allTextContents();
      const index = texts.findIndex(text => wasRight ? text !== correct : text === correct);
      assert.ok(index >= 0, 'same deterministic practice item');
      await choices.nth(index).click();
    } else {
      const count = await page.locator('#practice-card [data-chip]').count();
      for (let i = 0; i < count; i++) await page.locator('#practice-card .sentence-chips:not(.placed) [data-chip="' + i + '"]').click();
    }
    await page.locator('#practice-card [data-action="check"]').click();
    await page.waitForSelector('#practice-card .verdict.' + (wasRight ? 'no' : 'ok'));
    await capture(page, label + (wasRight ? '-practice-wrong' : '-practice-right'));
    await navigate(page, 'tu-dien');
    await page.locator('#q').fill('你');
    await page.waitForFunction(() => document.querySelector('#dbody').textContent.includes('你') && document.querySelectorAll('#dbody tr').length < 300);
    assert.equal(await backdrop(page, '.dict-row'), 'none');
    await capture(page, label + '-dictionary');
    await navigate(page, 'cai-dat');
    await capture(page, label + '-settings');
    assert.equal(await page.locator('input[name="hsk-theme"]:checked').inputValue(), theme);
    const first = page.locator('input[name="hsk-theme"][value="son"]');
    await first.check();
    const stamp = await page.evaluate(async () => (await import('/js/store.js')).meta.t || 0);
    await first.focus();
    await page.keyboard.press('ArrowDown');
    assert.equal(await page.locator('input[name="hsk-theme"]:checked').inputValue(), 'toi');
    assert.equal(await page.evaluate(() => document.documentElement.dataset.theme), 'toi');
    assert.ok(await page.evaluate(async () => (await import('/js/store.js')).meta.t) > stamp);
    await page.locator('input[name="hsk-theme"][value="' + theme + '"]').check();
    await page.reload();
    await page.waitForSelector('input[name="hsk-theme"]:checked');
    assert.equal(await page.evaluate(() => document.documentElement.dataset.theme), theme);
    await navigate(page, 'khoi-phuc');
    await page.waitForSelector('.restore-tile');
    assert.equal(await backdrop(page, '.restore-tile'), 'none');
    await capture(page, label + '-restore');
    // Seed only the disposable browser context with due words and write mode.
    await page.evaluate(async () => {
      const { cfg, S } = await import('/js/store.js');
      const { loadedLevel } = await import('/js/data.js');
      const { today } = await import('/js/srs.js');
      for (const word of loadedLevel(1, cfg.program).slice(0, 5)) S[word.w] = [today() - 1, 1, 250, 1, 0, 0];
      cfg.modes = { write: true };
      const { startSession } = await import('/views/learn/learn.js');
      await startSession();
    });
    await navigate(page, 'hoc');
    await page.waitForSelector('#wi');
    await page.locator('#wi').fill('你好');
    await capture(page, label + '-write');
    await page.locator('#wf').evaluate(node => node.requestSubmit());
    await page.waitForSelector('.verdict');
    await capture(page, label + '-write-feedback');
    await context.close();
    console.log('Screen matrix passed: ' + label);
  }

  // Auto follows the live OS; explicit themes ignore OS changes. Theme edits must not reset learning.
  const live = await open();
  await navigate(live.page, 'hoc');
  await live.page.locator('[data-flip]').click();
  await live.page.waitForSelector('#learn-examples .sentence-example');
  const card = await live.page.locator('#card').textContent();
  await navigate(live.page, 'cai-dat');
  await live.page.locator('input[value="tu-dong"][name="hsk-theme"]').check();
  assert.equal(await live.page.evaluate(() => document.documentElement.dataset.theme), 'son');
  const stamp = await live.page.evaluate(async () => (await import('/js/store.js')).meta.t);
  await live.page.emulateMedia({ colorScheme: 'dark' });
  await live.page.waitForFunction(() => document.documentElement.dataset.theme === 'toi');
  assert.equal(await live.page.locator('meta[name="theme-color"]').getAttribute('content'), '#000000');
  assert.equal(await live.page.locator('input[name="hsk-theme"]:checked').inputValue(), 'tu-dong');
  assert.equal(await live.page.evaluate(async () => (await import('/js/store.js')).meta.t), stamp);
  await live.page.emulateMedia({ colorScheme: 'light' });
  await live.page.waitForFunction(() => document.documentElement.dataset.theme === 'son');
  await live.page.locator('input[value="hong"][name="hsk-theme"]').check();
  await live.page.emulateMedia({ colorScheme: 'dark' });
  assert.equal(await live.page.evaluate(() => document.documentElement.dataset.theme), 'hong');
  await navigate(live.page, 'hoc');
  assert.equal(await live.page.locator('#card').textContent(), card, 'theme changes preserve flipped card/session');
  await live.page.evaluate(async () => {
    const { mergeMeta, meta } = await import('/js/store.js');
    mergeMeta({ cfg: { theme: 'bac-ha' }, t: meta.t + 1 });
    (await import('/views/settings/settings.js')).renderSettings();
  });
  assert.equal(await live.page.evaluate(() => document.documentElement.dataset.theme), 'bac-ha');
  assert.equal(await live.page.evaluate(() => localStorage.getItem('hsk-theme')), 'bac-ha');
  await live.context.close();
  const blocked = await browser.newContext({ serviceWorkers: 'block' });
  await blocked.addInitScript(() => {
    Storage.prototype.getItem = Storage.prototype.setItem = () => { throw Error('blocked'); };
  });
  const denied = await blocked.newPage();
  denied.on('pageerror', e => errors.push(e.message));
  await denied.goto(base + '/#cai-dat');
  await denied.waitForSelector('input[name="hsk-theme"]:checked');
  await denied.locator('input[value="hong"][name="hsk-theme"]').check();
  assert.equal(await denied.evaluate(() => document.documentElement.dataset.theme), 'hong');
  await blocked.close();
  const offline = await browser.newContext();
  const cached = await offline.newPage();
  cached.on('pageerror', e => errors.push(e.message));
  await cached.goto(base + '/#cai-dat');
  await cached.waitForSelector('input[name="hsk-theme"]:checked');
  await cached.locator('input[value="bac-ha"][name="hsk-theme"]').check();
  await cached.evaluate(async () => { await navigator.serviceWorker.ready; });
  await cached.waitForFunction(() => navigator.serviceWorker.controller);
  const precached = await cached.evaluate(async () => {
    const { CACHE_NAME } = await import('/js/cache.js');
    return (await (await caches.open(CACHE_NAME)).keys()).map(r => new URL(r.url).pathname);
  });
  assert.ok(precached.includes('/js/theme.js'));
  await offline.setOffline(true);
  for (const hash of ['tong-quan','hoc','ngu-phap','luyen-cau','tu-dien','cai-dat','khoi-phuc']) {
    await cached.goto(base + '/#' + hash);
    await cached.waitForFunction(() => !document.querySelector('main').hasAttribute('aria-busy'));
    await cached.waitForFunction(() => document.querySelector('input[name="hsk-theme"]:checked'));
    assert.equal(await cached.evaluate(() => document.documentElement.dataset.theme), 'bac-ha');
    assert.equal(await cached.locator('[role="alert"]').count(), 0);
  }
  await offline.close();
  console.log('Live OS changes, explicit overrides, session preservation, synced cfg, blocked storage and v10 offline reloads passed.');

  const { context, page } = await open();
  await page.waitForSelector('[data-glass-refract]');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.waitForFunction(() => !document.querySelector('[data-glass-refract]'));
  assert.match(await backdrop(page, '.card'), /blur/);
  const button = page.locator('#home-words-go');
  await button.hover();
  await page.mouse.down();
  assert.equal(await button.evaluate(node => getComputedStyle(node).transform), 'none', 'reduced motion disables press scaling');
  await page.mouse.up();
  await page.emulateMedia({ reducedMotion: 'no-preference', forcedColors: 'active' });
  await page.waitForFunction(() => !document.querySelector('[data-glass-refract]'));
  assert.equal(await backdrop(page, '.card'), 'none');
  assert.equal(await page.locator('.card').first().evaluate(node => getComputedStyle(node).borderTopStyle), 'solid');
  await capture(page, 'forced-colors');
  await page.emulateMedia({ forcedColors: 'none' });
  const session = await context.newCDPSession(page);
  await session.send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-transparency', value: 'reduce' }] });
  await page.waitForFunction(() => !document.querySelector('[data-glass-refract]'));
  assert.equal(await backdrop(page, '.card'), 'none');
  assert.match(await page.locator('.card').first().evaluate(node => getComputedStyle(node).backgroundColor), /^rgb\(/);
  await capture(page, 'reduced-transparency');
  await context.close();
  assert.deepEqual(errors, []);
  console.log('Accessibility guards, list performance and browser errors passed. Screenshots: ' + output);
} finally {
  await browser.close();
  await new Promise(done => server.close(done));
}
