import { $, esc, fmt, shortVi } from '../ui.js';
import { LEVELS, hasLevel, loadLevels, strip } from '../data.js';
import { S, cfg } from '../store.js';
import { today, stateOf } from '../srs.js';
import { canSpeak, speak } from '../audio.js';
import { showExamples } from '../sentences.js';

const LABELS = { new: 'Chưa học', lrn: 'Đang học', mat: 'Đã vững', bad: 'Hay quên' };
let request = 0;
let searchTimer;

export async function renderDict() {
  const entered = $('#q').value.trim();
  const query = strip(entered);
  const compact = query.replace(/\s/g, '');
  const level = +$('#fl').value;
  const status = $('#fs').value;
  const levels = level ? [level] : LEVELS;
  const current = ++request;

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
    return `<tr class="click" data-w="${esc(x.w)}" data-level="${x.l}">
      <td class="w"><button type="button" class="dict-word hz" lang="zh-CN" aria-expanded="false">${esc(x.w)}</button></td><td>${esc(x.p)}</td><td>${esc(x.h)}</td>
      <td>${esc(shortVi(x.v, 3))}</td><td>${x.l}</td><td><span class="st ${state}">${esc(label)}</span></td>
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
