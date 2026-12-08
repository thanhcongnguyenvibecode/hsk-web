// Merges index entries from docs/briefs/p4-4-*.result.md into data/dialogues/index.json.
// One topic per course book ("q4b" → "Giáo trình 4B"), books in course order, lessons by number.
// Usage: node tools/merge-dialogue-index.mjs
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const indexFile = join(root, 'data', 'dialogues', 'index.json');
const briefs = join(root, 'docs', 'briefs');
const index = JSON.parse(readFileSync(indexFile, 'utf8'));
const BOOKS = ['1', '2', '3', '4a', '4b'];

const found = new Map();
for (const name of readdirSync(briefs).filter(name => /^p4-4-.*\.result\.md$/.test(name))) {
  for (const match of readFileSync(join(briefs, name), 'utf8').matchAll(/\{\s*"id":\s*"q[^{}]*\}/g)) {
    const entry = JSON.parse(match[0]);
    found.set(entry.id, entry);
  }
}

const num = id => Number(id.split('-')[1]);
for (const book of BOOKS) {
  const lessons = [...found.values()].filter(entry => entry.id.startsWith(`q${book}-`)).sort((a, b) => num(a.id) - num(b.id));
  if (!lessons.length) continue;
  let topic = index.find(item => item.id === `q${book}`);
  if (!topic) index.push(topic = { id: `q${book}`, title: `Giáo trình ${book.toUpperCase()}`, lessons: [] });
  for (const entry of lessons) {
    const at = topic.lessons.findIndex(item => item.id === entry.id);
    if (at >= 0) topic.lessons[at] = entry; else topic.lessons.push(entry);
  }
  topic.lessons.sort((a, b) => num(a.id) - num(b.id));
}
// Book topics stay after the themed ones, in course order.
const rank = topic => (BOOKS.indexOf(topic.id.slice(1)) + 1) || 0;
index.sort((a, b) => rank(a) - rank(b));
writeFileSync(indexFile, JSON.stringify(index, null, 1) + '\n');
console.log(`index.json: ${index.length} chủ đề, ${index.flatMap(topic => topic.lessons).length} bài.`);
