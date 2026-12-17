import { CACHE_NAME, DATA_VERSION } from './cache.js';
import { hanziByLevel } from './word-levels.js';

// HSK 3.0 word lists (data/hsk3/): levels 1–6, and 7 for the combined levels 7–9.
export const PROGRAM = 'hsk3';
export const LEVELS = [1, 2, 3, 4, 5, 6, 7];
export const levelName = level => level === 7 ? '7–9' : String(level);
const index = new Map();
const loaded = new Map();
const pending = new Map();
hanziByLevel.forEach((words, i) => {
  for (const word of words) index.set(word, i + 1);
});

export const levelOf = word => index.get(word);
export const levelSize = level => hanziByLevel[level - 1].length;
// The program argument is kept for callers that still pass cfg.program; only HSK 3.0 data is published.
export const loadedLevel = level => loaded.get(PROGRAM + '/' + level);
export const hasLevel = level => loaded.has(PROGRAM + '/' + level);
export const strip = text => text.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/đ/g, 'd');

export async function fetchData(path) {
  const url = new URL('../data/' + path, import.meta.url);
  url.searchParams.set('v', DATA_VERSION);
  // On the first visit the worker may not yet control this page.
  const firstVisit = navigator.serviceWorker && !navigator.serviceWorker.controller && 'caches' in globalThis;
  const response = await fetch(url);
  if (!response.ok) throw new Error('Không tải được dữ liệu.');
  const copy = firstVisit ? response.clone() : null;
  const rows = await response.json();
  if (copy) {
    navigator.serviceWorker.ready.then(async () => {
      const cache = await caches.open(CACHE_NAME);
      await cache.put(url, copy);
    }).catch(() => {});
  }
  return rows;
}

async function fetchLevel(key) {
  const rows = await fetchData(key + '.json');
  return rows.map(([w, p, l, v, h]) => ({
    w, p, l, v, h,
    k: strip(p).replace(/\s/g, ''),
    sv: strip(h + ' ' + v)
  }));
}

function loadLevel(level) {
  const key = PROGRAM + '/' + level;
  if (loaded.has(key)) return loaded.get(key);
  if (!pending.has(key)) {
    const task = fetchLevel(key).then(words => {
      loaded.set(key, words);
      return words;
    }).finally(() => pending.delete(key));
    pending.set(key, task);
  }
  return pending.get(key);
}

export async function loadLevels(levels) {
  const ordered = [...levels].sort((a, b) => a - b);
  return (await Promise.all(ordered.map(level => loadLevel(level)))).flat();
}
