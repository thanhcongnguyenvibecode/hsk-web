// Builds data/dialogues/<id>.json from a compact text source; the line pinyin is joined from the token pinyin.
// Usage: node tools/dialogue-from-text.mjs <repo-root> <source.txt> [...]  (prints the index entries as JSON)
// Format:
//   # id | hsk | level | title | basedOn
//   S Vietnamese scene
//   @A 阮明 zh-CN-YunxiNeural
//   A 词|pinyin|nghĩa / ， / 词|pinyin|nghĩa = Câu tiếng Việt
//   Q Câu hỏi? | sai | *đúng | sai | sai
//   P <line> | 框架 | giải thích
//   RZ 中文{空}…   RV Tiếng Việt
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const [repo, ...srcs] = process.argv.slice(2);
const PUNCT = { '，': ',', '。': '.', '？': '?', '！': '!', '、': ',', '：': ':', '；': ';', '……': '…', '“': '"', '”': '"', '（': '(', '）': ')' };
const END = new Set(['。', '？', '！', '……']);
const cap = s => s.replace(/^(\p{L})/u, c => c.toUpperCase());

function pinyinOf(tokens) {
  let out = '', upper = true, openQuote = false;
  for (const t of tokens) {
    if (t.length === 1) {
      const p = PUNCT[t[0]] ?? t[0];
      if (t[0] === '“') { out += (out ? ' ' : '') + '"'; openQuote = true; continue; }
      if (t[0] === '……') { out += ' …'; upper = true; continue; }
      out += p;
      if (END.has(t[0])) upper = true;
      continue;
    }
    let py = t[1];
    if (upper) { py = cap(py); upper = false; }
    out += (out && !openQuote ? ' ' : '') + py;
    openQuote = false;
  }
  return out.trim();
}

const entries = [];
for (const src of srcs) {
  const blocks = readFileSync(src, 'utf8').split(/^(?=# )/m).filter(b => b.trim());
  for (const block of blocks) {
    const lines = block.split(/\r?\n/).map(l => l.trim()).filter(Boolean);
    const [id, hsk, level, title, basedOn] = lines[0].slice(2).split('|').map(s => s.trim());
    const lesson = { id, scene: '', speakers: {}, lines: [], questions: [], patterns: [], retell: { zh: '', vi: '' } };
    for (const l of lines.slice(1)) {
      if (l.startsWith('S ')) lesson.scene = l.slice(2);
      else if (l.startsWith('@')) { const [s, name, voice] = l.slice(1).split(/\s+/); lesson.speakers[s] = { name, voice }; }
      else if (/^[A-D] /.test(l)) {
        const [body, vi] = l.slice(2).split(' = ');
        if (!vi) throw new Error(`${id}: thiếu nghĩa Việt: ${l}`);
        const tokens = body.split(' / ').map(t => t.trim()).filter(Boolean).map(t => {
          const f = t.split('|').map(x => x.trim());
          if (f.length !== 1 && f.length !== 3) throw new Error(`${id}: token lỗi "${t}"`);
          return f;
        });
        lesson.lines.push({ s: l[0], zh: tokens.map(t => t[0]).join(''), py: pinyinOf(tokens), vi: vi.trim(), tokens });
      }
      else if (l.startsWith('Q ')) {
        const [q, ...choices] = l.slice(2).split(' | ').map(s => s.trim());
        const answer = choices.findIndex(c => c.startsWith('*'));
        if (answer < 0) throw new Error(`${id}: câu hỏi thiếu đáp án: ${q}`);
        lesson.questions.push({ q, choices: choices.map(c => c.replace(/^\*/, '')), answer });
      }
      else if (l.startsWith('P ')) { const [line, zh, vi] = l.slice(2).split(' | ').map(s => s.trim()); lesson.patterns.push({ zh, vi, line: Number(line) }); }
      else if (l.startsWith('RZ ')) lesson.retell.zh = l.slice(3);
      else if (l.startsWith('RV ')) lesson.retell.vi = l.slice(3);
      else throw new Error(`${id}: dòng lạ: ${l}`);
    }
    // Match the repo's JSON style: 1-space indent, each line object then its tokens on one line.
    writeFileSync(join(repo, 'data', 'dialogues', id + '.json'), JSON.stringify(lesson, null, 1) + '\n');
    entries.push({ id, hsk: Number(hsk), level, title, basedOn });
  }
}
console.log(JSON.stringify(entries));
