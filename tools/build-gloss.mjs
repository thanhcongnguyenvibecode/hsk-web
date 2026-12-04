// Each numbered file maps non-HSK Han tokens to [pinyin, Vietnamese, English].
// grammar.json holds dataset examples used by grammar and their glosses.
// sources.json locates a saved sentence by id without loading every level.
import assert from 'node:assert/strict';
import { mkdir, readFile, readdir, writeFile } from 'node:fs/promises';

const root = new URL('../', import.meta.url);
const read = async path => JSON.parse(await readFile(new URL(path, root), 'utf8'));
const output = new URL('data/gloss/hsk2/', root);
const sentenceDir = 'data/sentences/hsk2/';
const levelFiles = (await readdir(new URL(sentenceDir, root))).filter(name => /^\d+\.json$/.test(name)).sort();
const records = new Map((await read('tools/.cache/sentences-v1.2.2.json')).map(row => [row.id, row]));
const hsk = new Set((await Promise.all(levelFiles.map(name => read('data/hsk2/' + name))))
  .flat().map(([word]) => word));
const dictionary = new Map();
const tone = { '\u0304': 1, '\u0301': 2, '\u030c': 3, '\u0300': 4 };
const numbered = pinyin => pinyin.toLowerCase().replace(/u:|v/g, 'ü').normalize('NFD')
  .replace(/[\p{L}\p{M}]+/gu, syllable => {
    let number = '';
    const plain = syllable.replace(/[\u0304\u0301\u030c\u0300]/g, mark => {
      number = tone[mark];
      return '';
    });
    return plain + number;
  }).replace(/[05\s'’\-]/g, '');
assert.equal(numbered('Lǜ se'), numbered('lu:4 se5'));

const notesOnly = /^(?:\(?họ(?:\s|\)|$)|\(?(?:biến thể|dạng (?:khác|cũ|phồn thể|giản thể)|chữ (?:khác|cổ|dị thể|phồn thể|giản thể)|cách viết (?:khác|cũ|cổ)|lượng từ|từ chỉ lượng|classifier|variant|surname|CL:))/iu;
for (const line of (await readFile(new URL('tools/.cache/CVDICT.u8', root), 'utf8')).split(/\r?\n/)) {
  const match = /^\S+ (\S+) \[([^\]]+)\] \/(.+)\/$/.exec(line);
  if (!match) continue;
  const [, word, reading, text] = match;
  const senses = text.split(/\/|;\s+/).map(sense => sense.trim()).filter(Boolean);
  const real = senses.filter(sense => !notesOnly.test(sense));
  if (!dictionary.has(word)) dictionary.set(word, []);
  dictionary.get(word).push({ reading: numbered(reading), senses: real.length ? real : senses, real: real.length > 0 });
}

function cut(text, length) {
  const chars = [...text];
  return chars.length <= length ? text : chars.slice(0, length - 1).join('').trimEnd() + '…';
}

function makeGloss(sentences) {
  const entries = new Map();
  for (const [id, [, , tokens]] of Object.entries(sentences)) {
    const original = records.get(id)?.tokens;
    assert(original && original.length === tokens.length, `Missing original tokens for ${id}`);
    tokens.forEach(([word, pinyin], i) => {
      assert.equal(word, original[i].word, id);
      if (!/\p{Script=Han}/u.test(word) || hsk.has(word)) return;
      const en = original[i].gloss_en?.trim() || null;
      const gloss = entries.get(word);
      if (!gloss || (!gloss[2] && en)) entries.set(word, [pinyin, null, en && cut(en, 70)]);
    });
  }
  for (const [word, entry] of entries) {
    const options = dictionary.get(word);
    if (!options?.length) continue;
    const reading = numbered(entry[0]);
    const real = options.filter(option => option.real);
    const candidates = real.length ? real : options;
    const match = candidates.find(option => option.reading === reading) ?? candidates[0];
    entry[1] = cut([...new Set(match.senses)].slice(0, 3).join('; '), 90);
  }
  return Object.fromEntries([...entries.keys()].sort().map(word => [word, entries.get(word)]));
}

async function write(name, value) {
  const json = JSON.stringify(value) + '\n';
  await writeFile(new URL(name + '.json', output), json);
  return Buffer.byteLength(json);
}

await mkdir(output, { recursive: true });
const sources = Object.create(null);
const all = new Map();
for (const file of levelFiles) {
  const level = file.replace('.json', '');
  const { sentences } = await read(sentenceDir + file);
  for (const id of Object.keys(sentences)) sources[id] ??= Number(level);
  const gloss = makeGloss(sentences);
  const entries = Object.entries(gloss);
  for (const [word, row] of entries) all.set(word, row);
  console.log(`L${level}: ${entries.length} tokens, ${entries.filter(([, row]) => row[1]).length} VI, ${await write(level, gloss)} bytes`);
}
console.log(`Unique across levels: ${all.size} tokens, ${[...all.values()].filter(row => row[1]).length} VI`);

const grammarDir = 'data/grammar/hsk3/';
const grammarFiles = (await readdir(new URL(grammarDir, root))).filter(name => /^\d+\.json$/.test(name)).sort();
const grammarSentences = Object.create(null);
for (const file of grammarFiles) {
  for (const { examples } of await read(grammarDir + file)) {
    for (const { sid, zh, py, vi } of examples) {
      if (!sid || grammarSentences[sid]) continue;
      const record = records.get(sid);
      assert.equal(record?.chinese, zh, sid);
      grammarSentences[sid] = [zh, py, record.tokens.map(t => [t.word, t.pinyin]), record.translation.en, vi, record.hsk_level];
      sources[sid] ??= 'grammar';
    }
  }
}
const grammarGloss = makeGloss(grammarSentences);
console.log(`Grammar: ${Object.keys(grammarSentences).length} sentences, ${Object.keys(grammarGloss).length} tokens, ${await write('grammar', { sentences: grammarSentences, gloss: grammarGloss })} bytes`);
console.log(`Sources: ${Object.keys(sources).length} sentences, ${await write('sources', sources)} bytes`);
