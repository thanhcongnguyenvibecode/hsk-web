import { $, esc, shuffle } from '../../js/ui.js';
import { loadLevels, levelOf, levelSize } from '../../js/data.js';
import { cfg, S, wordTaps, meta, markDirty } from '../../js/store.js';
import { reviewToday, today } from '../../js/srs.js';
import { playSentence, stopAudio } from '../../js/audio.js';
import { audioButtons, loadSentences, meaning, sentenceDetails } from '../../js/sentences.js';
import { makeOrder, orderMatches, orderChips, moveChip } from '../../js/order.js';
import { learnerLevel, nearCount, listenOptions, fillDecoys } from './distractors.js';

const TYPES = { listen: 'Nghe chọn nghĩa', order: 'Sắp xếp câu', fill: 'Điền từ' };
const WEAK_SLOTS = 3, WEAK_POOL = 15, RECENT = 30;
const view = $('#practice-card');
let session, request = 0;

function makeItem(type, word, sentence, pool, words, near) {
  const item = { type, word: word.w, sentence };
  if (type === 'listen') {
    const options = listenOptions(sentence, pool, word.w, near);
    return options && { ...item, ...options };
  }
  if (type === 'order') {
    const order = makeOrder(sentence.tokens.map(([token]) => token));
    return order && { ...item, ...order };
  }
  const decoys = fillDecoys(word, sentence, words, near);
  if (!decoys) return null;
  return { ...item, answer: word.w, options: shuffle([word.w, ...decoys]) };
}

function makeSession(words, levels) {
  const near = nearCount(learnerLevel(S, cfg.levels, levelOf, levelSize));
  const examples = new Map();
  const pool = new Map();
  for (const { sentences } of levels.values()) for (const [id, sentence] of sentences) pool.set(id, sentence);
  const sentences = [...pool.values()];
  for (const word of words) {
    const data = levels.get(word.l);
    if (Object.hasOwn(data.words, word.w)) examples.set(word.w, data.words[word.w]);
  }
  // meta.seen: sentence id → time it was last answered here. Unseen sentences come first, then the oldest,
  // and the last RECENT sentences are skipped while anything else is left, so sessions rotate through the pool.
  const seen = meta.seen || {};
  const lastSeen = id => seen[id] || 0;
  const recent = new Set(Object.keys(seen).sort((a, b) => seen[b] - seen[a]).slice(0, RECENT));
  const now = Date.now();
  // Weak words: low ease, or a lapse within 14 days (card timestamps record the last change, so this is approximate).
  const weakness = card => {
    const recency = card[4] ? Math.max(0, 1 - (now - card[5]) / (14 * 86400000)) : 0;
    return card[2] - 20 * recency;
  };
  const usable = words.filter(word => examples.has(word.w));
  const studied = usable.filter(word => S[word.w]);
  const weak = shuffle(studied.filter(word => weakness(S[word.w]) < 250))
    .sort((a, b) => weakness(S[a.w]) - weakness(S[b.w])).slice(0, WEAK_POOL);
  const freshness = new Map(usable.map(word => [word.w, Math.min(...examples.get(word.w).map(lastSeen))]));
  const byFreshness = list => shuffle(list).sort((a, b) => freshness.get(a.w) - freshness.get(b.w));

  const items = [];
  const used = new Set();
  const taken = new Set();
  const counts = { listen: 0, order: 0, fill: 0 };
  function add(word, allowRecent) {
    if (taken.has(word.w)) return false;
    const ids = shuffle([...examples.get(word.w)]).sort((a, b) => lastSeen(a) - lastSeen(b))
      .filter(id => allowRecent || !recent.has(id));
    const typeOrder = shuffle(Object.keys(TYPES)).sort((a, b) => counts[a] - counts[b]);
    for (const type of typeOrder) {
      for (const id of ids) {
        const sentence = pool.get(id);
        const plain = sentence.tokens.map(([token]) => token).join('');
        if (used.has(plain)) continue;
        const item = makeItem(type, word, sentence, sentences, words, near);
        if (item) {
          used.add(plain);
          taken.add(word.w);
          counts[type]++;
          items.push(item);
          return true;
        }
      }
    }
    return false;
  }
  function fill(list, limit, allowRecent) {
    for (const word of list) {
      if (items.length >= limit) return;
      add(word, allowRecent);
    }
  }
  // A few weak words first, then studied words whose sentences were practised longest ago,
  // then (only if that runs out) recent sentences and words not studied yet.
  fill(shuffle(weak), WEAK_SLOTS, false);
  fill(byFreshness(studied), 10, false);
  fill(byFreshness(usable), 10, false);
  fill(byFreshness(usable), 10, true);
  return { items: shuffle(items), pos: 0, missed: [], queued: false };
}

