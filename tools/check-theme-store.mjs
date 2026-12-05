// Run: node tools/check-theme-store.mjs
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { runInNewContext } from 'node:vm';
import { THEMES, readTheme } from '../js/theme.js';
import { cfg, meta, dirty, loadLocal, saveLocal, mergeMeta, useAccount, markDirty } from '../js/store.js';
const storage = new Map();
globalThis.localStorage = {
 getItem: key => storage.get(key) ?? null,
 setItem: (key, value) => storage.set(key, value),
 removeItem: key => storage.delete(key)
};
assert.equal(readTheme(), 'son');
localStorage.setItem('hsk-theme', 'hong');
loadLocal();
assert.equal(cfg.theme, 'hong', 'fast preference migrates into old cfg');
cfg.theme = 'bac-ha'; meta.t = 10; markDirty('meta');
assert.ok(dirty.has('meta'));
localStorage.setItem('hsk-theme', 'toi');
loadLocal();
assert.equal(cfg.theme, 'bac-ha', 'saved cfg wins over fast preference');
assert.equal(mergeMeta({cfg:{theme:'son'},t:9}), false, 'stale remote loses');
assert.equal(mergeMeta({cfg:{theme:'toi'},t:11}), true);
assert.equal(cfg.theme, 'toi');
mergeMeta({cfg:{rate:.7},t:12});
assert.equal(cfg.theme, 'toi', 'old remote cfg preserves theme');
mergeMeta({cfg:{theme:'invalid'},t:13});
assert.equal(cfg.theme, 'toi', 'invalid remote theme rejected');
saveLocal();
useAccount('theme-account');
assert.equal(cfg.theme, 'toi', 'guest preference migrates with timestamp');
cfg.theme = 'hong'; meta.t = 14; saveLocal();
useAccount(null);
useAccount('theme-account');
assert.equal(cfg.theme, 'hong', 'account-specific preference restored');
const html = await readFile(new URL('../index.html', import.meta.url), 'utf8');
const inline = html.match(/<script>\s*([\s\S]*?)<\/script>/)[1];
assert.ok(html.indexOf('<script>') < html.indexOf('./css/tokens.css'));
for (const theme of [...THEMES, 'invalid', null]) for (const dark of [false,true]) {
 const dataset = {}, bar = {};
 runInNewContext(inline, {localStorage:{getItem:()=>theme},matchMedia:()=>({matches:dark}),document:{documentElement:{dataset},querySelector:()=>bar}});
 const selected = THEMES.includes(theme) ? theme : 'son';
 assert.equal(dataset.themePreference, selected);
 assert.equal(dataset.theme, selected === 'tu-dong' ? dark ? 'toi' : 'son' : selected);
 assert.match(bar.content, /^#[0-9a-f]{6}$/);
}
const dataset = {};
runInNewContext(inline,{localStorage:{getItem(){throw Error('blocked')}},document:{documentElement:{dataset},querySelector:()=>({})}});
assert.equal(dataset.theme, 'son');
globalThis.localStorage = {getItem(){throw Error('blocked')}};
assert.equal(readTheme(), 'son');
console.log('Theme storage, legacy/invalid settings, account migration, timestamp merges, before-paint and blocked-storage checks passed.');
