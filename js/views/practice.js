import { $, esc, shuffle } from '../ui.js';
import { loadLevels } from '../data.js';
import { cfg, S } from '../store.js';
import { reviewToday } from '../srs.js';
import { playSentence, stopAudio } from '../audio.js';
import { audioButtons, loadSentences, meaning, sentenceDetails } from '../sentences.js';

const TYPES = { listen: 'Nghe chọn nghĩa', order: 'Sắp xếp câu', fill: 'Điền từ' };
const view = $('#practice-card');
let session, request = 0;

function listeningOptions(sentence, pool) {
  const answer = meaning(sentence);
  const near = shuffle(pool.filter(s => Boolean(s.vi) === Boolean(sentence.vi)));
  near.sort((a, b) => Math.abs(a.hskLevel - sentence.hskLevel) - Math.abs(b.hskLevel - sentence.hskLevel));
  const options = [...new Set([answer, ...near.map(meaning)])].slice(0, 4);
  return options.length === 4 ? { answer, options: shuffle(options) } : null;
}

function makeItem(type, word, sentence, pool, peers) {
  const item = { type, word: word.w, sentence };
  if (type === 'listen') {
    const options = listeningOptions(sentence, pool);
    return options && { ...item, ...options };
  }
  if (type === 'order') {
    const tokens = sentence.tokens.map(([token]) => token);
    if (tokens.length < 3 || tokens.length > 9 || new Set(tokens).size < 2) return null;
    const chips = shuffle(tokens.map((_, i) => i));
    if (chips.every((i, j) => tokens[i] === tokens[j])) {
      const swap = chips.findIndex(i => tokens[i] !== tokens[chips[0]]);
      [chips[0], chips[swap]] = [chips[swap], chips[0]];
    }
    return { ...item, tokens, chips, placed: [] };
  }
  const decoys = shuffle(peers.filter(w => w !== word.w && !sentence.chinese.includes(w))).slice(0, 3);
  if (decoys.length < 3) return null;
  return { ...item, answer: word.w, options: shuffle([word.w, ...decoys]) };
}

function makeSession(words, levels) {
  const examples = new Map();
  const peers = new Map();
  const pool = new Map();
  for (const { sentences } of levels.values()) for (const [id, sentence] of sentences) pool.set(id, sentence);
  const sentences = [...pool.values()];
  for (const word of words) {
    const key = word.l + '/' + [...word.w].length;
    if (!peers.has(key)) peers.set(key, new Set());
    peers.get(key).add(word.w);
    const data = levels.get(word.l);
    if (Object.hasOwn(data.words, word.w)) examples.set(word.w, data.words[word.w]);
  }
  // Card timestamps record the last change, so recency is approximate for cards with lapses.
  const now = Date.now();
  const priority = card => {
    if (!card) return Infinity;
    const recency = card[4] ? Math.max(0, 1 - (now - card[5]) / (14 * 86400000)) : 0;
    return card[2] - 20 * recency;
  };
  const candidates = shuffle(words.filter(word => examples.has(word.w)));
  candidates.sort((a, b) => priority(S[a.w]) - priority(S[b.w]));
  const items = [];
  const used = new Set();
  const counts = { listen: 0, order: 0, fill: 0 };
  for (const word of candidates) {
    const key = word.l + '/' + [...word.w].length;
    const list = [...peers.get(key)];
    const typeOrder = shuffle(Object.keys(TYPES)).sort((a, b) => counts[a] - counts[b]);
    let item;
    for (const type of typeOrder) {
      for (const id of shuffle([...examples.get(word.w)])) {
        const sentence = pool.get(id);
        const plain = sentence.tokens.map(([token]) => token).join('');
        if (used.has(plain)) continue;
        item = makeItem(type, word, sentence, sentences, list);
        if (item) {
          used.add(plain);
          counts[type]++;
          items.push(item);
          break;
        }
      }
      if (item) break;
    }
    if (items.length === 10) break;
  }
  return { items: shuffle(items), pos: 0, missed: [], queued: false };
}

export function resetPractice() {
  request++;
  session = null;
  view.innerHTML = '<h2>Luyện câu</h2><button class="btn pri" data-action="start">Bắt đầu 10 câu</button>';
}

export function resumePractice() {
  const item = session?.items[session.pos];
  if (item?.type === 'listen' && item.correct == null) playSentence(item.sentence.id);
}

async function start() {
  const current = ++request;
  const { levels, program } = cfg;
  session = null;
  stopAudio();
  view.textContent = 'Đang tải câu luyện tập…';
  try {
    const [words, datasets] = await Promise.all([
      loadLevels(levels, program), Promise.all(levels.map(loadSentences))
    ]);
    if (current !== request) return;
    session = makeSession(words, new Map(levels.map((level, i) => [level, datasets[i]])));
    if (session.items.length !== 10) throw new Error();
    render(true);
  } catch {
    if (current !== request) return;
    resetPractice();
    view.insertAdjacentHTML('beforeend', '<p>Không tải đủ câu luyện tập. Hãy thử lại.</p>');
  }
}

