// Deletes the audio of dialogue lines whose Chinese text differs from git HEAD,
// so `node tools/build-dialogue-audio.mjs` remakes only those lines.
// Usage: node tools/stale-dialogue-audio.mjs   (then run build-dialogue-audio.mjs)
import { existsSync, readFileSync, readdirSync, rmSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const dir = join(root, 'data', 'dialogues');
let removed = 0;
for (const name of readdirSync(dir).filter(name => name.endsWith('.json') && name !== 'index.json')) {
  let old;
  try {
    old = JSON.parse(execFileSync('git', ['show', `HEAD:data/dialogues/${name}`], { cwd: root, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }));
  } catch { continue; } // new file: build makes all of it
  const now = JSON.parse(readFileSync(join(dir, name), 'utf8'));
  const id = name.slice(0, -5);
  now.lines.forEach((line, n) => {
    if (old.lines[n]?.zh === line.zh && old.lines[n]?.s === line.s) return;
    for (const suffix of ['', '-slow']) {
      const file = join(dir, 'audio', id, `${n}${suffix}.mp3`);
      if (existsSync(file)) { rmSync(file); removed++; }
    }
    console.log(`${id} #${n}: ${old.lines[n]?.zh} → ${line.zh}`);
  });
}
console.log(`Đã xoá ${removed} tệp âm thanh cũ.`);
