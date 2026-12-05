import { $, esc } from '../../js/ui.js';
import { loadLevels } from '../../js/data.js';
import { S, cfg } from '../../js/store.js';
import { restoreCards } from '../../js/srs.js';

const PAGE_SIZE = 40;
const LABELS = ['Chưa đánh dấu', 'Nhớ', 'Không chắc'];
let words = [];
let offset = 0;
let request = 0;
let loading = false;
let marks = new Map();
const total = [0, 0, 0];

function renderTotal() {
  $('#r-total').textContent = `Đã đánh dấu ${total[1]} từ nhớ · ${total[2]} từ không chắc`;
}

function updateTile(tile) {
  const mark = marks.get(tile.dataset.word) || 0;
  tile.dataset.mark = mark;
  const details = [...tile.children].map(element => element.textContent);
  tile.setAttribute('aria-label', [...details, LABELS[mark]].join(' · '));
}

function renderPage() {
  while (offset < words.length && words.slice(offset, offset + PAGE_SIZE).every(x => S[x.w])) {
    offset += PAGE_SIZE;
  }
  const page = words.slice(offset, offset + PAGE_SIZE).filter(x => !S[x.w]);
  const showMeanings = $('#r-meanings').checked;
  $('#r-status').textContent = page.length
    ? `Trang ${offset / PAGE_SIZE + 1} / ${Math.ceil(words.length / PAGE_SIZE)}`
    : 'Đã xem hết các từ chưa học ở cấp này.';
  $('#r-words').innerHTML = page.map(x =>
    `<button class="restore-tile" data-word="${esc(x.w)}"><span class="hz" lang="zh-CN">${esc(x.w)}</span>${showMeanings
      ? `<span class="restore-pinyin">${esc(x.p)}</span><span class="restore-meaning">${esc(x.v)}</span>`
      : ''}</button>`).join('');
  for (const tile of $('#r-words').children) updateTile(tile);
  $('#r-actions').hidden = !page.length;
  renderTotal();
}

export async function openRestore() {
  const current = ++request;
  const level = +$('#r-level').value;
  offset = 0;
  marks.clear();
  loading = true;
  $('#r-status').textContent = 'Đang tải danh sách từ…';
  $('#r-words').replaceChildren();
  $('#r-actions').hidden = true;
  renderTotal();
  try {
    const result = await loadLevels([level], cfg.program);
    if (current !== request) return;
    words = result.filter(x => !S[x.w]);
    loading = false;
    renderPage();
  } catch {
    if (current === request) {
      $('#r-status').textContent = 'Không tải được danh sách từ. Thử chọn lại cấp hoặc tải lại trang.';
    }
  }
}

export function resetRestore() {
  total.fill(0);
  if (!$('#v-restore').hidden) openRestore();
}

export function initRestore(onSave) {
  $('#r-level').onchange = openRestore;
  $('#r-meanings').onchange = () => { if (!loading) renderPage(); };
  $('#r-words').onclick = event => {
    const tile = event.target.closest('button[data-word]');
    if (!tile) return;
    const word = tile.dataset.word;
    const mark = ((marks.get(word) || 0) + 1) % LABELS.length;
    if (mark) marks.set(word, mark);
    else marks.delete(word);
    updateTile(tile);
  };
  function advance() {
    offset += PAGE_SIZE;
    marks.clear();
    renderPage();
  }
  $('#r-save').onclick = () => {
    const created = restoreCards(marks);
    total[1] += created[1];
    total[2] += created[2];
    if (created[1] || created[2]) onSave();
    advance();
  };
  $('#r-skip').onclick = advance;
}
