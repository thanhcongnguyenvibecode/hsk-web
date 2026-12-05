import { levelOf } from './data.js';
import { S, X, cfg, meta, markDirty } from './store.js';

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

export function counts() {
  const d = today();
  const enabled = new Set(cfg.levels);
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
  for (const x of words) {
    const card = S[x.w];
    if (!card) fresh.push(x);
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
export function savedWord(word) {
  const saved = X.words[word];
  return saved?.del ? undefined : saved;
}

export function savedWords() {
  return Object.entries(X.words).filter(([, word]) => !word.del)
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
