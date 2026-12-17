// Each level is {words: {hanzi: [id, ...]}, sentences: {id: [chinese, pinyin,
// [[tokenWord, tokenPinyin], ...], en, viOrNull, hsk3Level]}}.
// Audio uses audio/{id}.mp3 and audio/{id}_slow.mp3 under the pinned release.
// Words come from data/hsk3/1..7.json (7 = levels 7–9). Only sentences with a Vietnamese translation in
// data/sentences/vi-src/ are used, so every example shows Vietnamese; words without one get no example.
import assert from 'node:assert/strict';
import { mkdir, readFile, readdir, writeFile } from 'node:fs/promises';

const root = new URL('../', import.meta.url);
const read = async path => JSON.parse(await readFile(new URL(path, root), 'utf8'));
const records = await read('tools/.cache/sentences-v1.2.2.json');
const target = new URL('data/sentences/hsk3/', root);
const viSource = new URL('data/sentences/vi-src/', root);
const translations = new Map();
const tokenIndex = new Map();
const uses = new Map();
const seen = new Set();
const seenIds = new Set();
const needed = new Set();

await mkdir(target, { recursive: true });
await mkdir(viSource, { recursive: true });
for (const name of (await readdir(viSource)).filter(name => name.endsWith('.json')).sort()) {
  for (const [id, vi] of Object.entries(await read('data/sentences/vi-src/' + name))) {
    assert(!translations.has(id), 'Duplicate translation: ' + id);
    assert(typeof vi === 'string' && vi.trim() && !/\p{Script=Han}/u.test(vi), 'Invalid Vietnamese: ' + id);
    translations.set(id, vi);
  }
}

for (const record of records) {
  const { id, chinese, tokens, audio } = record;
  assert(!seenIds.has(id), 'Duplicate sentence: ' + id);
  seenIds.add(id);
  assert.equal(audio.normal, 'audio/' + id + '.mp3');
  assert.equal(audio.slow, 'audio/' + id + '_slow.mp3');
  assert.equal(tokens.map(token => token.word).join(''), chinese.replace(/[\p{P}\s]/gu, ''), id);
  record.length = [...chinese.replace(/[\p{P}\s]/gu, '')].length;
  for (const word of new Set(tokens.map(token => token.word))) {
    if (!tokenIndex.has(word)) tokenIndex.set(word, []);
    tokenIndex.get(word).push(record);
  }
}

const reused = record => Number((uses.get(record.id) || 0) >= 3);
function compare(a, b) {
  return Number(a.hsk_level === 7) - Number(b.hsk_level === 7)
    || reused(a) - reused(b)
    || a.hsk_level - b.hsk_level
    || a.length - b.length
    || a.id.localeCompare(b.id, 'en');
}

for (let level = 1; level <= 7; level++) {
  const rows = await read('data/hsk3/' + level + '.json');
  const words = Object.create(null);
  const sentences = Object.create(null);
  // Sentences already published for a word stay first, so adding translations only fills words that lack examples
  // (and practice history, keyed by sentence id, keeps meaning).
  let previous = {};
  try { previous = (await read('data/sentences/hsk3/' + level + '.json')).words; } catch {}
  const byId = new Map(records.map(record => [record.id, record]));
  for (const [word] of rows) {
    const kept = (previous[word] || []).map(id => byId.get(id)).filter(record => record && translations.has(record.id));
    const matches = (tokenIndex.get(word) || records.filter(record => record.chinese.includes(word)))
      .filter(record => translations.has(record.id) && !kept.includes(record));
    const distinct = new Set();
    for (const record of [...kept, ...[...matches].sort(compare)]) {
      const { id, chinese, pinyin, tokens, translation, hsk_level } = record;
      const plain = tokens.map(token => token.word).join('');
      if (distinct.has(plain)) continue;
      distinct.add(plain);
      (words[word] ||= []).push(id);
      uses.set(id, (uses.get(id) || 0) + 1);
      sentences[id] ||= [chinese, pinyin, tokens.map(t => [t.word, t.pinyin]),
        translation.en, translations.get(id) || null, hsk_level];
      if (distinct.size === 2) break;
    }
  }

  const ids = Object.keys(sentences);
  const added = ids.filter(id => !seen.has(id));
  for (const id of added) seen.add(id);
  if (level <= 4) for (const id of ids) needed.add(id);
  console.log(`L${level} | ${Object.keys(words).length}/${rows.length} words | ${ids.length} sentences | ${added.length} first seen | ${ids.filter(id => translations.has(id)).length} Vietnamese`);
  await writeFile(new URL(level + '.json', target), JSON.stringify({ words, sentences }) + '\n');
}

const unused = [...translations.keys()].filter(id => !seen.has(id));
if (unused.length) console.log(`Unused translations: ${unused.length}`);
console.log(`L1–L4: ${needed.size} distinct sentences, ${[...needed].filter(id => translations.has(id)).length} translated`);
