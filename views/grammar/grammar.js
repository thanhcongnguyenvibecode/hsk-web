import { $, esc } from '../../js/ui.js';
import { strip } from '../../js/data.js';
import { G } from '../../js/store.js';
import { today } from '../../js/srs.js';
import { playSentence, speak, stopAudio } from '../../js/audio.js';
import { audioButtons, loadGrammarSentences, tokenText } from '../../js/sentences.js';
import { makeOrder, orderChips, orderMatches, moveChip } from '../../js/order.js';
import {
  loadGrammarIndex, loadGrammarLevel, loadGrammarReview, grammarDue, grammarNew,
  grammarQueue, grammarState, markGrammar, gradeGrammar, grammarFill
} from '../../js/grammar.js';

const tab = $('#v-grammar');
const list = $('#grammar-list');
const filter = $('#grammar-level');
const search = $('#grammar-query');
const rows = $('#grammar-rows');
const panel = $('#grammar-panel');
const states = { new: 'Chưa học', lrn: 'Đang học', mat: 'Đã biết' };
const marks = new Map();
let index, detail, session, item, quick = false, listRequest = 0, panelRequest = 0;
let detailOrder = [];

const allPoints = () => Object.entries(index).flatMap(([level, points]) => points.map(point => ({ ...point, level })));
const nextButton = () => panel.querySelector('[data-action="next"]');

function renderCounts() {
  const due = grammarDue();
  $('#grammar-link').textContent = `Ngữ pháp: ${due} cần ôn`;
  if (!index) return;
  $('#grammar-count').textContent = `${due} điểm cần ôn · ${grammarNew(allPoints()).length} điểm mới hôm nay`;
}

export function refreshGrammar() {
  renderCounts();
  if (tab.hidden) return;
  if (detail) renderDetail();
  else if (!list.hidden) return renderList();
}

export function resetGrammar() {
  if (!tab.hidden && !panel.hidden) stopAudio();
  panelRequest++;
  detail = session = item = null;
  detailOrder = [];
  marks.clear();
  list.hidden = false;
  panel.hidden = true;
  panel.replaceChildren();
  setQuickControls(false);
  return refreshGrammar();
}

async function readIndex() {
  index ??= await loadGrammarIndex();
  const known = new Set([...filter.options].map(option => option.value));
  for (const level of Object.keys(index)) {
    if (!known.has(level)) filter.add(new Option('HSK ' + level, level));
  }
  renderCounts();
}

async function renderList() {
  const request = ++listRequest;
  const query = strip(search.value.trim());
  if (!index || query) rows.textContent = 'Đang tải điểm ngữ pháp…';
  try {
    await readIndex();
    if (request !== listRequest || list.hidden) return;
    const levels = filter.value ? [filter.value] : Object.keys(index);
    const content = query ? await Promise.all(levels.map(loadGrammarLevel)) : null;
    if (request !== listRequest || list.hidden) return;
    rows.innerHTML = levels.map((level, i) => {
      const matched = (content?.[i] ?? index[level]).filter(point =>
        (!quick || !G[point.id]) && (!query || strip([point.title, point.formula, point.forms].join(' ')).includes(query)));
      if (!matched.length) return '';
      const groups = new Map();
      for (const point of matched) {
        if (!groups.has(point.cat)) groups.set(point.cat, []);
        groups.get(point.cat).push(point);
      }
      return `<section class="grammar-group"><h2>HSK ${level}</h2>${[...groups].map(([cat, points]) =>
        `<h3>${esc(cat)}</h3>${points.map(point => row(point, level)).join('')}`).join('')}</section>`;
    }).join('') || `<p>${quick && !query ? 'Cấp này không còn điểm mới để đánh dấu.' : 'Không tìm thấy điểm ngữ pháp.'}</p>`;
    $('#grammar-quick-save').disabled = !marks.size;
  } catch {
    if (request !== listRequest) return;
    rows.innerHTML = '<p>Không tải được danh sách ngữ pháp.</p><button class="btn" data-action="retry">Thử lại</button>';
  }
}

