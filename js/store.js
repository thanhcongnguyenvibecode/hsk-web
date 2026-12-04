const LOCAL_KEY = 'hsk-srs-v1';
const ACCOUNT_KEY = LOCAL_KEY + ':account';

const defaults = () => ({
  program: 'hsk2',
  levels: [1, 2, 3, 4],
  newPerDay: 15,
  modes: { see: true, write: true, listen: true, mean: true },
  rate: 0.9
});

export let S = Object.create(null);
export let cfg = defaults();
export let meta = { days: {} };
export const dirty = new Set();
let uid = null;
let onChange = () => {};

const storageKey = () => uid ? LOCAL_KEY + ':' + uid : LOCAL_KEY;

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
  cfg = Object.assign(defaults(), saved?.cfg);
  meta = { days: {}, ...saved?.meta };
}

export function loadLocal() {
  try {
    uid = localStorage.getItem(ACCOUNT_KEY);
  } catch {}
  readLocal();
}

export function saveLocal() {
  try {
    localStorage.setItem(storageKey(), JSON.stringify({ S, cfg, meta }));
    return true;
  } catch {
    return false;
  }
}

export function useAccount(nextUid) {
  if (uid === nextUid) return false;
  const guest = uid ? null : { S, cfg, meta };
  uid = nextUid;
  dirty.clear();
  readLocal();

  if (guest && uid) {
    mergeCards(guest.S);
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

export function mergeCards(remote) {
  let changed = false;
  for (const [word, card] of Object.entries(remote || {})) {
    if (Array.isArray(card) && newerCard(card, S[word])) {
      S[word] = card;
      changed = true;
    }
  }
  return changed;
}

const dayTotal = day => day.r + day.n;

export function mergeMeta(remote) {
  if (!remote) return false;
  let cfgChanged = false;
  if (remote.cfg && remote.t > (meta.t || 0)) {
    const previous = JSON.stringify(cfg);
    Object.assign(cfg, remote.cfg);
    meta.t = remote.t;
    cfgChanged = JSON.stringify(cfg) !== previous;
  }
  for (const [day, value] of Object.entries(remote.meta?.days || {})) {
    const local = meta.days[day];
    if (!local || dayTotal(value) > dayTotal(local)) meta.days[day] = value;
  }
  return cfgChanged;
}

export function hasNewerMeta(remote) {
  if ((meta.t || 0) > (remote?.t || 0)) return true;
  return Object.entries(meta.days).some(([day, value]) => {
    const other = remote?.meta?.days?.[day];
    return !other || dayTotal(value) > dayTotal(other);
  });
}