// A finished 10-sentence session counts towards the daily goal (cfg.practicePerDay).
export function practiceCounts() {
  const goal = cfg.practicePerDay ?? 1;
  const done = meta.days[today()]?.ps || 0;
  return { goal, done, left: Math.max(0, goal - done) };
}

export function resetPractice() {
  request++;
  session = null;
  view.innerHTML = '<h2>Luyện câu</h2><p class="meta practice-goal"></p><button class="btn pri" data-action="start">Bắt đầu 10 câu</button>';
  renderGoal();
}

// The start screen is built before local data loads, so the goal line refreshes whenever the tab is shown.
function renderGoal() {
  const line = view.querySelector('.practice-goal');
  if (!line) return;
  const { goal, done } = practiceCounts();
  line.hidden = !goal;
  line.textContent = `Hôm nay: ${done} / ${goal} bài · mỗi bài 10 câu`;
}

export const startPractice = () => start();

export function resumePractice() {
  renderGoal();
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
  const exerciseScroll = advance ? 0 : view.querySelector('.practice-exercise')?.scrollTop || 0;
  const { items, pos, missed, queued } = session;
  const item = items[pos];
  if (!item) {
    if (!session.counted) {
      session.counted = true;
      const day = meta.days[today()] || (meta.days[today()] = { r: 0, n: 0, ok: 0 });
      day.ps = (day.ps || 0) + 1;
      meta.t = Date.now();
      markDirty('meta');
    }
    const { goal, done } = practiceCounts();
    view.innerHTML = `<h2>Kết quả</h2><p>Đúng ${items.length - missed.length}/${items.length} câu.</p>
      ${goal ? `<p class="meta">Hôm nay: ${done} / ${goal} bài${done >= goal ? ' · đã đạt mục tiêu' : ''}</p>` : ''}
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
  if (type === 'fill') {
    prompt += `<p class="sentence-hanzi hz" lang="zh-CN">${sentence.chinese.split(word).map(esc).join('<span aria-label="chỗ trống">＿</span>')}</p>`;
  }
  if (type !== 'listen') prompt += `<p>${esc(meaning(sentence))}</p>`;
  if (type === 'order') {
    prompt += orderChips(item);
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
    <div class="practice-exercise">
    ${type === 'listen' ? audioButtons(sentence.id) : ''}
    ${prompt}
    </div>
    <div class="actions practice-actions"><button class="btn pri" data-action="${answered ? 'next' : 'check'}"
      ${!answered && (type === 'order' ? !item.placed.length : pick == null) ? 'disabled' : ''}>${answered ? 'Tiếp' : 'Kiểm tra'}</button></div>
    ${answered ? `<div class="verdict ${correct ? 'ok' : 'no'}">${correct ? 'Chính xác' : 'Chưa đúng'}</div>
      <div class="sentence-example">${sentenceDetails(sentence, word)}${type === 'listen' ? '' : audioButtons(sentence.id)}
      ${wordTaps < 3 ? '<p class="note word-tap-hint">Chạm vào từ để xem nghĩa và lưu lại</p>' : ''}</div>` : ''}
    <p class="kbd">${item.options && !answered ? '1–4 để chọn · ' : ''}Phím cách để nghe lại · Enter để ${answered ? 'sang câu tiếp' : 'kiểm tra'}</p>`;
  if (answered) view.querySelectorAll('[data-chip]').forEach(button => { button.disabled = true; });
  view.querySelector('.practice-exercise').scrollTop = exerciseScroll;
  if (advance) {
    view.querySelector('h2').focus();
    if (type === 'listen' && !$('#v-practice').hidden) playSentence(sentence.id);
  }
}

function check(item) {
  if (item.correct != null) return;
  if (item.type === 'order') {
    if (!item.placed.length) return;
    item.correct = orderMatches(item, item.sentence.chinese);
  } else {
    if (item.pick == null) return;
    item.correct = item.options[item.pick] === item.answer;
  }
  if (!item.correct) session.missed.push(item);
  const d = today();
  const day = meta.days[d] || (meta.days[d] = { r: 0, n: 0, ok: 0 });
  day.p = (day.p || 0) + 1;
  (meta.seen ||= {})[item.sentence.id] = Date.now();
  meta.t = Date.now();
  markDirty('meta');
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
    moveChip(item, i);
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
  if (event.target.closest('.sentence-token') && (key === 'Enter' || key === ' ')) return;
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
