import { readTheme, validTheme } from './theme.js';

const LOCAL_KEY = 'hsk-srs-v1';
const ACCOUNT_KEY = LOCAL_KEY + ':account';

const defaults = () => ({
  program: 'hsk2',
  theme: readTheme(),
  levels: [1, 2, 3, 4],
  newPerDay: 15,
  dialogueNewPerDay: 1,
  practicePerDay: 1,
  modes: { see: true, write: true, listen: true, mean: true },
  rate: 0.9
});

export let S = Object.create(null);
export let G = Object.create(null);
export let X = { words: Object.create(null), cards: Object.create(null) };
export let D = { lessons: Object.create(null), cards: Object.create(null) };
export let wordTaps = 0;
export let grammarDay = { day: 0, n: 0 };
let grammarNewPerDay;
export let cfg = defaults();
export let meta = { days: {} };
export const dirty = new Set();
let uid = null;
let onChange = () => {};

const storageKey = () => uid ? LOCAL_KEY + ':' + uid : LOCAL_KEY;
const validGrammarLimit = n => Number.isInteger(n) && n >= 0 && n <= 10;

export const grammarLimit = () => grammarNewPerDay ?? 3;

export function setGrammarLimit(n) {
  if (!validGrammarLimit(n)) return;
  grammarNewPerDay = n;
  saveLocal();
}

export function autoplayExamples() {
  try { return localStorage.getItem(storageKey() + ':example-autoplay') === 'true'; }
  catch { return false; }
}

export function setAutoplayExamples(enabled) {
  try { localStorage.setItem(storageKey() + ':example-autoplay', String(enabled)); }
  catch {}
}

function readLocal() {
  let saved;
  try {
    saved = JSON.parse(localStorage.getItem(storageKey()) || 'null');
  } catch {}
  S = Object.assign(Object.create(null), saved?.S);
  G = Object.assign(Object.create(null), saved?.G);
  X = {
    words: Object.assign(Object.create(null), saved?.X?.words),
    cards: Object.assign(Object.create(null), saved?.X?.cards)
  };
  D = { lessons: Object.create(null), cards: Object.create(null) };
  mergeDialogue(saved?.D);
  wordTaps = saved?.wordTaps ?? 0;
  grammarDay = saved?.grammarDay ?? { day: 0, n: 0 };
  grammarNewPerDay = validGrammarLimit(saved?.grammarNewPerDay) ? saved.grammarNewPerDay : undefined;
  cfg = Object.assign(defaults(), saved?.cfg);
  if (!validTheme(cfg.theme)) cfg.theme = readTheme();
  meta = { days: {}, ...saved?.meta };
  migrateDialogue();
}

function migrateDialogue() {
  try {
    const legacy = localStorage.getItem('hsk-dialogue');
    if (legacy === null) return;
    let lessons;
    try { lessons = JSON.parse(legacy); } catch {}
    mergeDialogue({ lessons });
    markDirty('D');
    if (saveLocal()) localStorage.removeItem('hsk-dialogue');
  } catch {}
}

export function loadLocal() {
  try {
    uid = localStorage.getItem(ACCOUNT_KEY);
  } catch {}
  readLocal();
}

export function saveLocal() {
  try {
    localStorage.setItem(storageKey(), JSON.stringify({ S, G, X, D, cfg, meta, grammarDay, grammarNewPerDay, wordTaps }));
    return true;
  } catch {
    return false;
  }
}

export function useAccount(nextUid) {
  if (uid === nextUid) return false;
  const guest = uid ? null : { S, G, X, D, cfg, meta, grammarDay, grammarNewPerDay, wordTaps };
  uid = nextUid;
  dirty.clear();
  readLocal();

  if (guest && uid) {
    mergeCards(guest.S);
    mergeCards(guest.G, G);
    mergeWordBook(guest.X);
    if (mergeDialogue(guest.D)) dirty.add('D');
    wordTaps = Math.max(wordTaps, guest.wordTaps);
    mergeGrammarDay(guest.grammarDay);
    grammarNewPerDay ??= guest.grammarNewPerDay;
    mergeMeta({ cfg: guest.cfg, meta: guest.meta, t: guest.meta.t });
  }
  const saved = saveLocal();
  try {
    if (uid) {
      localStorage.setItem(ACCOUNT_KEY, uid);
      if (guest && saved) localStorage.removeItem(LOCAL_KEY);
    } else {
      localStorage.removeItem(ACCOUNT_KEY);
    }
  } catch {}
  return true;
}

