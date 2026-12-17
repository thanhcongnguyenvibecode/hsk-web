import { fetchData, levelOf } from './data.js';
import { S, X, cfg, meta, markDirty, newerCard } from './store.js';

// Levels whose words are reviewed: the enabled ones plus any level holding a learned word, so a word learned
// before the HSK 3.0 switch (which moved many words to other levels) keeps its reviews. New words come
// only from the enabled levels (cfg.levels).
export function reviewLevels() {
  const levels = new Set(cfg.levels);
  for (const word of Object.keys(S)) {
    const level = levelOf(word);
    if (level) levels.add(level);
  }
  return [...levels].sort((a, b) => a - b);
}

// Words learned under HSK 2.0 that HSK 3.0 dropped have no level any more. Runs after loading and after every
// pull, since a device still on the old version can sync them back into S.
// - Same word, other spelling (renamed.json: 玩 → 玩儿): the card moves to the HSK 3.0 word, keeping the newer card.
//   A copy that an earlier version put in the word book moves too, and leaves the book.
// - Otherwise the card moves to the word book (Sổ từ) so it keeps being reviewed. A word deleted from the book later
//   than its card's last change stays deleted.
export async function moveDroppedWords() {
  const orphans = Object.keys(S).filter(word => !levelOf(word));
  const [dropped, renamed] = await Promise.all([
    orphans.length ? fetchData('hsk3/dropped.json') : [],
    fetchData('hsk3/renamed.json').catch(() => ({}))
  ]);
  const rows = new Map(dropped.map(row => [row[0], row]));
  const keys = new Set();
  const adopt = (target, card) => {
    if (!card || !levelOf(target) || !newerCard(card, S[target])) return;
    S[target] = card;
    keys.add('L' + levelOf(target));
  };
  for (const word of orphans) {
    const card = S[word];
    if (!card) continue;
    if (Object.hasOwn(renamed, word)) {
      const target = renamed[word][0];
      adopt(target, card);
      delete S[word];
      if (levelOf(target)) keys.add('L' + levelOf(target)); // saves the removal even when the target card was newer
      continue;
    }
    const row = rows.get(word);
    if (!row) continue;
    delete S[word];
    keys.add('X');
    const saved = X.words[word];
    if (!saved || (saved.del && saved.ts < card[5])) X.words[word] = { p: row[1], v: row[2], ts: Math.max(card[5] || 0, (saved?.ts || 0) + 1) };
    if (!X.words[word].del && newerCard(card, X.cards[word])) X.cards[word] = card;
  }
  for (const [word, [target]] of Object.entries(renamed)) {
    const saved = X.words[word];
    if (!saved || saved.del) continue;
    adopt(target, X.cards[word]);
    X.words[word] = { del: true, ts: Math.max(Date.now(), saved.ts + 1) };
    keys.add('X');
  }
  // Words saved to the book under HSK 2.0 that HSK 3.0 now lists (鸟巢): one card per word, kept in the HSK level.
  // Grading always writes the level card, so a book copy would otherwise stay due forever.
  for (const [word, saved] of Object.entries(X.words)) {
    if (saved.del || !levelOf(word)) continue;
    adopt(word, X.cards[word]);
    X.words[word] = { del: true, ts: Math.max(Date.now(), (saved.ts || 0) + 1) };
    keys.add('X');
  }
  if (keys.size) markDirty(...keys);
  return keys.size > 0;
}

export const MODES = {
  see: 'Nhìn chữ, nhớ nghĩa',
  write: 'Đọc nghĩa, gõ chữ Hán',
  listen: 'Nghe, chọn chữ',
  mean: 'Nhìn chữ, chọn nghĩa'
};

export function today() {
  const d = new Date();
  return Math.floor((d.getTime() - d.getTimezoneOffset() * 60000) / 86400000);
}

export function stateOf(word) {
  const card = S[word];
  if (!card) return 'new';
  if (card[4] >= 3 && card[1] < 21) return 'bad';
  return card[1] >= 21 ? 'mat' : 'lrn';
}

export function grade(word, g, isNew) {
  const level = levelOf(word);
  if (!level && !savedWord(word)) return;
  const cards = level ? S : X.cards;
  cards[word] = gradedCard(cards[word], g, isNew);
  const d = today();
  const day = meta.days[d] || (meta.days[d] = { r: 0, n: 0, ok: 0 });
  if (isNew) day.n++;
  else day.r++;
  if (g > 0) day.ok++;
  meta.t = Date.now();
  markDirty(level ? 'L' + level : 'X', 'meta');
}

