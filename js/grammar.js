import { fetchData } from './data.js';
import { gradedCard, today } from './srs.js';
import { G, grammarDay, grammarLimit, markDirty } from './store.js';
import { shuffle } from './ui.js';

const data = new Map();
const path = 'grammar/hsk3/';

function load(name) {
  if (!data.has(name)) {
    data.set(name, fetchData(path + name + '.json').catch(error => {
      data.delete(name);
      throw error;
    }));
  }
  return data.get(name);
}

export const loadGrammarIndex = () => load('index');
export const loadGrammarLevel = level => load(level);
export const loadGrammarReview = () => load('review');

export function grammarDue() {
  const d = today();
  return Object.values(G).filter(card => card[0] <= d).length;
}

export function grammarNew(rows) {
  const used = grammarDay.day === today() ? grammarDay.n : 0;
  return rows.filter(point => !G[point.id]).slice(0, Math.max(0, grammarLimit() - used));
}

export function grammarQueue(rows) {
  const d = today();
  const due = rows.filter(({ id }) => G[id]?.[0] <= d);
  due.sort((a, b) => G[a.id][0] - G[b.id][0] || G[b.id][4] - G[a.id][4]);
  return [...due, ...grammarNew(rows)];
}

export function grammarState(id) {
  const card = G[id];
  if (!card) return 'new';
  const [, ivl, ease, reps] = card;
  return ivl >= 21 || (ivl === 10 && ease === 250 && reps === 1) ? 'mat' : 'lrn';
}

export function markGrammar(marks) {
  const d = today();
  let changed = false;
  for (const [id, mark] of marks) {
    if (G[id]) continue;
    const ts = Date.now();
    G[id] = mark === 1 ? [d + 7 + Math.floor(Math.random() * 15), 10, 250, 1, 0, ts]
      : mark === 2 ? [d, 1, 230, 1, 0, ts] : [d, 0, 250, 0, 0, ts];
    changed = true;
  }
  if (changed) markDirty('G');
}

export function gradeGrammar(id, grade) {
  const d = today();
  if (!G[id]) {
    if (grammarDay.day !== d) Object.assign(grammarDay, { day: d, n: 0 });
    grammarDay.n++;
  }
  G[id] = gradedCard(G[id], grade);
  markDirty('G');
}

// Prefer distractors with different syntactic roles from the missing marker.
const markerGroups = [
  ['吗', '呢', '吧', '似的', '啊'], ['了', '着', '过'], ['的', '得', '地'], ['和', '还是', '或者'],
  ['比', '离', '从', '给', '往', '向', '为', '对', '把', '被', '自从', '为了', '关于', '根据', '作为',
    '将', '由', '凭', '依据', '依照', '随着', '于', '至于'],
  ['才', '就', '也', '都', '还', '一起', '马上', '正在', '别', '太', '便', '大都', '偷偷', '用不着', '不怎么', '所', '是',
    // Adverbs listed elsewhere that also fit before a verb.
    '将', '反而', '仿佛'],
  ['因此', '于是', '否则', '却', '而是', '可见', '甚至', '然而', '另一方面', '然后', '其次', '因而', '反而'],
  ['只要', '只有', '哪怕', '既然', '万一', '不管', '无论', '假如', '要是', '尽管', '即使', '一旦', '除非', '凡是'],
  ['仿佛', '看上去', '似的', '越来越'], ['也好', '就是了', '算了'],
  ['以便', '为的是', '为了', '就', '才', '便'], ['有着', '是', '有的是'],
  // Pairs found by trying every HSK 5–6 example (2026-12-17): the second word would also fit the blank.
  ['大都', '看上去', '一般来说'], ['由', '就是', '还是', '尽管'], ['凭', '只要', '要是'], ['不得了', '的', '啊'], ['用不着', '还是', '就是'],
  ['也好', '算了', '就是了', '吗', '呢', '吧', '啊', '喂'],
  ['尽管', '即使', '一旦', '除非', '凡是', '随着', '一般来说', '另一方面', '就是', '连'],
  ['因而', '就', '才', '便', '将'], ['为的是', '以便', '就是'], ['便', '还是', '就是'],
  ['仿佛', '是', '也', '就', '和', '都'], ['至于', '连'], ['不怎么', '还是', '就是', '只要', '要是', '一起']
];

export function grammarFill(point, example, points) {
  const { marker } = point;
  if (!marker || example.zh.split(marker).length !== 2
      || ![example.hl].flat().some(text => text.includes(marker))) return null;
  // Every group holding the marker counts, so a word can sit in a general group and in specific pairs.
  const related = markerGroups.filter(group => group.includes(marker)).flat();
  const candidates = new Set(points.filter(other => other.level <= point.level && other.marker)
    .map(other => other.marker).filter(text => text !== marker && !related.includes(text)
      && !example.zh.includes(text) && !marker.includes(text) && !text.includes(marker)));
  if (candidates.size < 3) return null;
  const [before, after] = example.zh.split(marker);
  const decoys = shuffle([...candidates]).sort((a, b) => Number(a.length === marker.length) - Number(b.length === marker.length));
  return { before, after, options: shuffle([marker, ...decoys.slice(0, 3)]), answer: marker };
}
