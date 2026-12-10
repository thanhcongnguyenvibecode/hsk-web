// Checks data/dialogues: JSON shape, tokens rebuild each line, pattern/answer indexes,
// retell blanks, audio files, and how many words are in the course or HSK 2.0 lists.
// Usage: node tools/check-dialogues.mjs
import { existsSync, readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const dir = join(root, 'data', 'dialogues');
const read = file => JSON.parse(readFileSync(file, 'utf8'));
const errors = [];
const fail = (where, message) => errors.push(`${where}: ${message}`);

const knownUpTo4 = new Set(read(join(root, 'docs', 'hsk30-course', 'vocab-hsk30-course.json')).map(entry => entry.hanzi));
for (let level = 1; level <= 4; level++) {
  for (const row of read(join(root, 'data', 'hsk2', level + '.json'))) knownUpTo4.add(row[0]);
}
// HSK 5 lessons (beyond the course books) may also use the HSK 2.0 level-5 list.
const knownUpTo5 = new Set(knownUpTo4);
for (const row of read(join(root, 'data', 'hsk2', '5.json'))) knownUpTo5.add(row[0]);
let known = knownUpTo4;
// Numbers, seat codes and names (capitalised pinyin) are not vocabulary to learn.
const skip = /^[\d一二三四五六七八九十百零两半多A-Z]+$|[A-Z]$/;
// A compound of known words (您好 = 您 + 好, 我的 = 我 + 的) counts as known.
function splits(word) {
  const ok = [true];
  for (let end = 1; end <= word.length; end++) {
    ok[end] = false;
    for (let start = 0; start < end && !ok[end]; start++) ok[end] = ok[start] && known.has(word.slice(start, end));
  }
  return ok[word.length];
}
const isKnown = ([word, pinyin]) => known.has(word) || skip.test(word) || /^[A-Z]/.test(pinyin) || splits(word);

const index = read(join(dir, 'index.json'));
const LEVELS = ['de', 'vua', 'kho'];
for (const topic of index) {
  if (!topic.id || !topic.title || !Array.isArray(topic.lessons)) fail('index.json', `chủ đề thiếu trường: ${topic.id}`);
  for (const meta of topic.lessons) {
    const where = meta.id;
    known = meta.hsk >= 5 ? knownUpTo5 : knownUpTo4;
    if (!LEVELS.includes(meta.level)) fail(where, `level lạ: ${meta.level}`);
    if (!Number.isInteger(meta.hsk) || meta.hsk < 1 || meta.hsk > 9) fail(where, `thiếu cấp HSK 3.0 (hsk): ${meta.hsk}`);
    const file = join(dir, meta.id + '.json');
    if (!existsSync(file)) { fail(where, 'thiếu tệp bài'); continue; }
    let lesson;
    try { lesson = read(file); } catch (error) { fail(where, 'JSON lỗi: ' + error.message); continue; }
    if (lesson.id !== meta.id) fail(where, `id trong tệp là ${lesson.id}`);
    for (const key of ['scene', 'speakers', 'lines', 'questions', 'patterns', 'retell']) {
      if (!lesson[key]) fail(where, 'thiếu ' + key);
    }
    let words = 0;
    const outside = new Set();
    const tokenWords = new Set();
    lesson.lines.forEach((line, n) => {
      const at = `${where} #${n}`;
      if (!lesson.speakers[line.s]) fail(at, `vai lạ ${line.s}`);
      if (!line.py || !line.vi) fail(at, 'thiếu py/vi');
      if (line.tokens.map(token => token[0]).join('') !== line.zh) fail(at, 'tokens ghép không ra zh');
      for (const token of line.tokens) {
        if (token.length === 1) {
          if (/[\p{Script=Han}A-Za-z0-9]/u.test(token[0])) fail(at, `token thiếu pinyin/nghĩa: ${token[0]}`);
          continue;
        }
        if (token.length !== 3 || !token[1] || !token[2]) fail(at, `token sai dạng: ${JSON.stringify(token)}`);
        tokenWords.add(token[0]);
        words++;
        if (!isKnown(token)) outside.add(token[0]);
      }
      for (const suffix of ['', '-slow']) {
        if (!existsSync(join(dir, 'audio', meta.id, `${n}${suffix}.mp3`))) fail(at, `thiếu âm thanh ${n}${suffix}.mp3`);
      }
    });
    lesson.questions.forEach((question, n) => {
      if (!(question.answer >= 0 && question.answer < question.choices.length)) fail(`${where} câu hỏi ${n}`, 'answer ngoài phạm vi');
    });
    lesson.patterns.forEach((pattern, n) => {
      if (!lesson.lines[pattern.line]) fail(`${where} mẫu câu ${n}`, `dòng ${pattern.line} không tồn tại`);
    });
    const blanks = [...lesson.retell.zh.matchAll(/\{([^}]+)\}/g)].map(match => match[1]);
    if (blanks.length < 3) fail(where, 'kể lại có ít hơn 3 chỗ trống');
    for (const blank of blanks) {
      if (!tokenWords.has(blank) && !lesson.lines.some(line => line.zh.includes(blank))) fail(where, `chỗ trống "${blank}" không có trong bài`);
    }
    // Count by token occurrence: the brief asks for ≥ 80% of the lesson's words in the lists.
    const outsideCount = lesson.lines.flatMap(line => line.tokens).filter(token => token.length === 3 && !isKnown(token)).length;
    const ratio = 1 - outsideCount / words;
    console.log(`${where}: ${lesson.lines.length} dòng, ${words} từ, trong danh sách ${(ratio * 100).toFixed(0)}%` +
      (outside.size ? ` · ngoài danh sách: ${[...outside].join(' ')}` : ''));
    if (ratio < 0.8) fail(where, 'dưới 80% từ trong danh sách');
  }
}

if (errors.length) {
  console.error('\n' + errors.join('\n'));
  process.exitCode = 1;
} else console.log('\nSạch.');
