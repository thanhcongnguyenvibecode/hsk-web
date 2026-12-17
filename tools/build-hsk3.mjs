// Builds the HSK 3.0 word lists: data/hsk3/1..7.json (7 = levels 7–9), rows [hanzi, pinyin, level, Vietnamese, Hán Việt],
// ordered by frequency; js/word-levels.js (hanzi per level, loaded before any data); and data/hsk3/dropped.json,
// the HSK 2.0 words that HSK 3.0 left out ([hanzi, pinyin, Vietnamese, Hán Việt]), so their progress can move to the word book.
// Needs tools/.cache/hsk30.csv (ivankra/hsk30, MIT), complete-hsk.json (drkameleon/complete-hsk-vocabulary, MIT)
// and CVDICT.u8 (CC BY-SA 4.0). Pinyin, meaning, Hán Việt and order from the previous build (data/hsk3 and dropped.json)
// are kept, so a rebuild only fills in new words. The first build (2026-12-17) took these from the HSK 2.0 lists
// in data/hsk2/, since removed (still in git history).
// Usage: node tools/build-hsk3.mjs
import { mkdir, readFile, writeFile } from 'node:fs/promises';

const root = new URL('../', import.meta.url);
const text = path => readFile(new URL(path, root), 'utf8');
const json = async path => JSON.parse(await text(path));

function parseCsv(source) {
  const rows = [];
  let row = [], field = '', quoted = false;
  for (let i = 0; i < source.length; i++) {
    const c = source[i];
    if (quoted) {
      if (c === '"' && source[i + 1] === '"') { field += '"'; i++; }
      else if (c === '"') quoted = false;
      else field += c;
    } else if (c === '"') quoted = true;
    else if (c === ',') { row.push(field); field = ''; }
    else if (c === '\n' || c === '\r') {
      if (c === '\r' && source[i + 1] === '\n') i++;
      row.push(field); rows.push(row); row = []; field = '';
    } else field += c;
  }
  if (field || row.length) { row.push(field); rows.push(row); }
  return rows;
}

// --- HSK 3.0 list: lowest level wins for a hanzi listed more than once; "爸爸|爸" lists two spellings.
const [header, ...csv] = parseCsv(await text('tools/.cache/hsk30.csv'));
const col = Object.fromEntries(header.map((name, i) => [name, i]));
const levelOf = new Map();
const listedPinyin = new Map();
for (const row of csv) {
  if (row.length < header.length) continue;
  const level = row[col.Level] === '7-9' ? 7 : Number(row[col.Level]);
  const forms = row[col.Simplified].replace(/（[^）]*）|\([^)]*\)/g, '').split('|').map(s => s.trim()).filter(Boolean);
  const readings = row[col.Pinyin].replace(/（[^）]*）|\([^)]*\)/g, '').split('|').map(s => s.trim());
  forms.forEach((form, i) => {
    if (!/^\p{Script=Han}+$/u.test(form)) return;
    if (!levelOf.has(form) || level < levelOf.get(form)) {
      levelOf.set(form, level);
      listedPinyin.set(form, readings[i] || readings[0]);
    }
  });
}

// --- Previous build: reuse pinyin, meaning, Hán Việt and position, and learn per-character Hán Việt readings.
const PLACEHOLDER = '(chưa có nghĩa tiếng Việt)';
const old = new Map();
const order = new Map();
for (let level = 1; level <= 7; level++) {
  (await json(`data/hsk3/${level}.json`)).forEach(([w, p, , v, h], i) => {
    old.set(w, { p, v: v === PLACEHOLDER ? null : v, h });
    order.set(w, level * 1e5 + i);
  });
}
for (const [w, p, v, h] of await json('data/hsk3/dropped.json')) if (!old.has(w)) old.set(w, { p, v, h });
const charVotes = new Map();
for (const [w, { h }] of old) {
  const chars = [...w], parts = (h || '').trim().split(/\s+/);
  if (!h || chars.length !== parts.length) continue;
  chars.forEach((c, i) => {
    const votes = charVotes.get(c) || new Map();
    votes.set(parts[i], (votes.get(parts[i]) || 0) + 1);
    charVotes.set(c, votes);
  });
}
const charHv = new Map([...charVotes].map(([c, votes]) => [c, [...votes].sort((a, b) => b[1] - a[1])[0][0]]));
// Meanings and Hán Việt readings written by Claude for what the sources lack.
const extra = await json('tools/hsk3-extra.json');
for (const [, c, hv] of extra.hanviet.matchAll(/(\p{Script=Han}|〇)(\S+)/gu)) if (!charHv.has(c)) charHv.set(c, hv);

// --- Frequency rank and spaced pinyin from complete-hsk-vocabulary.
const complete = new Map();
for (const entry of await json('tools/.cache/complete-hsk.json')) {
  if (!complete.has(entry.simplified)) complete.set(entry.simplified, entry);
}

