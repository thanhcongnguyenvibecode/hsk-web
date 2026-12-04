import assert from 'node:assert/strict';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = new URL('../', import.meta.url);
const input = process.argv[2] ? resolve(process.argv[2]) : new URL('_from-artifact/words.json', root);
const words = JSON.parse(readFileSync(input, 'utf8'));
assert(Array.isArray(words), 'Tệp nguồn phải chứa một danh sách từ.');
const levels = Array.from({ length: 6 }, () => []);
const seen = new Set();

for (const word of words) {
  assert(Array.isArray(word) && word.length === 5, 'Mỗi từ phải có đúng 5 trường.');
  const [hanzi, pinyin, level, vi, hanViet] = word;
  assert(Number.isInteger(level) && level >= 1 && level <= 6, 'Cấp HSK phải từ 1 đến 6.');
  assert(hanzi && [hanzi, pinyin, vi, hanViet].every(value => typeof value === 'string'), 'Dữ liệu từ không hợp lệ.');
  assert(!seen.has(hanzi), 'Trùng từ: ' + hanzi);
  seen.add(hanzi);
  levels[level - 1].push(word);
}
assert(levels.every(level => level.length), 'Phải có từ cho cả 6 cấp.');

const output = new URL('data/hsk2/', root);
mkdirSync(output, { recursive: true });
levels.forEach((level, index) => {
  writeFileSync(new URL(index + 1 + '.json', output), '[\n' + level.map(word => JSON.stringify(word)).join(',\n') + '\n]\n');
});

const hanziByLevel = levels.map(level => JSON.stringify(level.map(word => word[0])));
mkdirSync(new URL('js/', root), { recursive: true });
writeFileSync(new URL('js/word-levels.js', root),
  '// Tạo bằng tools/split-words.mjs.\nexport const hanziByLevel = [\n  ' + hanziByLevel.join(',\n  ') + '\n];\n');
console.log('Đã chia ' + seen.size + ' từ: ' + levels.map(level => level.length).join(', '));
