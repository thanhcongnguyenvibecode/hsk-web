import { $, esc, fmt, shortVi } from '../../js/ui.js';
import { LEVELS, hasLevel, levelName, loadLevels, strip } from '../../js/data.js';
import { S, cfg } from '../../js/store.js';
import { today, stateOf, savedWords, deleteWord } from '../../js/srs.js';
import { canSpeak, speak } from '../../js/audio.js';
import { audioButtons, loadSourceSentence, sentenceDetails, showExamples } from '../../js/sentences.js';

const LABELS = { new: 'Chưa học', lrn: 'Đang học', mat: 'Đã vững', bad: 'Hay quên' };
let request = 0;
let searchTimer;
const book = $('#word-book');
const bookFilter = $('#word-book-filter');

export function refreshWordBook() {
  const words = savedWords();
  bookFilter.innerHTML = `Sổ từ<span class="dict-long"> của tôi</span> (${words.length})`;
  if (!book.hidden && !$('#v-dict').hidden) renderDict();
}

function renderBook(words, entered, query) {
  const rows = words.filter(word => !query || word.w.includes(entered) || strip(word.p + ' ' + word.v).includes(query));
  $('#dcount').textContent = rows.length ? `${rows.length} từ` : query ? 'Không tìm thấy từ.' : 'Chưa lưu từ nào.';
  book.innerHTML = rows.map(({ w, p, v }) => `<article class="dict-book-entry">
    <h3 class="hz" lang="zh-CN">${esc(w)}</h3><div class="sentence-pinyin">${esc(p)}</div><div>${esc(v)}</div>
    <div class="dict-word-source" hidden></div><button type="button" class="btn" data-delete="${esc(w)}">Xóa từ</button></article>`).join('');
  const elements = book.querySelectorAll('.dict-word-source');
  rows.forEach(async ({ w, src }, i) => {
    if (!src) return;
    try {
      const sentence = await loadSourceSentence(src);
      const element = elements[i];
      if (!sentence || !element.isConnected) return;
      element.innerHTML = `<div class="sentence-example">${sentenceDetails(sentence, w)}${audioButtons(src)}</div>`;
      element.hidden = false;
    } catch {}
  });
}

export async function renderDict() {
  const entered = $('#q').value.trim();
  const query = strip(entered);
  const compact = query.replace(/\s/g, '');
  const level = +$('#fl').value;
  const status = $('#fs').value;
  const levels = level ? [level] : LEVELS;
  const current = ++request;
  const saved = savedWords();
  bookFilter.innerHTML = `Sổ từ<span class="dict-long"> của tôi</span> (${saved.length})`;
  const bookActive = bookFilter.getAttribute('aria-pressed') === 'true';
  book.hidden = !bookActive;
  $('#dbody').closest('table').hidden = bookActive;
  $('#fl').hidden = $('#fs').hidden = bookActive;
  if (bookActive) return renderBook(saved, entered, query);

  if (!levels.every(level => hasLevel(level, cfg.program))) {
    $('#dcount').textContent = 'Đang tải danh sách từ…';
    $('#dbody').replaceChildren();
  }

  let words;
  try {
    words = await loadLevels(levels, cfg.program);
  } catch {
    if (current === request) {
      $('#dcount').textContent = 'Không tải được danh sách từ. Thử tải lại trang.';
    }
    return;
  }
  if (current !== request) return;

  const rows = words.filter(x => (status === 'all' || stateOf(x.w) === status)
    && (!query || x.w.includes(entered) || x.k.includes(compact) || x.sv.includes(query)));
  if (status === 'bad') rows.sort((a, b) => S[b.w][4] - S[a.w][4]);
  $('#dcount').textContent = rows.length + ' từ' + (rows.length > 300 ? ' · hiện 300 từ đầu, gõ để lọc thêm' : '');

  const day = today();
  $('#dbody').innerHTML = rows.slice(0, 300).map(x => {
    const state = stateOf(x.w);
    const card = S[x.w];
    let label = LABELS[state];
    if (card) label += ' · ' + (card[4] ? 'quên ' + card[4] + ' lần' : 'ôn sau ' + fmt(Math.max(0, card[0] - day)));
    return `<tr class="dict-row" data-w="${esc(x.w)}" data-level="${x.l}">
      <td class="dict-word-cell"><button type="button" class="word-link hz" lang="zh-CN" aria-expanded="false">${esc(x.w)}</button></td><td>${esc(x.p)}</td><td>${esc(x.h)}</td>
      <td>${esc(shortVi(x.v, 3))}</td><td>${levelName(x.l)}</td><td><span class="dict-status ${state}">${esc(label)}</span></td>
    </tr>`;
  }).join('');
}

$('#q').addEventListener('input', () => {
  request++;
  clearTimeout(searchTimer);
  searchTimer = setTimeout(renderDict, 150);
});
$('#fl').onchange = renderDict;
$('#fs').onchange = renderDict;
bookFilter.onclick = () => {
  bookFilter.setAttribute('aria-pressed', String(bookFilter.getAttribute('aria-pressed') !== 'true'));
  renderDict();
};
book.addEventListener('click', event => {
  const button = event.target.closest('[data-delete]');
  if (!button || !window.confirm(`Xóa “${button.dataset.delete}” khỏi sổ từ?`)) return;
  deleteWord(button.dataset.delete);
  document.dispatchEvent(new Event('word-review-changed'));
  bookFilter.focus();
});
$('#dbody').addEventListener('click', event => {
  const row = event.target.closest('tr[data-w]');
  if (!row) return;
  const button = row.querySelector('button');
  const open = button.getAttribute('aria-expanded') === 'true';
  button.setAttribute('aria-expanded', String(!open));
  if (open) {
    row.nextElementSibling.remove();
    return;
  }
  row.insertAdjacentHTML('afterend', '<tr class="dict-examples" hidden><td colspan="6"><div class="sentence-examples"></div></td></tr>');
  const detail = row.nextElementSibling;
  showExamples(detail.querySelector('div'), { w: row.dataset.w, l: +row.dataset.level })
    .then(id => { detail.hidden = !id; });
  if (canSpeak()) speak(row.dataset.w);
});