function render(advance = false) {
  const { items, pos, missed, queued } = session;
  const item = items[pos];
  if (!item) {
    view.innerHTML = `<h2>Kết quả</h2><p>Đúng ${items.length - missed.length}/${items.length} câu.</p>
      ${missed.length ? `<h3>Các câu trả lời sai</h3><div class="sentence-examples">${missed.map(({ sentence, word }) =>
        `<div class="sentence-example">${sentenceDetails(sentence, word)}${audioButtons(sentence.id)}</div>`).join('')}</div>` : ''}
      <div class="actions">
      ${missed.length ? `<button class="btn pri" data-action="review" ${queued ? 'disabled' : ''}>Đưa các từ sai vào ôn hôm nay</button>` : ''}
      <button class="btn" data-action="start">Luyện lượt mới</button></div>
      ${queued ? '<p role="status">Đã đưa các từ sai vào ôn hôm nay.</p>' : ''}`;
    if (advance) view.querySelector('button:not([disabled])').focus();
    return;
  }

  const { type, sentence, word, correct, pick } = item;
  const answered = correct != null;
  let prompt = '';
  if (type === 'fill' && !answered) {
    prompt += `<p class="sentence-hanzi hz" lang="zh-CN">${sentence.chinese.split(word).map(esc).join('<span aria-label="chỗ trống">＿</span>')}</p>`;
  }
  if (type !== 'listen' && !answered) prompt += `<p>${esc(meaning(sentence))}</p>`;
  if (type === 'order' && !answered) {
    const chip = i => `<button class="btn hz" lang="zh-CN" data-chip="${i}">${esc(item.tokens[i])}</button>`;
    prompt += `<p class="qlabel">Chạm vào từng từ để xếp câu. Chạm lại để trả từ về.</p>
      <div class="sentence-chips placed" role="group" aria-label="Các từ đã xếp">${item.placed.map(chip).join('')}</div>
      <div class="sentence-chips" role="group" aria-label="Các từ để chọn">${item.chips.filter(i => !item.placed.includes(i)).map(chip).join('')}</div>`;
  }
  if (item.options) {
    prompt += `<div class="opts ${type === 'fill' ? 'hzs' : ''}">${item.options.map((option, i) => {
      const state = answered ? (option === item.answer ? 'right' : pick === i ? 'wrong' : '') : pick === i ? 'picked' : '';
      return `<button class="opt ${type === 'fill' ? 'hz hzopt' : ''} ${state}" data-choice="${i}"
        aria-pressed="${pick === i}" ${answered ? 'disabled' : ''}>${esc(option)}</button>`;
    }).join('')}</div>`;
  }
  view.innerHTML = `<p class="meta">Câu ${pos + 1}/${items.length}</p>
    <h2 tabindex="-1">${TYPES[type]}</h2>
    ${type === 'listen' ? audioButtons(sentence.id) : ''}
    ${prompt}
    ${answered ? `<div class="verdict ${correct ? 'ok' : 'no'}">${correct ? 'Chính xác' : 'Chưa đúng'}</div>
      <div class="sentence-example">${sentenceDetails(sentence, word)}${type === 'listen' ? '' : audioButtons(sentence.id)}</div>` : ''}
    <div class="actions"><button class="btn pri" data-action="${answered ? 'next' : 'check'}"
      ${!answered && (type === 'order' ? !item.placed.length : pick == null) ? 'disabled' : ''}>${answered ? 'Tiếp' : 'Kiểm tra'}</button></div>
    <p class="kbd">${item.options && !answered ? '1–4 để chọn · ' : ''}Phím cách để nghe lại · Enter để ${answered ? 'sang câu tiếp' : 'kiểm tra'}</p>`;
  if (advance) {
    view.querySelector('h2').focus();
    if (type === 'listen' && !$('#v-practice').hidden) playSentence(sentence.id);
  }
}

function check(item) {
  if (item.correct != null) return;
  if (item.type === 'order') {
    if (!item.placed.length) return;
    item.correct = item.placed.map(i => item.tokens[i]).join('') === item.sentence.chinese.replace(/[\p{P}\s]/gu, '');
  } else {
    if (item.pick == null) return;
    item.correct = item.options[item.pick] === item.answer;
  }
  if (!item.correct) session.missed.push(item);
  render();
  view.querySelector('[data-action="next"]').focus();
  if (item.type !== 'listen') playSentence(item.sentence.id);
}

function choose(item, i) {
  if (item.correct != null || item.options?.[i] == null) return;
  item.pick = i;
  render();
  view.querySelector('[data-choice="' + i + '"]').focus();
}

view.addEventListener('click', event => {
  const button = event.target.closest('button');
  if (!button) return;
  const action = button.dataset.action;
  if (action === 'start') return start();
  if (action === 'review' && !session.queued) {
    reviewToday(session.missed.map(item => item.word));
    session.queued = true;
    view.dispatchEvent(new Event('review-today', { bubbles: true }));
    render(true);
  }
  const item = session?.items[session.pos];
  if (!item) return;
  if (button.dataset.choice != null) choose(item, +button.dataset.choice);
  if (button.dataset.chip != null && item.correct == null) {
    const i = +button.dataset.chip;
    const index = item.placed.indexOf(i);
    if (index < 0) item.placed.push(i);
    else item.placed.splice(index, 1);
    render();
    if (event.detail === 0) view.querySelector('[data-chip="' + i + '"]').focus();
  }
  if (action === 'check') check(item);
  if (action === 'next') {
    stopAudio();
    session.pos++;
    render(true);
  }
});

document.addEventListener('keydown', event => {
  const item = session?.items[session.pos];
  if (!item || $('#v-practice').hidden || event.altKey || event.ctrlKey || event.metaKey || event.isComposing) return;
  const { key } = event;
  if (!/^[1-4]$/.test(key) && key !== ' ' && key !== 'Enter') return;
  if (event.target.closest('.tabs button')) return;
  if (key === 'Enter' && event.target.closest('button[data-sentence]')) return;
  if (key === 'Enter' && event.target.closest('button[data-chip]') && item.placed.length < item.tokens.length) return;
  event.preventDefault();
  if (event.repeat) return;
  if (key === ' ') playSentence(item.sentence.id);
  else if (key === 'Enter') {
    if (item.correct == null) check(item);
    else view.querySelector('[data-action="next"]').click();
  } else choose(item, Number(key) - 1);
});

resetPractice();
