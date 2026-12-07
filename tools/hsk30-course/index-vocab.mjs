// Rebuild a book's vocabulary from its end-of-book index (OCR JSON with coordinates).
// Usage: node index-vocab.mjs <book> <firstLesson> <lessonStartPages comma list> <out.json>
// Lesson comes from the index column when OCR read it, else from the lesson whose pages contain the word.
// Pinyin/POS/level from ivankra/hsk30 (MIT); OCR pinyin is too damaged to use.
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
const [book, first, starts, out] = process.argv.slice(2);
// HSK_NOTES: folder holding book<N>-ocr/ and ref/hsk30.csv (kept outside the repo: the books are copyrighted).
const dir = (process.env.HSK_NOTES || fileURLToPath(new URL('..', import.meta.url))).replace(/[/]?$/, '/');
const ocr = `${dir}book${book}-ocr/`;
const pages = fs.readdirSync(ocr).filter(f => /^page-\d+\.json$/.test(f)).sort();
const startPages = starts.split(',').map(Number);
const lessonOfPage = p => { let l = -1; startPages.forEach((s, i) => { if (p >= s) l = i; }); return l < 0 ? null : +first + l; };

const hsk = new Map();
for (const line of fs.readFileSync(`${dir}ref/hsk30.csv`, 'utf8').split('\n').slice(1)) {
  const c = line.split(',');
  if (c[1] && !hsk.has(c[1])) hsk.set(c[1], { pinyin: c[3], pos: c[4], level: c[5] });
}

