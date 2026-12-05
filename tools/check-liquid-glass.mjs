// Run: node tools/check-liquid-glass.mjs [absolute/path/to/playwright]
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { createServer } from 'node:http';
import { readFile, readdir, mkdir } from 'node:fs/promises';
import { resolve, extname, sep } from 'node:path';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { chromium } = require(process.argv[2] || 'playwright');
const root = resolve(import.meta.dirname, '..');
const output = resolve(root, 'tools/.cache/r2-liquid-glass');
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
async function open(width = 1280, theme = 'light', options = {}) {
  const context = await browser.newContext({ viewport: { width, height: 900 }, colorScheme: theme, serviceWorkers: 'block', ...options });
  await context.addInitScript(theme => localStorage.setItem('hsk-theme', theme === 'dark' ? 'toi' : 'son'), theme);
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
  await page.screenshot({ path: resolve(output, name + '.png'), fullPage: true });
}
async function backdrop(page, selector) { return page.locator(selector).first().evaluate(node => getComputedStyle(node).backdropFilter); }
try {
  for (const width of [390, 1280]) for (const theme of ['light', 'dark']) {
    const { context, page } = await open(width, theme);
    const label = width + '-' + theme;
    await capture(page, label + '-home');
    const refracted = page.locator('[data-glass-refract]');
    if (width === 390) assert.equal(await refracted.count(), 0);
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
    await capture(page, label + '-practice');
    await navigate(page, 'tu-dien');
    await page.locator('#q').fill('你');
    await page.waitForFunction(() => document.querySelector('#dbody').textContent.includes('你') && document.querySelectorAll('#dbody tr').length < 300);
    assert.equal(await backdrop(page, '.dict-row'), 'none');
    await capture(page, label + '-dictionary');
    await navigate(page, 'cai-dat');
    await capture(page, label + '-settings');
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
  const { context, page } = await open();
  await page.waitForSelector('[data-glass-refract]');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.waitForFunction(() => !document.querySelector('[data-glass-refract]'));
  assert.match(await backdrop(page, '.card'), /blur/);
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
