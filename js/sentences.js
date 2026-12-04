import { fetchData } from './data.js';
import { esc } from './ui.js';

const levels = new Map();

export function loadSentences(level) {
  if (!levels.has(level)) {
    levels.set(level, fetchData('sentences/hsk2/' + level + '.json').then(data => {
      const sentences = new Map(Object.entries(data.sentences).map(([id, row]) => {
        const [chinese, pinyin, tokens, en, vi, hskLevel] = row;
        return [id, { id, chinese, pinyin, tokens, en, vi, hskLevel }];
      }));
      return { words: data.words, sentences };
    }).catch(error => {
      levels.delete(level);
      throw error;
    }));
  }
  return levels.get(level);
}

export const meaning = sentence => sentence.vi ?? sentence.en + ' (EN)';

export function audioButtons(id) {
  return `<div class="sentence-audio">
    <button type="button" class="spk" data-sentence="${esc(id)}" aria-label="Nghe câu" title="Nghe câu">▶</button>
    <button type="button" class="spk" data-sentence="${esc(id)}" data-slow aria-label="Nghe chậm" title="Nghe chậm">🐢</button>
  </div>`;
}

function highlighted(sentence, word) {
  // Prefer whole-token occurrences, with substring matches as a fallback.
  let offset = 0;
  const spans = [];
  for (const [token] of sentence.tokens) {
    const start = sentence.chinese.indexOf(token, offset);
    if (start < 0) return esc(sentence.chinese);
    offset = start + token.length;
    if (token === word) spans.push([start, offset]);
  }
  if (!spans.length) return sentence.chinese.split(word).map(esc).join(`<mark>${esc(word)}</mark>`);
  offset = 0;
  let html = '';
  for (const [start, end] of spans) {
    html += esc(sentence.chinese.slice(offset, start)) + `<mark>${esc(word)}</mark>`;
    offset = end;
  }
  return html + esc(sentence.chinese.slice(offset));
}

export function sentenceDetails(sentence, word) {
  return `<div class="sentence-hanzi hz" lang="zh-CN">${word ? highlighted(sentence, word) : esc(sentence.chinese)}</div>
    <div class="sentence-pinyin">${esc(sentence.pinyin)}</div>
    <div>${esc(meaning(sentence))}</div>`;
}

export async function showExamples(element, { w, l }) {
  try {
    const { words, sentences } = await loadSentences(l);
    if (!element.isConnected) return;
    const ids = Object.hasOwn(words, w) ? words[w] : [];
    element.innerHTML = ids.map(id => `<div class="sentence-example">
      ${sentenceDetails(sentences.get(id), w)}${audioButtons(id)}</div>`).join('');
    return ids[0];
  } catch {}
}