const han = s => s.replace(/\s+/g, '');
const isWord = s => /^\*?[一-鿿…（）()]+$/.test(han(s)) && !/^(词语|拼音|课号)$/.test(han(s));
const rows = [];
const textByPage = {}, linesByPage = {};
const POS_NAMES = /^(词性|名词|动词|形容词|代词|数词|量词|数量词|副词|介词|连词|助词|叹词|拟声词|能愿动词|前缀|后缀|离合词|短语|专有名词缩略)$/;
for (const f of pages) {
  const n = +f.match(/\d+/)[0];
  const j = JSON.parse(fs.readFileSync(ocr + f, 'utf8'));
  textByPage[n] = han(j.lines.map(l => l.text).join('\n'));
  // Short Han lines on 生词 pages: the lesson's word list, one word per OCR line.
  if (/生词|NewWords/.test(textByPage[n])) linesByPage[n] = new Set(j.lines.map(l => (han(l.text).replace(/^[@O0．.·*，,、]+/, '').match(/^[一-鿿]{1,6}(?=[a-zA-Zāáǎàēéěèīíǐìōóǒòūúǔùüǖǘǚǜ(（]|$)/) || [''])[0]).filter(Boolean));
  if (!j.lines.some(l => /Word\/Phrase/.test(l.text))) continue;
  const mid = j.width / 2;
  for (const side of [0, 1]) {
    const inSide = l => (l.words[0].x >= mid) === !!side;
    const words = j.lines.filter(l => inSide(l) && isWord(l.text) && l.words[0].x - (side ? mid : 0) < mid * 0.3);
    const nums = j.lines.filter(l => inSide(l) && l.words[0].x - (side ? mid : 0) > mid * 0.6);
    for (const w of words) {
      const y = w.words[0].y;
      const num = nums.find(l => Math.abs(l.words[0].y - y) < 35);
      const t = num && han(num.text).replace(/巧/g, '15');
      rows.push({ page: n, raw: han(w.text), lessonIdx: /^\d+$/.test(t || '') ? +t : null });
    }
  }
}

const firstIndexPage = Math.min(...rows.map(r => r.page));
// Manual fixes for OCR damage in the index (split radicals, wrapped proper nouns), checked against the lesson text.
const FIX = { '讠己忆': '记忆', '厶贝': '会员', '北京野生': '北京野生动物园', '国家大剧': '国家大剧院', '罗游记': '马可·波罗游记', '东方旅行': '东方旅行日记' };
const DROP = new Set(['丨', '专有名词', '院', '动物园', '罗', '马可·波', '日记']);
const vocab = [], issues = [], seen = new Set();
let proper = false;
const lessonPages = p => p >= startPages[0] && p < firstIndexPage;
const newWordLessons = w => [...new Set(Object.keys(linesByPage).map(Number).filter(p => lessonPages(p) && linesByPage[p].has(w)).map(lessonOfPage))];
const firstTextLesson = w => Object.keys(textByPage).map(Number).filter(p => lessonPages(p) && textByPage[p].includes(w)).map(lessonOfPage)[0] ?? null;
// Book words outside the HSK 3.0 list (marked * extension or newer words); pinyin typed by hand.
const EXTRA = Object.fromEntries(Object.entries({ 差点儿: 'chàdiǎnr', 点赞: 'diǎnzàn', 共享单车: 'gòngxiǎng dānchē', 健身房: 'jiànshēnfáng',
  盲盒: 'mánghé', 线下: 'xiànxià', 样式: 'yàngshì', 者: 'zhě', 值机: 'zhíjī', 转发: 'zhuǎnfā' }).map(([k, p]) => [k, { pinyin: p, pos: '', level: '' }]));
for (const r of rows) {
  if (r.raw === '专有名词') { proper = true; continue; }
  if (DROP.has(r.raw) || POS_NAMES.test(r.raw)) continue;
  const ext = r.raw.startsWith('*');
  const hanzi = FIX[r.raw.replace(/^\*/, '')] || r.raw.replace(/^\*/, '');
  if (seen.has(hanzi)) continue;
  seen.add(hanzi);
  const lo = +first, hi = +first + startPages.length - 1;
  const idx = r.lessonIdx >= lo && r.lessonIdx <= hi ? r.lessonIdx : null;
  const inNewWords = newWordLessons(hanzi);
  // Trust the 生词 box first (index number breaks ties), then the index column, then any page with the word.
  let lesson = inNewWords.includes(idx) ? idx : inNewWords[0] ?? idx;
  if (!lesson) { lesson = firstTextLesson(hanzi); issues.push(`${hanzi}: lesson guessed from text (${lesson})`); }
  else if (idx && !inNewWords.includes(idx) && inNewWords.length) issues.push(`${hanzi}: index ${idx}, 生词 ${inNewWords.join('/')}`);
  const h = hsk.get(hanzi) || EXTRA[hanzi];
  if (!h && !proper) issues.push(`${hanzi}: not in HSK 3.0 list (OCR error or extension word)`);
  const e = { lesson, hanzi };
  if (h) Object.assign(e, { pinyin: h.pinyin, pos: h.pos, hsk: +h.level || h.level });
  if (ext) e.ext = true;
  if (proper) e.proper = true;
  vocab.push(e);
}
// Words in a 生词 box that the index OCR lost: keep only real HSK 3.0 words to avoid picking up headings.
for (const p of Object.keys(linesByPage).map(Number).filter(lessonPages))
  for (const w of linesByPage[p]) if (!seen.has(w) && hsk.has(w) && (w.length > 1 || +hsk.get(w).level >= 3)) {
    seen.add(w); const h = hsk.get(w);
    vocab.push({ lesson: lessonOfPage(p), hanzi: w, pinyin: h.pinyin, pos: h.pos, hsk: +h.level || h.level, fromNewWords: true });
  }
vocab.sort((a, b) => (a.lesson ?? 99) - (b.lesson ?? 99));
fs.writeFileSync(out, JSON.stringify(vocab, null, 1));
console.log(`${vocab.length} words; no lesson: ${vocab.filter(v => !v.lesson).length}; per lesson:`,
  Object.entries(vocab.reduce((m, v) => (m[v.lesson] = (m[v.lesson] || 0) + 1, m), {})).map(e => e.join(':')).join(' '));
console.log(issues.join('\n'));
