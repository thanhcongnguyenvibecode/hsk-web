// Builds dialogue audio with edge-tts (pip install edge-tts; needs network).
// One file per line: data/dialogues/audio/<lesson>/<n>.mp3 (normal) and <n>-slow.mp3 (rate -30%).
// Only missing files are made, so re-running after editing a line needs that line's files deleted first.
// Usage: node tools/build-dialogue-audio.mjs [lesson-id ...]
import { existsSync, mkdirSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const dir = join(root, 'data', 'dialogues');
const index = JSON.parse(readFileSync(join(dir, 'index.json'), 'utf8'));
const wanted = process.argv.slice(2);
const ids = index.flatMap(topic => topic.lessons.map(lesson => lesson.id))
  .filter(id => !wanted.length || wanted.includes(id));

const python = process.platform === 'win32' ? 'python' : 'python3';
let made = 0;
for (const id of ids) {
  const lesson = JSON.parse(readFileSync(join(dir, id + '.json'), 'utf8'));
  const out = join(dir, 'audio', id);
  mkdirSync(out, { recursive: true });
  lesson.lines.forEach((line, n) => {
    const voice = lesson.speakers[line.s].voice;
    for (const [suffix, rate] of [['', '+0%'], ['-slow', '-30%']]) {
      const file = join(out, `${n}${suffix}.mp3`);
      if (existsSync(file)) continue;
      // "……" makes edge-tts pause oddly; a comma reads as a natural break.
      const text = line.zh.replace(/……/g, '，');
      const result = spawnSync(python, ['-m', 'edge_tts', '--voice', voice, `--rate=${rate}`,
        '--text', text, '--write-media', file], { encoding: 'utf8' });
      if (result.status !== 0) {
        console.error(`${id} #${n}${suffix}: ${result.stderr || result.error}`);
        process.exitCode = 1;
        continue;
      }
      made++;
    }
  });
}

let bytes = 0, files = 0;
const audioDir = join(dir, 'audio');
for (const id of existsSync(audioDir) ? readdirSync(audioDir) : []) {
  for (const name of readdirSync(join(audioDir, id))) {
    bytes += statSync(join(audioDir, id, name)).size;
    files++;
  }
}
console.log(`Tạo mới ${made} tệp. Tổng ${files} tệp, ${(bytes / 1048576).toFixed(2)} MB.`);
