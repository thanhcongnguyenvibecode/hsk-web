// Each level is {words: {hanzi: [id, ...]}, sentences: {id: [chinese, pinyin,
// [[tokenWord, tokenPinyin], ...], en, viOrNull, hsk3Level]}}.
// Audio uses audio/{id}.mp3 and audio/{id}_slow.mp3 under the pinned release.
import assert from 'node:assert/strict';
import { mkdir, readFile, readdir, writeFile } from 'node:fs/promises';

const root = new URL('../', import.meta.url);
const read = async path => JSON.parse(await readFile(new URL(path, root), 'utf8'));
const records = await read('tools/.cache/sentences-v1.2.2.json');
const target = new URL('data/sentences/hsk2/', root);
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

for (let level = 1; level <= 6; level++) {
  const rows = await read('data/hsk2/' + level + '.json');
  const words = Object.create(null);
  const sentences = Object.create(null);
  for (const [word] of rows) {
    const matches = tokenIndex.get(word) || records.filter(record => record.chinese.includes(word));
    const distinct = new Set();
    for (const record of [...matches].sort(compare)) {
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

for (const id of translations.keys()) assert(seen.has(id), 'Unused translation: ' + id);
console.log(`L1–L4: ${needed.size} distinct sentences, ${[...needed].filter(id => translations.has(id)).length} translated`);