function row({ id, title }, level) {
  const mark = marks.get(id) || 0;
  const state = grammarState(id);
  const label = quick ? ['Chưa đánh dấu', 'Đã biết', 'Chưa chắc'][mark] : states[state];
  return `<button class="grammar-row" data-id="${esc(id)}" data-level="${level}"
    data-mark="${mark}"><i class="grammar-dot ${state}" aria-hidden="true"></i><span>${esc(title)}</span>
    <small>${label}</small></button>`;
}

function openPanel() {
  stopAudio();
  list.hidden = true;
  panel.hidden = false;
  panel.innerHTML = '<p role="status">Đang tải điểm ngữ pháp…</p>';
  return ++panelRequest;
}

function closePanel(focusId) {
  const rendered = resetGrammar();
  if (focusId) {
    rendered?.then(() => rows.querySelector(`[data-id="${CSS.escape(focusId)}"]`)?.focus());
  } else $('#grammar-start').focus();
}

function highlight({ zh, hl }) {
  const patterns = [...new Set([hl].flat())].sort((a, b) => b.length - a.length);
  const regex = new RegExp('(' + patterns.map(s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|') + ')', 'g');
  return zh.split(regex).map((text, i) => i % 2 ? `<mark>${esc(text)}</mark>` : esc(text)).join('');
}

function exampleText(example, reveal = true) {
  return `<div class="sentence-hanzi hz" lang="zh-CN">${highlight(example)}</div>
    <div class="sentence-pinyin">${esc(example.py)}</div>
    ${reveal ? `<div>${esc(example.vi)}</div>` : ''}`;
}

async function showTokens(examples) {
  const lines = [...panel.querySelectorAll('.sentence-hanzi')];
  if (!examples.some(example => example.sid)) return;
  try {
    const sentences = await loadGrammarSentences();
    examples.forEach((example, i) => {
      const sentence = sentences.get(example.sid);
      if (sentence && lines[i]?.isConnected) lines[i].innerHTML = tokenText(sentence, { highlights: [example.hl].flat() });
    });
  } catch {}
}

function exampleAudio(example, i) {
  return example.sid ? audioButtons(example.sid) : `<div class="sentence-audio"><button type="button"
    class="spk" data-voice="${i}" aria-label="Nghe câu" title="Nghe câu">▶</button></div>`;
}

const play = (example, slow) => example.sid ? playSentence(example.sid, { slow }) : speak(example.zh);

function explanation(point, heading = 'h2') {
  return `<${heading}${heading === 'h2' ? ' tabindex="-1"' : ''}>${esc(point.title)}</${heading}>
    <p class="grammar-formula">${esc(point.formula)}</p><p>${esc(point.explain)}</p>`;
}

function adjacentPoint(id, offset) {
  const position = detailOrder.findIndex(point => point.id === id);
  return position < 0 ? null : detailOrder[position + offset];
}

function detailButton(point, label, action) {
  return point ? `<button class="btn" data-action="${action}" data-id="${esc(point.id)}"
    data-level="${esc(point.level)}">${label}<small>${esc(point.title)}</small></button>` : '';
}

function renderDetail() {
  const card = G[detail.id];
  panel.innerHTML = `<button class="btn" data-action="back">Quay lại danh sách</button>
    <p class="meta">HSK ${detail.level} · ${esc(detail.cat)}</p>
    ${explanation(detail)}<div class="sentence-examples">${detail.examples.map((example, i) =>
    `<div class="sentence-example">${exampleText(example)}${exampleAudio(example, i)}</div>`).join('')}</div>
    ${card ? `<p role="status">${grammarState(detail.id) === 'mat' ? 'Đã biết điểm này. ' : ''}Lần ôn tới: ${new Intl.DateTimeFormat('vi-VN', { timeZone: 'UTC' })
      .format(card[0] * 86400000)}${card[0] === today() ? ' (hôm nay)' : ''}</p>`
    : '<div class="actions grammar-detail-actions"><button class="btn pri" data-action="learn">Học điểm này</button><button class="btn" data-action="known">Đã biết</button></div>'}
    ${card ? '<div class="actions grammar-detail-actions"><button class="btn pri" data-action="practice">Luyện điểm này</button></div>' : ''}
    <nav class="actions grammar-detail-nav" aria-label="Điểm ngữ pháp liền kề">
      ${detailButton(adjacentPoint(detail.id, -1), '← Điểm trước', 'detail-prev')}
      ${detailButton(adjacentPoint(detail.id, 1), 'Điểm tiếp →', 'detail-next')}
    </nav>`;
  showTokens(detail.examples);
}

async function openDetail(id, level) {
  const request = openPanel();
  detail = session = item = null;
  try {
    const points = await loadGrammarLevel(level);
    if (request !== panelRequest) return;
    detail = points.find(point => point.id === id);
    if (!detail) throw new Error();
    renderDetail();
    panel.scrollIntoView({ block: 'start' });
    panel.querySelector('h2').focus({ preventScroll: true });
  } catch {
    if (request === panelRequest) showError('Không tải được điểm ngữ pháp này.');
  }
}

function showError(message) {
  panel.innerHTML = `<p role="status">${message}</p><button class="btn" data-action="back">Quay lại danh sách</button>`;
}

async function practiceDetail() {
  const point = detail;
  const request = openPanel();
  detail = session = item = null;
  try {
    const review = G[point.id]?.[3] >= 2 ? await loadGrammarReview().catch(() => null) : null;
    if (request !== panelRequest) return;
    session = { queue: [point], pos: 0, review, practiceId: point.id };
    advance();
  } catch {
    if (request === panelRequest) showError('Không tải được bài ôn ngữ pháp.');
  }
}

async function startReview() {
  const request = openPanel();
  detail = session = item = null;
  try {
    await readIndex();
    if (request !== panelRequest) return;
    const queue = grammarQueue(allPoints());
    const wanted = new Set(queue.map(row => row.level));
    const [levels, review] = await Promise.all([
      Promise.all([...wanted].map(loadGrammarLevel)),
      queue.some(row => G[row.id]?.[3] >= 2) ? loadGrammarReview().catch(() => null) : null
    ]);
    if (request !== panelRequest) return;
    const points = new Map(levels.flat().map(point => [point.id, point]));
    session = { queue: queue.map(row => points.get(row.id)), pos: 0, review };
    advance();
  } catch {
    if (request === panelRequest) showError('Không tải được bài ôn ngữ pháp.');
  }
}

function advance() {
  stopAudio();
  const point = session.queue[session.pos];
  if (!point) {
    item = null;
    panel.innerHTML = `<h2>${session.pos ? 'Xong lượt ôn' : 'Hôm nay chưa có điểm cần ôn'}</h2>
      ${session.pos ? `<p>Bạn đã ôn ${session.pos} điểm.</p>` : ''}
      <div class="actions grammar-complete-actions">
        ${session.practiceId ? detailButton(adjacentPoint(session.practiceId, 1), 'Điểm tiếp →', 'detail-next')
          : grammarDue() ? '<button class="btn pri" data-action="review-more">Ôn tiếp</button>' : ''}
        <button class="btn" data-action="back">Quay lại danh sách</button>
      </div>`;
    panel.querySelector('button').focus();
    return;
  }
  const reps = G[point.id]?.[3] ?? 0;
  const example = point.examples[reps % point.examples.length];
  let exercise;
  if (reps >= 2 && session.review && Math.random() < 0.5) {
    const { markers, tokens } = session.review;
    const fill = grammarFill(point, example, markers);
    const order = makeOrder(tokens[example.sid]);
    if (fill && (!order || Math.random() < 0.5)) exercise = { type: 'fill', ...fill };
    else if (order) exercise = { type: 'order', ...order };
  }
  item = { point, example, fresh: reps === 0, type: 'recognize', ...exercise };
  renderReview();
  panel.querySelector('h2').focus();
}

function renderReview() {
  const { point, example, fresh, type, flipped, result, options, answer, pick } = item;
  const graded = result != null;
  const recognize = type === 'recognize';
  const name = recognize ? 'Nhận diện' : type === 'fill' ? 'Điền vào chỗ trống' : 'Sắp xếp câu';
  let content = '';
  if (recognize || graded) content += exampleText(example, flipped || graded) + exampleAudio(example, 0);
  else {
    if (type === 'fill') content += `<p class="sentence-hanzi hz" lang="zh-CN">${esc(item.before)}<span aria-label="chỗ trống">＿</span>${esc(item.after)}</p>`;
    content += `<p>${esc(example.vi)}</p>`;
    if (type === 'order') content += orderChips(item);
  }
  if (options) content += `<div class="opts hzs">${options.map((option, i) =>
    `<button class="opt hz hzopt ${graded && option === answer ? 'right' : graded && i === pick ? 'wrong' : ''}"
      lang="zh-CN" data-pick="${i}" ${graded ? 'disabled' : ''}>${esc(option)}</button>`).join('')}</div>`;
  panel.innerHTML = `<button class="btn" data-action="back">Về danh sách</button>
    <p class="meta">Điểm ${session.pos + 1}/${session.queue.length} · HSK ${point.level}</p>
    <h2 tabindex="-1">${name}</h2>${recognize && !flipped ? '<p>Cấu trúc này dùng để làm gì?</p>' : ''}
    ${content}${graded ? `<p role="status" class="verdict ${result ? 'ok' : 'no'}">${result ? 'Chính xác · Nhớ' : 'Chưa đúng · Chưa biết'}</p>` : ''}
    ${flipped || graded ? explanation(point, 'h3') : ''}
    ${recognize ? (flipped
      ? `<div class="grade">${(fresh ? ['Chưa biết', 'Hơi nhớ', 'Nhớ', 'Biết rõ'] : ['Quên', 'Khó', 'Nhớ', 'Dễ']).map((label, i) =>
        `<button class="btn g${i}" data-grade="${i}">${label}</button>`).join('')}</div>`
      : '<div class="actions"><button class="btn pri" data-action="flip">Lật thẻ</button></div>')
    : graded
      ? '<div class="actions"><button class="btn pri" data-action="next">Tiếp</button></div>'
      : type === 'order' ? `<div class="actions"><button class="btn pri" data-action="check"
        ${item.placed.length ? '' : 'disabled'}>Kiểm tra</button></div>` : ''}
    <p class="kbd">${recognize ? (flipped ? 'Phím 1–4 để chấm' : 'Phím cách để lật')
      : graded ? 'Enter để sang điểm tiếp' : type === 'fill' ? 'Phím 1–4 để chọn' : 'Enter để kiểm tra'} · E để nghe câu</p>`;
  if (recognize || graded) showTokens([example]);
}

function settle(correct) {
  if (item.result != null) return;
  item.result = correct;
  gradeGrammar(item.point.id, correct ? 2 : 0);
  renderCounts();
  renderReview();
  nextButton().focus();
  play(item.example);
}

function setQuickControls(enabled) {
  quick = enabled;
  if (quick && !filter.value) filter.value = filter.options[1]?.value ?? '';
  filter.options[0].disabled = quick;
  $('#grammar-quick').textContent = quick ? 'Thoát đánh dấu' : 'Đánh dấu điểm đã biết';
  $('#grammar-quick').setAttribute('aria-pressed', String(quick));
  $('#grammar-quick-save').hidden = !quick;
  $('#grammar-quick-hint').hidden = !quick;
}

export function initGrammar() {
  filter.onchange = () => {
    if (quick) marks.clear();
    renderList();
  };
  search.oninput = renderList;
  $('#grammar-start').onclick = startReview;
  $('#grammar-quick').onclick = async () => {
    try {
      await readIndex();
      if (!tab.hidden && !list.hidden) {
        marks.clear();
        setQuickControls(!quick);
        renderList();
      }
    } catch { renderList(); }
  };
  $('#grammar-quick-save').onclick = () => {
    markGrammar(marks);
    marks.clear();
    refreshGrammar();
  };
  rows.onclick = event => {
    const button = event.target.closest('button');
    if (!button) return;
    const { id, level, action } = button.dataset;
    if (action === 'retry') return renderList();
    if (!quick) {
      detailOrder = [...rows.querySelectorAll('.grammar-row[data-id]')].map(row => ({
        id: row.dataset.id, level: row.dataset.level, title: row.querySelector('span').textContent
      }));
      return openDetail(id, level);
    }
    if (G[id]) return refreshGrammar();
    const mark = ((marks.get(id) || 0) + 1) % 3;
    if (mark) marks.set(id, mark);
    else marks.delete(id);
    button.dataset.mark = mark;
    button.querySelector('small').textContent = ['Chưa đánh dấu', 'Đã biết', 'Chưa chắc'][mark];
    $('#grammar-quick-save').disabled = !marks.size;
  };
  panel.onclick = event => {
    const button = event.target.closest('button');
    if (!button) return;
    const { action, voice, grade, pick, chip } = button.dataset;
    if (action === 'back') return closePanel(detail?.id ?? session?.practiceId);
    if (action === 'detail-prev' || action === 'detail-next') return openDetail(button.dataset.id, button.dataset.level);
    if (action === 'review-more') return startReview();
    if (detail && action === 'practice' && G[detail.id]) return practiceDetail();
    if (voice != null) return play(detail?.examples[voice] ?? item.example);
    if (detail && (action === 'learn' || action === 'known')) {
      markGrammar([[detail.id, action === 'known' ? 1 : 0]]);
      refreshGrammar();
      panel.querySelector('[data-action="practice"]').focus({ preventScroll: true });
      return;
    }
    if (!item) return;
    if (action === 'flip') {
      item.flipped = true;
      renderReview();
      panel.querySelector('[data-grade]').focus();
    }
    if (grade != null && item.flipped) {
      gradeGrammar(item.point.id, +grade);
      renderCounts();
      session.pos++;
      advance();
    }
    if (pick != null && item.result == null) {
      item.pick = +pick;
      settle(item.options[item.pick] === item.answer);
    }
    if (chip != null && item.result == null) {
      moveChip(item, +chip);
      renderReview();
      if (event.detail === 0) panel.querySelector(`[data-chip="${chip}"]`).focus();
    }
    if (action === 'check' && item.placed.length) settle(orderMatches(item, item.example.zh));
    if (action === 'next') {
      session.pos++;
      advance();
    }
  };
  document.addEventListener('keydown', event => {
    if (!item || tab.hidden || panel.hidden || event.isComposing || event.altKey || event.ctrlKey || event.metaKey) return;
    const { key, target } = event;
    if (target.closest('.tabs, input, select, textarea')) return;
    if (target.closest('.sentence-token') && (key === 'Enter' || key === ' ')) return;
    let button;
    if (key.toLowerCase() === 'e') {
      event.preventDefault();
      if (!event.repeat) play(item.example, event.shiftKey);
      return;
    }
    if (key === ' ' && !target.closest('[data-action="back"], [data-sentence], [data-voice]')) {
      button = panel.querySelector('[data-action="flip"]');
    }
    if (/^[1-4]$/.test(key)) button = panel.querySelector(`[data-grade="${+key - 1}"], [data-pick="${+key - 1}"]:not([disabled])`);
    if (key === 'Enter' && !target.closest('[data-action="back"], [data-sentence], [data-voice]')) {
      if (target.closest('[data-chip]') && item.placed.length < item.tokens.length) return;
      button = nextButton() || panel.querySelector('[data-action="check"]:not([disabled])');
    }
    if (button) {
      event.preventDefault();
      if (!event.repeat) button.click();
    }
  });
  renderCounts();
}