export function onLocalChange(listener) {
  onChange = listener;
}

export function markDirty(...keys) {
  for (const key of keys) dirty.add(key);
  saveLocal();
  onChange();
}

export function newerCard(card, other) {
  return !Array.isArray(other) || card[5] > other[5] || (card[5] === other[5] && card[3] > other[3]);
}

export function mergeCards(remote, cards = S) {
  let changed = false;
  for (const [id, card] of Object.entries(remote || {})) {
    if (Array.isArray(card) && newerCard(card, cards[id])) {
      cards[id] = card;
      changed = true;
    }
  }
  return changed;
}

export function mergeDialogue(remote, target = D) {
  let changed = mergeCards(remote?.cards, target.cards);
  for (const [id, entry] of Object.entries(remote?.lessons || {})) {
    if (!/^[a-z0-9-]+$/.test(id) || !Number.isInteger(entry?.step) || entry.step < 0 || entry.step > 4
        || !Number.isFinite(entry.ts) || entry.ts < 0) continue;
    const other = target.lessons[id];
    if (!other || entry.ts > other.ts || (entry.ts === other.ts && entry.step > other.step)) {
      target.lessons[id] = { step: entry.step, ts: entry.ts };
      changed = true;
    }
  }
  return changed;
}

export function countWordTap() {
  if (wordTaps < 3) {
    wordTaps++;
    saveLocal();
  }
  return wordTaps;
}

export function newerWord(word, other) {
  return !other || word.ts > other.ts || (word.ts === other.ts && word.del && !other.del);
}

export function mergeWordBook(remote, book = X) {
  let changed = mergeCards(remote?.cards, book.cards);
  for (const [id, word] of Object.entries(remote?.words || {})) {
    if (newerWord(word, book.words[id])) {
      book.words[id] = word;
      changed = true;
    }
  }
  return changed;
}

export function mergeGrammarDay(value) {
  if (!Number.isInteger(value?.day) || !Number.isInteger(value?.n) || value.n < 0) return;
  if (value.day > grammarDay.day || (value.day === grammarDay.day && value.n > grammarDay.n)) {
    grammarDay = { day: value.day, n: value.n };
  }
}

const dayTotal = day => day.r + day.n;

export function mergeMeta(remote) {
  if (!remote) return false;
  let cfgChanged = false;
  if (remote.cfg && remote.t > (meta.t || 0)) {
    const previous = JSON.stringify(cfg);
    const theme = cfg.theme;
    Object.assign(cfg, remote.cfg);
    if (!validTheme(cfg.theme)) cfg.theme = theme;
    meta.t = remote.t;
    cfgChanged = JSON.stringify(cfg) !== previous;
  }
  for (const [day, value] of Object.entries(remote.meta?.days || {})) {
    const local = meta.days[day];
    // Practice counters (p: sentences, ps: finished sessions) only grow, so keep the larger on each side.
    const practice = ['p', 'ps'].map(key => [key, Math.max(local?.[key] || 0, value[key] || 0)]);
    if (!local || dayTotal(value) > dayTotal(local)) meta.days[day] = { ...value };
    for (const [key, n] of practice) if (n) meta.days[day][key] = n;
  }
  // Practice history: sentence id → time it was last answered; keep the later time on each side.
  for (const [id, ts] of Object.entries(remote.meta?.seen || {})) {
    if (Number.isFinite(ts) && ts > (meta.seen?.[id] || 0)) (meta.seen ||= {})[id] = ts;
  }
  return cfgChanged;
}

export function hasNewerMeta(remote) {
  if ((meta.t || 0) > (remote?.t || 0)) return true;
  const seen = remote?.meta?.seen || {};
  if (Object.entries(meta.seen || {}).some(([id, ts]) => ts > (seen[id] || 0))) return true;
  return Object.entries(meta.days).some(([day, value]) => {
    const other = remote?.meta?.days?.[day];
    return !other || dayTotal(value) > dayTotal(other) || (value.p || 0) > (other.p || 0) || (value.ps || 0) > (other.ps || 0);
  });
}