export function gradedCard(card, g, isNew = !card) {
  const d = today();
  let [, ivl, ease, reps, lap, ts] = card || [d, 0, 250, 0, 0, 0];
  if (isNew || !reps) {
    ivl = [0, 1, 3, 30][g];
  } else if (g === 0) {
    lap++;
    ease = Math.max(130, ease - 20);
    ivl = 1;
  } else if (g === 1) {
    ease = Math.max(130, ease - 15);
    ivl = Math.max(1, Math.round(ivl * 1.2));
  } else if (g === 2) {
    ivl = Math.max(ivl + 1, Math.round(ivl * ease / 100));
  } else {
    ease += 15;
    ivl = Math.max(ivl + 2, Math.round(ivl * ease / 100 * 1.3));
  }

  ivl = Math.min(ivl, 365);
  const due = d + (g === 0 ? 0 : ivl);
  return [due, ivl, ease, reps + 1, lap, Math.max(Date.now(), (ts || 0) + 1)];
}

export function counts(d = today()) {
  const enabled = new Set(reviewLevels());
  let due = 0;
  for (const [word, card] of Object.entries(S)) {
    if (enabled.has(levelOf(word)) && card[0] <= d) due++;
  }
  for (const [word, card] of Object.entries(X.cards)) {
    if (savedWord(word) && card[0] <= d) due++;
  }
  const day = meta.days[d] || { r: 0, n: 0 };
  return { due, newLeft: Math.max(0, cfg.newPerDay - day.n), done: day.r + day.n };
}

export function streak() {
  const d = today();
  let n = 0;
  const studiedToday = meta.days[d] && meta.days[d].r + meta.days[d].n > 0;
  for (let day = studiedToday ? d : d - 1; meta.days[day] && meta.days[day].r + meta.days[day].n > 0; day--) n++;
  return n;
}

export function buildSession(words, extraNew) {
  const d = today();
  const due = [];
  const fresh = [];
  const enabled = new Set(cfg.levels);
  for (const x of words) {
    const card = S[x.w];
    if (!card) { if (enabled.has(x.l)) fresh.push(x); }
    else if (card[0] <= d) due.push(x);
  }
  for (const word of savedWords()) {
    if (X.cards[word.w]?.[0] <= d) due.push(word);
  }
  due.sort((a, b) => wordCard(a)[0] - wordCard(b)[0] || wordCard(b)[4] - wordCard(a)[4]);

  const newWords = fresh.slice(0, counts().newLeft + extraNew);
  const q = [];
  let i = 0, j = 0;
  while (i < due.length || j < newWords.length) {
    for (let k = 0; k < 3 && i < due.length; k++) q.push({ x: due[i++], n: false });
    if (j < newWords.length) q.push({ x: newWords[j++], n: true });
  }
  return { q, pos: 0, total: q.length };
}

export const wordCard = ({ w, l }) => l ? S[w] : X.cards[w];
// A word that now has an HSK level is studied through its level card, never as a book word
// (moveDroppedWords folds old book copies into the level card).
export function savedWord(word) {
  const saved = X.words[word];
  return saved?.del || levelOf(word) ? undefined : saved;
}

export function savedWords() {
  return Object.entries(X.words).filter(([w, word]) => !word.del && !levelOf(w))
    .map(([w, { p, v, src }]) => ({ w, p, v, src }));
}

const unsureCard = ts => [today(), 1, 230, 1, 0, ts];

export function saveWord(w, p, v, src) {
  if (levelOf(w) || savedWord(w)) return;
  const ts = Math.max(Date.now(), (X.words[w]?.ts ?? 0) + 1, (X.cards[w]?.[5] ?? 0) + 1);
  X.words[w] = { p, v, src, ts };
  X.cards[w] = unsureCard(ts);
  markDirty('X');
}

export function deleteWord(w) {
  const word = savedWord(w);
  if (!word) return;
  X.words[w] = { del: true, ts: Math.max(Date.now(), word.ts + 1) };
  markDirty('X');
}

export function restoreCards(marks) {
  const d = today();
  const keys = new Set();
  const created = [0, 0, 0];
  for (const [word, mark] of marks) {
    if (S[word]) continue;
    const ts = Date.now();
    S[word] = mark === 1
      ? [d + 4 + Math.floor(Math.random() * 18), 7, 250, 1, 0, ts]
      : unsureCard(ts);
    keys.add('L' + levelOf(word));
    created[mark]++;
  }
  if (keys.size) markDirty(...keys);
  return created;
}

export function reviewToday(words) {
  const d = today();
  const keys = new Set();
  const newMarks = [];
  for (const word of new Set(words)) {
    const level = levelOf(word);
    if (!level) continue;
    const card = S[word];
    if (!card) {
      newMarks.push([word, 2]);
      continue;
    }
    S[word] = [d, ...card.slice(1, 5), Math.max(Date.now(), (card[5] || 0) + 1)];
    keys.add('L' + level);
  }
  if (keys.size) markDirty(...keys);
  restoreCards(newMarks);
}
