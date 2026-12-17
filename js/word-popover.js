import { $, esc } from './ui.js';
import { levelOf, levelName, loadLevels } from './data.js';
import { cfg, S, countWordTap } from './store.js';
import { today, reviewToday, savedWord, saveWord } from './srs.js';
import { speak } from './audio.js';

const dialog = $('#word-popover');
const details = $('#word-details');
const action = $('#word-action');
let anchor;

function position() {
  if (!dialog.open || !anchor?.isConnected) return;
  const rect = anchor.getBoundingClientRect();
  const left = Math.max(8, Math.min(rect.left, window.innerWidth - dialog.offsetWidth - 8));
  const top = rect.bottom + 6 + dialog.offsetHeight <= window.innerHeight - 8
    ? rect.bottom + 6 : Math.max(8, rect.top - dialog.offsetHeight - 6);
  dialog.style.setProperty('--word-left', `${left}px`);
  dialog.style.setProperty('--word-top', `${top}px`);
}

function renderAction(word, level) {
  const card = S[word];
  const due = card?.[0] <= today();
  const saved = Boolean(savedWord(word));
  action.disabled = level ? due : saved;
  action.textContent = level ? (due ? 'Đã có trong lượt ôn hôm nay' : card ? 'Ôn lại hôm nay' : 'Lưu để học')
    : saved ? 'Đã lưu trong sổ từ' : 'Lưu vào sổ từ';
}

async function openWord(button) {
  anchor = button;
  const { word, pinyin, meaning, source } = button.dataset;
  const level = levelOf(word);
  const fallback = meaning || 'Chưa có nghĩa.';
  $('#word-title').textContent = word;
  $('#word-pinyin').textContent = pinyin;
  $('#word-level').textContent = level ? 'HSK ' + levelName(level) : 'Ngoài HSK 3.0';
  details.textContent = level ? 'Đang tải nghĩa…' : fallback;
  renderAction(word, level);
  action.onclick = () => {
    if (level) reviewToday([word]);
    else saveWord(word, pinyin, fallback, source);
    renderAction(word, level);
    $('#word-close').focus();
    document.dispatchEvent(new Event('word-review-changed'));
  };
  dialog.showModal();
  position();
  if (countWordTap() >= 3) document.querySelectorAll('.word-tap-hint').forEach(hint => { hint.hidden = true; });
  if (!level) return;
  try {
    const words = await loadLevels([level]);
    if (anchor !== button) return;
    const entry = words.find(entry => entry.w === word);
    if (!entry) throw new Error();
    $('#word-pinyin').textContent = pinyin || entry.p;
    details.innerHTML = `<div>${esc(entry.v)}</div>${entry.h ? `<div class="hv">Hán Việt: <b>${esc(entry.h)}</b></div>` : ''}`;
  } catch {
    if (anchor === button) details.textContent = 'Không tải được nghĩa tiếng Việt.';
  }
  if (anchor === button) position();
}

export function closeWord() {
  if (!dialog.open) return;
  const button = anchor;
  anchor = undefined;
  dialog.close();
  if (button?.isConnected) button.focus({ preventScroll: true });
}

$('#word-close').onclick = closeWord;
$('#word-speak').onclick = () => { if (anchor) speak(anchor.dataset.word); };
dialog.addEventListener('cancel', event => {
  event.preventDefault();
  closeWord();
});
dialog.addEventListener('click', event => {
  if (event.target !== dialog) return;
  const rect = dialog.getBoundingClientRect();
  if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) closeWord();
});
document.addEventListener('click', event => {
  const button = event.target.closest('.sentence-token');
  if (button && !dialog.open) openWord(button);
});
document.addEventListener('keydown', event => {
  if (dialog.open) event.stopPropagation();
}, { capture: true });
window.addEventListener('resize', position);
window.addEventListener('scroll', position, { passive: true });
