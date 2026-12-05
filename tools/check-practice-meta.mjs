// Run with: node tools/check-practice-meta.mjs
import assert from 'node:assert/strict';
import { meta, dirty, loadLocal, markDirty, mergeMeta, hasNewerMeta, useAccount } from '../js/store.js';
import { today, streak, counts, grade } from '../js/srs.js';

const storage = new Map();
globalThis.localStorage = {
  getItem: key => storage.get(key) ?? null,
  setItem: (key, value) => storage.set(key, value),
  removeItem: key => storage.delete(key)
};
loadLocal();

// Old backups have no practice count; vocabulary progress still wins as before.
mergeMeta({ meta: { days: { 100: { r: 2, n: 1, ok: 2 } } } });
meta.days[100].p = 4;
const olderClient = { meta: { days: { 100: { r: 3, n: 1, ok: 3 } } } };
mergeMeta(olderClient);
assert.deepEqual(meta.days[100], { r: 3, n: 1, ok: 3, p: 4 });
assert.equal(olderClient.meta.days[100].p, undefined);
assert.equal(hasNewerMeta(olderClient), true);

// Practice merges independently, including when vocabulary totals tie or decrease.
mergeMeta({ meta: { days: { 100: { r: 1, n: 0, ok: 0, p: 7 } } } });
assert.deepEqual(meta.days[100], { r: 3, n: 1, ok: 3, p: 7 });
const same = { meta: { days: { 100: { ...meta.days[100] } } } };
assert.equal(hasNewerMeta(same), false);
mergeMeta({ meta: { days: { 100: { r: 3, n: 1, ok: 3, p: 8 } } } });
assert.equal(meta.days[100].p, 8);
assert.equal(hasNewerMeta(same), true);
markDirty('meta');
assert.equal(dirty.has('meta'), true);
loadLocal();
assert.equal(meta.days[100].p, 8);

// A practice-only day must not break yesterday's vocabulary streak or quota.
const d = today();
meta.days[d - 1] = { r: 1, n: 0, ok: 1 };
meta.days[d] = { r: 0, n: 0, ok: 0, p: 1 };
assert.equal(streak(), 1);
assert.equal(counts().done, 0);
grade('我', 2, true);
assert.equal(meta.days[d].p, 1);
assert.equal(meta.days[d].n, 1);
assert.equal(streak(), 2);

// Guest progress follows the existing account merge and survives a reload.
assert.equal(useAccount('test-account'), true);
assert.equal(meta.days[100].p, 8);
loadLocal();
assert.equal(meta.days[100].p, 8);
assert.equal(useAccount(null), true);
assert.equal(meta.days[100], undefined);
useAccount('test-account');
assert.equal(meta.days[100].p, 8);
console.log('Practice metadata: legacy merge, independent counters, persistence and accounts passed.');
