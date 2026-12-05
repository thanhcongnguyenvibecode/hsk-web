// Run: node tools/check-account-menu.mjs [path/to/playwright/index.mjs]
// Playwright is a test tool only; the app has no runtime dependencies.
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { mkdir, readFile } from 'node:fs/promises';
import { resolve, extname, sep } from 'node:path';
import { pathToFileURL } from 'node:url';

const { chromium } = await import(process.argv[2] ? pathToFileURL(resolve(process.argv[2])).href : 'playwright');
const root = resolve(import.meta.dirname, '..');
const server = createServer(async (req, res) => {
  const pathname = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
  const file = resolve(root, '.' + (pathname === '/' ? '/index.html' : pathname));
  if (!file.startsWith(root + sep)) return res.writeHead(403).end();
  try {
    const data = await readFile(file);
    res.setHeader('Content-Type', ({ '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml' })[extname(file)] || 'application/octet-stream');
    res.end(data);
  } catch { res.writeHead(404).end(); }
});
await new Promise(done => server.listen(0, '127.0.0.1', done));
let browser;
try {
  browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true });
  const context = await browser.newContext({ serviceWorkers: 'block', viewport: { width: 360, height: 800 } });
  const page = await context.newPage();
  const screenshots = resolve(root, 'tools/.cache/ui-3-account-menu');
  await mkdir(screenshots, { recursive: true });
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.route('https://fonts.**/**', route => route.abort());
  await page.route('https://www.gstatic.com/firebasejs/**', route => {
    const name = new URL(route.request().url()).pathname.split('/').at(-1);
    const body = name === 'firebase-app.js' ? 'export const initializeApp = () => ({});'
      : name === 'firebase-auth.js' ? `
        const auth = { currentUser: null };
        let notify;
        export const getAuth = () => auth;
        export const onAuthStateChanged = (a, cb) => { notify = cb; cb(null); };
        export const getRedirectResult = async () => null;
        export class GoogleAuthProvider {}
        export const signInWithPopup = async () => {
          window.popupCalls = (window.popupCalls || 0) + 1;
          if (window.blockPopup) throw { code: 'auth/popup-blocked' };
          if (window.mobilePopupFailure) throw { code: 'auth/popup-closed-by-user' };
          auth.currentUser = { uid: 'ui-test', displayName: 'Nguyễn An', email: 'an@example.test', photoURL: '/test-avatar.svg' };
          await notify(auth.currentUser);
        };
        export const signInWithRedirect = async () => { window.redirectCalled = true; };
        export const signOut = async () => { auth.currentUser = null; await notify(null); };
      ` : `
        export const getFirestore = () => ({});
        export const doc = (...args) => args;
        export const getDocFromServer = async () => {
          while (!window.releaseSync) await new Promise(done => setTimeout(done, 20));
          return { exists: () => false, data: () => undefined };
        };
        export const setDoc = async () => {};
        export const runTransaction = async (db, cb) => cb({ get: async () => ({ data: () => undefined }), set: () => {} });
      `;
    return route.fulfill({ contentType: 'text/javascript', body });
  });
  await page.route('**/test-avatar.svg', route => route.fulfill({ contentType: 'image/svg+xml', body: '<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32"><rect width="32" height="32" fill="green"/></svg>' }));
  const base = `http://127.0.0.1:${server.address().port}`;
  await page.goto(base);
  await page.waitForFunction(() => !document.querySelector('#sign-in').disabled);
  const button = page.locator('#account-button');
  const menu = page.locator('#account-menu');
  const open = () => button.click();
  const check = async (fn, message) => assert.ok(await page.evaluate(fn), message);
  await open();
  await check(() => document.querySelector('#account-name').textContent === 'Chưa đăng nhập', 'Guest identity');
  assert.equal(await page.locator('#account-profile').isDisabled(), true);
  await check(() => {
    const menu = document.querySelector('#account-menu').getBoundingClientRect();
    const brand = document.querySelector('.brand').getBoundingClientRect();
    const button = document.querySelector('#account-button').getBoundingClientRect();
    return menu.left >= 0 && menu.right <= innerWidth && Math.abs(brand.y + brand.height / 2 - button.y - button.height / 2) < 1
      && getComputedStyle(document.querySelector('#account-button-name')).display === 'none';
  }, '360px menu and single header row');
  await page.screenshot({ path: resolve(screenshots, 'guest-360.png') });
  await page.keyboard.press('Escape');
  assert.equal(await menu.isHidden(), true);
  await check(() => document.activeElement.id === 'account-button', 'Escape returns focus');
  await page.keyboard.press('ArrowUp');
  await check(() => document.activeElement.id === 'account-settings', 'ArrowUp opens at last action');
  await page.keyboard.press('ArrowDown');
  await check(() => document.activeElement.id === 'sign-in', 'ArrowDown wraps to first action');
  await page.keyboard.press('Escape');
  await open();
  await page.keyboard.press('Tab');
  await check(() => document.activeElement.id === 'account-settings', 'Tab skips disabled profile');
  await page.keyboard.press('Tab');
  assert.equal(await menu.isHidden(), true);
  await open();
  await page.locator('.brand').click();
  assert.equal(await menu.isHidden(), true);
  await open();
  await page.locator('#account-settings').click();
  assert.equal(new URL(page.url()).hash, '#cai-dat');
  assert.equal(await page.locator('#v-set').isVisible(), true);
  await check(() => document.querySelector('#account-button').classList.contains('active'), 'Settings active');
  await page.goBack();
  await check(() => !document.querySelector('#v-home').hidden && !document.querySelector('#account-button').classList.contains('active'), 'Back navigation');
  await page.goForward();
  assert.equal(await page.locator('#v-set').isVisible(), true);
  await page.goto(base + '/#cai-dat');
  assert.equal(await page.locator('#v-set').isVisible(), true);
  await page.goto(base);
  await page.waitForFunction(() => !document.querySelector('#sign-in').disabled);
  await open();
  await page.locator('#sign-in').click();
  assert.equal(await menu.isHidden(), true);
  await page.waitForFunction(() => document.querySelector('#account-button').dataset.syncState === 'busy');
  await check(() => document.querySelector('#account-button').dataset.signedIn === 'true' && !document.querySelector('[data-home="sign-in"]'), 'Auth signal removes home nudge');
  await page.waitForFunction(() => document.querySelector('#account-button img')?.complete);
  await check(() => {
    const img = document.querySelector('#account-button img');
    return !img.hidden && img.referrerPolicy === 'no-referrer' && img.getBoundingClientRect().width === 32;
  }, 'Loaded Google avatar');
  await open();
  await check(() => document.querySelector('#account-name').textContent === 'Nguyễn An' && document.querySelector('#account-email').textContent === 'an@example.test', 'Signed-in identity');
  await page.screenshot({ path: resolve(screenshots, 'busy-360.png') });
  await page.evaluate(() => { window.releaseSync = true; });
  await page.waitForFunction(() => document.querySelector('#account-button').dataset.syncState === 'ok');
  await check(() => document.querySelector('#sync').classList.contains('ok') && document.querySelector('#syncTx').textContent === 'Đã đồng bộ', 'Both sync indicators update');
  await page.evaluate(async () => {
    const { updateAccountMenu } = await import('/js/account-menu.js');
    updateAccountMenu({ displayName: '  Émilie  ', email: 'long-email@example.test', photoURL: '/missing-avatar.png' });
  });
  await page.waitForFunction(() => document.querySelector('#account-button img')?.complete);
  await check(() => document.querySelector('#account-button img').hidden && document.querySelector('#account-button .account-avatar-fallback').textContent === 'É', 'Failed photo falls back to initial');
  await page.evaluate(async () => (await import('/js/account-menu.js')).updateAccountMenu({ email: 'email-only@example.test' }));
  await check(() => !document.querySelector('#account-button img') && document.querySelector('#account-button-name').textContent === 'email-only@example.test', 'Email and no-photo fallback');
  await page.setViewportSize({ width: 1000, height: 800 });
  await page.evaluate(() => { document.documentElement.dataset.theme = 'dark'; });
  await check(() => getComputedStyle(document.querySelector('#account-menu')).backgroundColor !== 'rgba(0, 0, 0, 0)' && getComputedStyle(document.querySelector('#account-button-name')).display !== 'none', 'Dark card and desktop name');
  await page.screenshot({ path: resolve(screenshots, 'dark-desktop.png') });
  await page.locator('#sign-out').click();
  await page.waitForFunction(() => document.querySelector('[data-home="sign-in"]'));
  assert.equal(await menu.isHidden(), true);
  await check(() => document.querySelector('#account-button .account-avatar-fallback svg') && document.querySelector('#sign-out').hidden, 'Sign-out restores guest icon and actions');
  await page.evaluate(() => { window.blockPopup = true; });
  await page.locator('[data-home="sign-in"]').click();
  await page.waitForFunction(() => window.redirectCalled);
  await page.evaluate(() => {
    window.redirectCalled = false;
    window.blockPopup = false;
    window.mobilePopupFailure = true;
    Object.defineProperty(navigator, 'userAgent', { value: 'Android', configurable: true });
  });
  await page.locator('[data-home="sign-in"]').click();
  await page.waitForFunction(() => window.redirectCalled);
  await page.route('**/js/firebase-config.js', route => route.fulfill({ contentType: 'text/javascript', body: 'export const firebaseConfig = null;' }));
  await page.goto(base);
  await open();
  assert.deepEqual(await menu.locator('button:visible').allTextContents(), ['Cài đặt']);
  await check(() => document.querySelector('#account-summary').hidden && document.querySelector('#syncTx').textContent === 'Chỉ lưu trên máy này', 'Firebase-off status');
  await page.locator('#account-settings').click();
  assert.equal(await page.locator('#v-set').isVisible(), true);
  assert.deepEqual(errors, [], 'No page errors');
  console.log('Account menu: guest, auth, avatar fallback, sync, keyboard, navigation, 360px, dark theme and Firebase-off checks passed.');
} finally {
  await browser?.close();
  await new Promise(done => server.close(done));
}
