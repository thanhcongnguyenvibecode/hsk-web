// Merge book1..4b vocab into notes/vocab-hsk30-course.json with Vietnamese glosses.
// vi: the app's own CVDICT-derived data first, then CVDICT itself (ph0ngp/CVDICT, CC BY-SA 4.0).
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
const notes = (process.env.HSK_NOTES || fileURLToPath(new URL('..', import.meta.url))).replace(/[/]?$/, '/');
const repo = fileURLToPath(new URL('../../', import.meta.url));
const read = f => JSON.parse(fs.readFileSync(notes + f, 'utf8'));

// 4A: Codex hand-read lessons 6-10; script output for 1-5.
const books = {
  1: read('book1-vocab.json'), 2: read('book2-vocab.json'), 3: read('book3-vocab.json'),
  '4a': read('book4a-p1-vocab.json').concat(read('book4a-p2-vocab.json')), '4b': read('book4b-vocab.json'),
};
const FIX = { 彳王彳王: '往往' };
const DROP = new Set(['几冫皿', '感', '身']); // OCR fragments, not words

const appVi = new Map();
for (let l = 1; l <= 6; l++) {
  for (const r of JSON.parse(fs.readFileSync(`${repo}data/hsk2/${l}.json`, 'utf8'))) appVi.set(r[0], r[3]);
  const g = JSON.parse(fs.readFileSync(`${repo}data/gloss/hsk2/${l}.json`, 'utf8'));
  for (const k in g) if (!appVi.has(k)) appVi.set(k, g[k][1]);
}
const cv = new Map();
for (const line of fs.readFileSync(`${repo}tools/.cache/CVDICT.u8`, 'utf8').split('\n')) {
  const m = line.match(/^\S+ (\S+) \[([^\]]+)\] \/(.+)\/\s*$/);
  if (!m) continue;
  const senses = m[3].split('/').filter(s => !/^(biến thể|xem |cũng viết)/i.test(s));
  if (!senses.length) continue;
  (cv.get(m[1]) || cv.set(m[1], []).get(m[1])).push({ py: m[2], vi: senses.slice(0, 3).join('; ') });
}
const TONE = { a: 'āáǎà', e: 'ēéěè', i: 'īíǐì', o: 'ōóǒò', u: 'ūúǔù', ü: 'ǖǘǚǜ' };
const marks = py => py.replace(/u:/g, 'ü').split(' ').map(s => {
  const t = +s.slice(-1); let w = s.replace(/\d$/, '');
  if (!(t >= 1 && t <= 4)) return w;
  const v = /[ae]/.exec(w) || /ou/.exec(w) || [...w.matchAll(/[aeiouü]/g)].pop();
  return v ? w.slice(0, v.index) + TONE[w[v.index]][t - 1] + w.slice(v.index + 1) : w;
}).join('').replace(/^\w/, c => (py[0] === py[0].toUpperCase() ? c.toUpperCase() : c));

// Not in the app data or CVDICT (names, dishes, compounds): pinyin + vi written by Claude, marked viBy:'claude'.
const HAND = {
  王老师: ['Wáng lǎoshī', 'thầy/cô Vương'], 西安饭店: ['Xī\'ān Fàndiàn', 'khách sạn Tây An'], 胡医生: ['Hú yīshēng', 'bác sĩ Hồ'],
  小孩儿: ['xiǎoháir', 'trẻ con; đứa trẻ'], 北京南站: ['Běijīng Nán Zhàn', 'ga Nam Bắc Kinh'], 刘长春: ['Liú Chángchūn', 'Lưu Trường Xuân (VĐV Olympic đầu tiên của TQ)'],
  老张: ['Lǎo Zhāng', 'anh/ông Trương (cách gọi thân)'], 聊天儿: ['liáotiānr', 'tán gẫu; trò chuyện'], 红烧羊肉: ['hóngshāo yángròu', 'thịt cừu kho tàu'],
  辣子鸡: ['làzǐjī', 'gà xào ớt khô'], 松鼠鳜鱼: ['sōngshǔ guìyú', 'cá quế sốt chua ngọt hình sóc'], 酸汤米线: ['suāntāng mǐxiàn', 'bún canh chua (Quý Châu)'],
  北京野生动物园: ['Běijīng Yěshēng Dòngwùyuán', 'vườn thú hoang dã Bắc Kinh'], 共享单车: ['gòngxiǎng dānchē', 'xe đạp công cộng (thuê bằng app)'],
  东方旅行日记: ['Dōngfāng Lǚxíng Rìjì', 'Nhật ký du hành phương Đông'], 国家大剧院: ['Guójiā Dàjùyuàn', 'Nhà hát lớn Quốc gia'],
  马可·波罗游记: ['Mǎkě·Bōluó Yóujì', 'Marco Polo du ký'], 苏州园林: ['Sūzhōu yuánlín', 'vườn cổ Tô Châu'],
};
const out = [], firstSeen = new Map();
let viApp = 0, viCv = 0, noVi = [];
for (const [book, list] of Object.entries(books)) for (const e of list) {
  if (!e.hanzi || DROP.has(e.hanzi)) continue;
  const hanzi = FIX[e.hanzi] || e.hanzi;
  const key = hanzi;
  if (firstSeen.has(key)) { firstSeen.get(key).also.push(`${book}-${e.lesson}`); continue; }
  const c = cv.get(hanzi)?.[0];
  const r = { book, lesson: e.lesson, hanzi, pinyin: e.pinyin || (c && marks(c.py)) || '' };
  for (const f of ['pos', 'en', 'hsk', 'proper', 'ext']) if (e[f] !== undefined && e[f] !== '') r[f] = e[f];
  if (appVi.has(hanzi)) { r.vi = appVi.get(hanzi); viApp++; }
  else if (c) { r.vi = c.vi; viCv++; }
  else if (HAND[hanzi]) { r.pinyin ||= HAND[hanzi][0]; r.vi = HAND[hanzi][1]; r.viBy = 'claude'; }
  else noVi.push(hanzi);
  r.also = [];
  firstSeen.set(key, r); out.push(r);
}
for (const r of out) if (!r.also.length) delete r.also;
fs.writeFileSync(notes + 'vocab-hsk30-course.json', JSON.stringify(out, null, 1));
const per = out.reduce((m, r) => (m[r.book] = (m[r.book] || 0) + 1, m), {});
console.log('tổng', out.length, 'theo quyển (lần xuất hiện đầu)', JSON.stringify(per));
console.log('vi từ app', viApp, '| vi từ CVDICT', viCv, '| chưa có vi', noVi.length, noVi.join(' '));
console.log('thiếu pinyin', out.filter(r => !r.pinyin).map(r => r.hanzi).join(' '));
console.log('có en', out.filter(r => r.en).length);