// --- CVDICT senses (same filtering as build-gloss.mjs).
const tone = { '̄': 1, '́': 2, '̌': 3, '̀': 4 };
const numbered = pinyin => pinyin.toLowerCase().replace(/u:|v/g, 'ü').normalize('NFD')
  .replace(/[\p{L}\p{M}]+/gu, syllable => {
    let number = '';
    const plain = syllable.replace(/[̄́̌̀]/g, mark => { number = tone[mark]; return ''; });
    return plain + number;
  }).replace(/[05\s'’\-]/g, '');
const notesOnly = /^(?:\(?họ(?:\s|\)|$)|\(?(?:biến thể|dạng (?:khác|cũ|phồn thể|giản thể)|chữ (?:khác|cổ|dị thể|phồn thể|giản thể)|cách viết (?:khác|cũ|cổ)|lượng từ|từ chỉ lượng|classifier|variant|surname|CL:|LT:))/iu;
const dictionary = new Map();
for (const line of (await text('tools/.cache/CVDICT.u8')).split(/\r?\n/)) {
  const match = /^\S+ (\S+) \[([^\]]+)\] \/(.+)\/$/.exec(line);
  if (!match) continue;
  const [, word, reading, body] = match;
  const senses = body.split('/').map(s => s.trim()).filter(Boolean);
  const real = senses.filter(sense => !notesOnly.test(sense));
  if (!dictionary.has(word)) dictionary.set(word, []);
  // Proper-noun readings (capitalised, like 以 Yi3 "Israel") only count when nothing else matches.
  dictionary.get(word).push({ reading: numbered(reading), senses: real.length ? real : senses, real: real.length > 0, proper: /^[A-Z]/.test(reading) });
}
function cvdict(word, pinyin) {
  const options = dictionary.get(word);
  if (!options) return null;
  const common = options.filter(option => !option.proper);
  const pool = common.length ? common : options;
  const real = pool.filter(option => option.real);
  const candidates = real.length ? real : pool;
  const reading = numbered(pinyin);
  const matching = candidates.filter(option => option.reading === reading);
  const chosen = matching.length ? matching : candidates;
  const senses = [...new Set(chosen.flatMap(option => option.senses))].slice(0, 6);
  return senses.join('; ') || null;
}
const course = new Map((await json('docs/hsk30-course/vocab-hsk30-course.json')).map(entry => [entry.hanzi, entry.vi]));

// --- Build the levels.
const levels = Array.from({ length: 7 }, () => []);
const missing = { meaning: [], hanviet: [] };
for (const [w, level] of levelOf) {
  const before = old.get(w);
  const entry = complete.get(w);
  const listed = listedPinyin.get(w);
  const p = before?.p ?? entry?.forms?.[0]?.transcriptions?.pinyin?.toLowerCase() ?? listed.replace(/r5/g, 'r');
  const v = before?.v || (cvdict(w, p) ?? extra.meanings[w] ?? course.get(w) ?? null);
  const chars = [...w];
  const h = before?.h || (chars.every(c => charHv.has(c)) ? chars.map(c => charHv.get(c)).join(' ') : '');
  if (!v) missing.meaning.push(w);
  if (!h) missing.hanviet.push(w);
  levels[level - 1].push({ row: [w, p, level, v ?? PLACEHOLDER, h], rank: entry?.frequency ?? Infinity, at: order.get(w) ?? 1e9, old: before ? 0 : 1 });
}

await mkdir(new URL('data/hsk3/', root), { recursive: true });
const hanziByLevel = [];
for (let i = 0; i < 7; i++) {
  const rows = levels[i].sort((a, b) => a.rank - b.rank || a.at - b.at).map(item => item.row);
  hanziByLevel.push(rows.map(([w]) => w));
  await writeFile(new URL(`data/hsk3/${i + 1}.json`, root), JSON.stringify(rows) + '\n');
  console.log(`HSK ${i < 6 ? i + 1 : '7–9'}: ${rows.length} từ, ${levels[i].filter(item => !item.old).length} có sẵn từ lần tạo trước`);
}
await writeFile(new URL('js/word-levels.js', root),
  '// Tạo bằng tools/build-hsk3.mjs: chữ Hán của từng cấp HSK 3.0 (phần tử 7 là cấp 7–9).\nexport const hanziByLevel = [\n'
  + hanziByLevel.map(words => '  ' + JSON.stringify(words)).join(',\n') + '\n];\n');

const dropped = [...old].filter(([w]) => !levelOf.has(w)).map(([w, { p, v, h }]) => [w, p, v, h]);
await writeFile(new URL('data/hsk3/dropped.json', root), JSON.stringify(dropped) + '\n');
console.log(`Tổng ${levelOf.size} từ. HSK 2.0 bị bỏ: ${dropped.length}. Thiếu nghĩa: ${missing.meaning.length}`
  + (missing.meaning.length ? ` (${missing.meaning.slice(0, 20).join(' ')})` : '')
  + `. Thiếu Hán Việt: ${missing.hanviet.length} (${missing.hanviet.slice(0, 20).join(' ')})`);
