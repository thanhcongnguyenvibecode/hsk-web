// Validate the published grammar levels, list index, and review data against the cached sources.
import assert from 'node:assert/strict';
import { randomInt } from 'node:crypto';
import { readFile } from 'node:fs/promises';

const read = async path => JSON.parse(await readFile(new URL(path, import.meta.url), 'utf8'));
const root = '../data/grammar/hsk3/';
const [sources, dataset, index, review] = await Promise.all([
  read('.cache/grammar_points.json'),
  read('.cache/sentences-v1.2.2.json'),
  read(root + 'index.json'),
  read(root + 'review.json')
]);

const levels = [1, 2, 3, 4, 5, 6];
const sentences = new Map(dataset.map(sentence => [sentence.id, sentence]));
const expected = new Map(sources.filter(point => levels.includes(point.level)).map(point => [point.id, point]));
const points = [];
const seen = new Set();
const markers = [];
const tokens = {};
const hasText = text => typeof text === 'string' && text.trim().length > 0;
let recorded = 0;
let written = 0;

assert.deepEqual(Object.keys(index), levels.map(String));
for (const level of levels) {
  const rows = await read(root + level + '.json');
  const ids = [...expected.values()].filter(point => point.level === level).map(point => point.id).sort();
  assert.deepEqual(rows.map(({ id }) => id), ids, 'Thứ tự điểm của cấp ' + level);
  assert.deepEqual(index[level], rows.map(({ id, title, cat }) => ({ id, title, cat })));
  for (const point of rows) {
    const { id, title, formula, cat, explain, examples, marker } = point;
    const source = expected.get(id);
    assert(source && !seen.has(id) && point.level === source.level, id);
    seen.add(id);
    assert([title, formula, cat, explain].every(hasText) && !explain.includes('(EN)'), id);
    assert(examples.length >= 2 && examples.length <= 4, id);
    assert.equal(new Set(examples.map(example => example.zh)).size, examples.length, id);
    let markerExample = false;
    for (const { zh, py, vi, hl, sid } of examples) {
      assert([zh, py, vi].every(hasText) && !vi.includes('(EN)'), id + ' ' + zh);
      const highlights = [hl].flat();
      assert(highlights.length && highlights.every(text => hasText(text) && zh.includes(text)), id + ' ' + zh);
      markerExample ||= Boolean(marker && zh.split(marker).length === 2 && highlights.some(text => text.includes(marker)));
      if (!sid) {
        written++;
        continue;
      }
      const sentence = sentences.get(sid);
      assert.equal(sentence?.chinese, zh, id + ' ' + sid);
      // Levels 5-6 have no tags or patterns in the source; their dataset examples were picked by hand.
      assert(level >= 5 || sentence.grammar_tags?.includes(id) || (source.pattern && new RegExp(source.pattern, 'u').test(zh)
        && !(source.exclude && new RegExp(source.exclude, 'u').test(zh))), id + ' ' + sid);
      assert.equal(sentence.pinyin, py, id + ' ' + sid);
      for (const [speed, suffix] of [['normal', ''], ['slow', '_slow']]) {
        assert.equal(sentence.audio[speed], 'audio/' + sid + suffix + '.mp3', sid);
      }
      const words = sentence.tokens.map(({ word }) => word);
      if (words.length >= 3 && words.length <= 9 && new Set(words).size > 1) {
        assert.equal(words.join(''), zh.replace(/[\p{P}\s]/gu, ''), sid);
        tokens[sid] = words;
      }
      recorded++;
    }
    if (marker != null) {
      assert(/^\p{Script=Han}{1,6}$/u.test(marker) && markerExample, id);
      markers.push({ id, level, marker });
    }
  }
  points.push(...rows);
  console.log('HSK ' + level + ' · ' + rows.length + ' điểm');
}
assert.equal(seen.size, expected.size);
assert.deepEqual(review, { markers, tokens });
console.log(points.length + ' điểm · ' + recorded + ' ví dụ có âm thanh · ' + written + ' ví dụ tự ghi pinyin');

if (process.argv.includes('--sample')) {
  const selected = [];
  const categories = new Set();
  for (const level of [1, 2, 3, 4, 5, 6]) {
    const candidates = points.filter(point => point.level === level && !categories.has(point.cat));
    if (!candidates.length) break;
    const point = candidates[randomInt(candidates.length)];
    selected.push(point);
    categories.add(point.cat);
  }
  console.log(JSON.stringify(selected, null, 2));
}
