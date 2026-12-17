import { PROGRAM, fetchData } from './data.js';
import { esc } from './ui.js';

const levels = new Map();
let grammarSentences, sourceLevels;

const loadGloss = name => fetchData('gloss/' + PROGRAM + '/' + name + '.json');

function unpack(rows, gloss) {
  return new Map(Object.entries(rows).map(([id, row]) => {
    const [chinese, pinyin, tokens, en, vi, hskLevel] = row;
    return [id, { id, chinese, pinyin, tokens, en, vi, hskLevel, gloss }];
  }));
}

export function loadSentences(level) {
  if (!levels.has(level)) {
    levels.set(level, Promise.all([fetchData('sentences/' + PROGRAM + '/' + level + '.json'), loadGloss(level).catch(() => null)])
      .then(([data, gloss]) => {
        if (!gloss) levels.delete(level);
        return { words: data.words, sentences: unpack(data.sentences, gloss) };
      }).catch(error => {
        levels.delete(level);
        throw error;
      }));
  }
  return levels.get(level);
}

export function loadGrammarSentences() {
  grammarSentences ??= loadGloss('grammar').then(data => unpack(data.sentences, data.gloss)).catch(error => {
    grammarSentences = undefined;
    throw error;
  });
  return grammarSentences;
}

export async function loadSourceSentence(id) {
  sourceLevels ??= loadGloss('sources').catch(error => {
    sourceLevels = undefined;
    throw error;
  });
  const index = await sourceLevels;
  if (!Object.hasOwn(index, id)) return;
  const level = index[id];
  const sentences = level === 'grammar' ? await loadGrammarSentences() : (await loadSentences(level)).sentences;
  return sentences.get(id);
}

export const meaning = sentence => sentence.vi ?? sentence.en + ' (EN)';

export function audioButtons(id) {
  return `<div class="sentence-audio">
    <button type="button" class="spk" data-sentence="${esc(id)}" aria-label="Nghe câu" title="Nghe câu">▶</button>
    <button type="button" class="spk" data-sentence="${esc(id)}" data-slow aria-label="Nghe chậm" title="Nghe chậm">🐢</button>
  </div>`;
}

export function tokenText(sentence, { word, highlights } = {}) {
  const { chinese, tokens, gloss, id } = sentence;
  const exact = word && tokens.some(([token]) => token === word);
  const patterns = [...new Set(highlights ?? (word && !exact ? [word] : []))].sort((a, b) => b.length - a.length);
  const ranges = [];
  if (patterns.length) {
    const regex = new RegExp(patterns.map(s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|'), 'g');
    for (const match of chinese.matchAll(regex)) ranges.push([match.index, match.index + match[0].length]);
  }
  function marked(start, end) {
    let html = '';
    for (const [from, to] of ranges) {
      if (to <= start || from >= end) continue;
      const first = Math.max(start, from), last = Math.min(end, to);
      html += esc(chinese.slice(start, first)) + `<mark>${esc(chinese.slice(first, last))}</mark>`;
      start = last;
    }
    return html + esc(chinese.slice(start, end));
  }

  let offset = 0;
  let html = '';
  for (const [token, pinyin] of tokens) {
    const start = chinese.indexOf(token, offset);
    if (start < 0) return marked(0, chinese.length);
    html += marked(offset, start);
    offset = start + token.length;
    const text = exact && token === word ? `<mark>${esc(token)}</mark>` : marked(start, offset);
    if (!/\p{Script=Han}/u.test(token)) {
      html += text;
      continue;
    }
    const [, vi, en] = gloss?.[token] ?? [];
    const v = vi ?? (en ? en + ' (EN)' : '');
    html += `<button type="button" class="sentence-token" aria-haspopup="dialog" data-word="${esc(token)}"
      data-pinyin="${esc(pinyin)}" data-meaning="${esc(v)}" data-source="${esc(id)}">${text}</button>`;
  }
  return html + marked(offset, chinese.length);
}

export function sentenceDetails(sentence, word) {
  return `<div class="sentence-hanzi hz" lang="zh-CN">${tokenText(sentence, { word })}</div>
    <div class="sentence-pinyin">${esc(sentence.pinyin)}</div>
    <div>${esc(meaning(sentence))}</div>`;
}

export async function showExamples(element, { w, l, src }) {
  try {
    if (!l) {
      const sentence = await loadSourceSentence(src);
      if (!sentence || !element.isConnected) return;
      element.innerHTML = `<div class="sentence-example">${sentenceDetails(sentence, w)}${audioButtons(src)}</div>`;
      return src;
    }
    const { words, sentences } = await loadSentences(l);
    if (!element.isConnected) return;
    const ids = Object.hasOwn(words, w) ? words[w] : [];
    element.innerHTML = ids.map(id => `<div class="sentence-example">
      ${sentenceDetails(sentences.get(id), w)}${audioButtons(id)}</div>`).join('');
    return ids[0];
  } catch {}
}
