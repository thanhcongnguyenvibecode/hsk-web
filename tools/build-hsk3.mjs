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
const officialReadings = new Map(); // every reading the list gives a spelling, at any level ("hái/huán" counts as two)
for (const row of csv) {
  if (row.length < header.length) continue;
  const level = row[col.Level] === '7-9' ? 7 : Number(row[col.Level]);
  // "称1"/"面2" number homographs and "…极了"/"…分之…" mark patterns: keep the hanzi only.
  const forms = row[col.Simplified].replace(/（[^）]*）|\([^)]*\)/g, '').split('|')
    .map(s => s.trim().replace(/^…+|…+$/g, '').replace(/\d+$/, '')).filter(Boolean);
  const readings = row[col.Pinyin].replace(/（[^）]*）|\([^)]*\)/g, '').split('|').map(s => s.trim());
  forms.forEach((form, i) => {
    if (!/^\p{Script=Han}+$/u.test(form)) return;
    const all = officialReadings.get(form) || officialReadings.set(form, []).get(form);
    for (const reading of (readings[i] || readings[0]).split('/')) if (reading.trim()) all.push(reading.trim());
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
try {
  for (const [w, [, p, v, h]] of Object.entries(await json('data/hsk3/renamed.json'))) if (!old.has(w)) old.set(w, { p, v, h });
} catch {}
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
  dictionary.get(word).push({ raw: reading, reading: numbered(reading), senses: real.length ? real : senses, real: real.length > 0, proper: /^[A-Z]/.test(reading) });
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
// --- Readings: the HSK 3.0 list is the reference (sources sometimes picked a rare reading, like 说 shuì or 令 líng).
const toneless = p => p.toLowerCase().replace(/u:|v/g, 'ü').normalize('NFD').replace(/[\u0300-\u0304\u030c]/g, '')
  .normalize('NFC').replace(/r5\b/g, 'r').replace(/[^a-zü]/g, '');
const tones = p => [...p.normalize('NFD')].map(c => tone[c]).filter(Boolean).join('');
// Same reading: same letters and tones. A neutral-tone difference (学生 xué sheng / xuéshēng) or the tone change
// of 一 and 不 (一番 yì fān / yīfān) still counts as the same.
function sameReading(word, a, b) {
  if (toneless(a) !== toneless(b)) return false;
  const ta = tones(a), tb = tones(b);
  return ta === tb || ta.length !== tb.length || /[一不]/.test(word);
}
const MARKS = { 1: '\u0304', 2: '\u0301', 3: '\u030c', 4: '\u0300' };
// "jiao4 xue2" → "jiào xué": CVDICT readings are numbered; the app shows spaced syllables with tone marks.
function marked(raw) {
  const out = [];
  for (const part of raw.toLowerCase().replace(/u:/g, 'ü').split(/\s+/)) {
    const m = /^([a-zü]+?)([1-5])?$/.exec(part);
    if (!m) { out.push(part); continue; }
    const [, base, t] = m;
    if (base === 'r' && out.length) { out[out.length - 1] += 'r'; continue; }
    if (!t || t === '5') { out.push(base); continue; }
    const at = /[ae]/.test(base) ? base.search(/[ae]/) : base.includes('ou') ? base.indexOf('o')
      : Math.max(...[...'iouü'].map(vowel => base.lastIndexOf(vowel)));
    out.push((base.slice(0, at + 1) + MARKS[t] + base.slice(at + 1)).normalize('NFC'));
  }
  return out.join(' ');
}
function officialPinyin(word, reading) {
  // The list writes readings without spaces (jiàoxué), so compare letters and tone marks, not numbered syllables.
  const same = candidate => toneless(candidate) === toneless(reading) && tones(candidate) === tones(reading);
  const fromDict = (dictionary.get(word) || []).find(option => !option.proper && same(marked(option.raw)));
  if (fromDict) return marked(fromDict.raw);
  const form = complete.get(word)?.forms?.find(f => same(f.transcriptions.pinyin));
  if (form) return form.transcriptions.pinyin.toLowerCase();
  // Same letters with other tones (下载 xia4 zai3 for xiàzài): borrow its syllable breaks, keep the list's tones.
  const letters = (dictionary.get(word) || []).map(option => marked(option.raw))
    .find(candidate => toneless(candidate) === toneless(reading));
  if (!letters) return reading;
  const sizes = letters.split(' ').map(syllable => toneless(syllable).length);
  const chars = [...reading.normalize('NFC')];
  return sizes.map(size => chars.splice(0, size).join('')).join(' ');
}
const fixed = [];

const course = new Map((await json('docs/hsk30-course/vocab-hsk30-course.json')).map(entry => [entry.hanzi, entry.vi]));

// --- Build the levels.
const levels = Array.from({ length: 7 }, () => []);
const missing = { meaning: [], hanviet: [] };
for (const [w, level] of levelOf) {
  const before = old.get(w);
  const entry = complete.get(w);
  const listed = listedPinyin.get(w);
  const official = officialReadings.get(w) || [listed];
  const guess = (before?.p ?? entry?.forms?.[0]?.transcriptions?.pinyin?.toLowerCase() ?? listed.replace(/r5\b/g, 'r'))
    .replace(/u:/g, 'ü').replace(/˙/g, '');
  // Keep a reading that matches the list ("hái / huán" is fine if one part matches); otherwise take the list's
  // first reading and choose the meaning again for it.
  const ok = guess.split(' / ').some(part => official.some(reading => sameReading(w, part, reading)));
  const p = extra.pinyin[w] ?? (ok ? guess : officialPinyin(w, official[0].replace(/r5\b/g, 'r')));
  if (!ok) fixed.push(`${w} ${guess} → ${p}`);
  const v = (ok && before?.v) || (cvdict(w, p) ?? extra.meanings[w] ?? course.get(w) ?? before?.v ?? null);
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

// HSK 2.0 words that HSK 3.0 only writes with or without 儿 (玩 → 玩儿, 使劲儿 → 使劲) are the same word: their
// progress moves to the new spelling (renamed.json: old → [new, old pinyin, meaning, Hán Việt]). The rest are dropped.
const renameTo = w => levelOf.has(w + '儿') ? w + '儿' : w.endsWith('儿') && levelOf.has(w.slice(0, -1)) ? w.slice(0, -1) : null;
const gone = [...old].filter(([w]) => !levelOf.has(w));
const renamed = Object.fromEntries(gone.filter(([w]) => renameTo(w)).map(([w, { p, v, h }]) => [w, [renameTo(w), p, v, h]]));
const dropped = gone.filter(([w]) => !renameTo(w)).map(([w, { p, v, h }]) => [w, p, v, h]);
await writeFile(new URL('data/hsk3/dropped.json', root), JSON.stringify(dropped) + '\n');
await writeFile(new URL('data/hsk3/renamed.json', root), JSON.stringify(renamed) + '\n');
console.log(`Đổi dạng (${Object.keys(renamed).length}): ${Object.entries(renamed).map(([w, [to]]) => w + '→' + to).join(' ')}`);
if (fixed.length) console.log(`Sửa cách đọc theo danh sách HSK 3.0 (${fixed.length}):\n${fixed.join('\n')}`);
console.log(`Tổng ${levelOf.size} từ. HSK 2.0 bị bỏ: ${dropped.length}. Thiếu nghĩa: ${missing.meaning.length}`
  + (missing.meaning.length ? ` (${missing.meaning.slice(0, 20).join(' ')})` : '')
  + `. Thiếu Hán Việt: ${missing.hanviet.length} (${missing.hanviet.slice(0, 20).join(' ')})`);
