import { $, esc } from '../../js/ui.js';
import { firebaseConfig } from '../../js/firebase-config.js';
import { G, X, meta } from '../../js/store.js';
import { counts, streak, today, savedWord } from '../../js/srs.js';
import { loadGrammarIndex, grammarDue, grammarNew } from '../../js/grammar.js';
import { renderStats } from '../learn/learn.js';

const view = $('#v-home');
const DAY_MS = 86400000;
const DISMISS_KEY = 'hsk-home-install-dismissed';
let grammarIndex = null;
let indexRequest = null;
let installPrompt;

const weekdays = ['Chủ Nhật', 'Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy'];
const dayDate = day => new Date(day * DAY_MS);
const dayLabel = day => {
  const d = dayDate(day);
  return `${d.getUTCDate()}/${d.getUTCMonth() + 1}`;
};
const total = value => value ? (value.r || 0) + (value.n || 0) : 0;

function wordBookDue() {
  const d = today();
  return Object.entries(X.cards).filter(([word, card]) => savedWord(word) && card[0] <= d).length;
}

function grammarCounts() {
  const due = grammarDue();
  if (!grammarIndex) return { due, fresh: null, levels: [] };
  const points = Object.entries(grammarIndex).flatMap(([level, rows]) => rows.map(row => ({ ...row, level })));
  const levels = Object.entries(grammarIndex).map(([level, rows]) => ({
    level,
    learned: rows.filter(row => G[row.id]).length,
    size: rows.length
  }));
  return { due, fresh: grammarNew(points).length, levels };
}

function ensureGrammarIndex() {
  if (grammarIndex || indexRequest) return;
  indexRequest = loadGrammarIndex().then(index => {
    grammarIndex = index;
    if (!view.hidden) renderHome();
  }).catch(() => {}).finally(() => { indexRequest = null; });
}

function nums(parts) {
  return parts.map(([n, text, hot]) =>
    `<div class="num-box${hot && n ? ' hot' : ''}"><b>${n ?? '…'}</b><span>${text}</span></div>`).join('');
}

function setButton(button, work, label, doneLabel) {
  button.textContent = work ? label : doneLabel;
  button.classList.toggle('pri', Boolean(work));
}

function heatmap() {
  const d = today();
  const days = Array.from({ length: 30 }, (_, i) => d - 29 + i);
  const values = days.map(day => total(meta.days[day]));
  const max = Math.max(...values, 1);
  const cells = days.map((day, i) => {
    const n = values[i];
    const level = n === 0 ? 0 : Math.min(4, Math.ceil(n / max * 4));
    const date = dayDate(day);
    const title = `${weekdays[date.getUTCDay()]}, ${dayLabel(day)}: ${n ? n + ' thẻ' : 'chưa học'}`;
    return `<i class="home-heat l${level}${day === d ? ' today' : ''}" title="${title}" aria-label="${title}"></i>`;
  }).join('');
  let reviews = 0, fresh = 0, active = 0;
  for (let day = d - 6; day <= d; day++) {
    const value = meta.days[day];
    if (!value) continue;
    reviews += value.r || 0;
    fresh += value.n || 0;
    if (total(value)) active++;
  }
  return `<div class="home-heatmap" role="img" aria-label="Số thẻ đã làm trong 30 ngày gần nhất">${cells}</div>
    <div class="home-heat-axis"><span>${dayLabel(d - 29)}</span><span>Hôm nay</span></div>
    <p class="count">7 ngày qua: <b>${reviews}</b> lượt ôn · <b>${fresh}</b> từ mới · học <b>${active}</b>/7 ngày</p>`;
}

function signedIn() {
  return $('#account-button').dataset.signedIn === 'true';
}

function nudges() {
  let html = '';
  if (firebaseConfig && !signedIn() && !$('#sign-in').hidden) {
    html += `<div class="home-note"><p>Đăng nhập Google để lưu tiến độ và học trên nhiều máy.</p>
      <button type="button" class="btn" data-home="sign-in">Đăng nhập Google</button></div>`;
  }
  const standalone = window.matchMedia('(display-mode: standalone)').matches || navigator.standalone;
  let dismissed = false;
  try { dismissed = localStorage.getItem(DISMISS_KEY) === '1'; } catch {}
  const ios = /iPhone|iPad|iPod/i.test(navigator.userAgent)
    || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  if (!standalone && !dismissed && (installPrompt || ios)) {
    html += `<div class="home-note"><p>${installPrompt ? 'Cài lên màn hình chính để mở nhanh như một app và học cả khi không có mạng.'
      : 'Cài lên màn hình chính: mở trang trong Safari, chạm Chia sẻ → Thêm vào MH chính.'}</p>
      <div class="home-note-actions">${installPrompt ? '<button type="button" class="btn" data-home="install">Cài đặt</button>' : ''}
      <button type="button" class="btn ghost" data-home="dismiss-install">Để sau</button></div></div>`;
  }
  return html;
}

export function renderHome() {
  if (view.hidden) return;
  ensureGrammarIndex();
  renderStats();
  const d = today();
  const date = dayDate(d);
  const words = counts();
  const bookDue = wordBookDue();
  const wordDue = words.due - bookDue;
  const grammar = grammarCounts();
  const days = streak();

  const wordWork = wordDue + words.newLeft;
  const grammarWork = grammar.due + (grammar.fresh ?? 0);
  const allDone = !wordWork && !bookDue && grammar.fresh !== null && !grammarWork;
  const bookSize = Object.values(X.words).filter(word => !word.del).length;

  $('#home-greeting').innerHTML = `<div><p class="home-date">${weekdays[date.getUTCDay()]}, ${dayLabel(d)}</p>
    <p class="home-streak">${days ? `🔥 <b>${days}</b> ngày liên tiếp` : 'Bắt đầu chuỗi mới hôm nay'}</p></div>
    ${allDone ? '<p class="home-done">Xong hết việc hôm nay 🎉</p>' : ''}`;

  $('#home-words-nums').innerHTML = nums([[wordDue, 'cần ôn', true], [words.newLeft, 'từ mới còn lại'], [words.done, 'đã làm hôm nay']]);
  setButton($('#home-words-go'), wordWork, 'Học từ', 'Học thêm từ mới');

  $('#home-grammar-nums').innerHTML = nums([[grammar.due, 'cần ôn', true], [grammar.fresh, 'điểm mới còn lại']]);
  setButton($('#home-grammar-go'), grammarWork, 'Ôn ngữ pháp', 'Mở danh sách');
  $('#home-grammar-go').dataset.go = grammarWork ? 'grammar-review' : 'grammar';

  $('#home-book-nums').innerHTML = nums([[bookDue, 'cần ôn', true], [bookSize, 'từ đã lưu']]);
  $('#home-book-hint').textContent = bookSize
    ? 'Từ trong sổ được ôn cùng lượt học từ vựng.'
    : 'Chạm vào một từ trong câu ví dụ để lưu những từ ngoài HSK bạn muốn nhớ.';

  $('#home-practice-nums').innerHTML = nums([[meta.days[d]?.p || 0, 'câu đã luyện hôm nay']]);
  $('#home-practice').classList.toggle('home-suggest', allDone);
  $('#home-practice button').classList.toggle('pri', allDone);

  $('#home-activity').innerHTML = `<header class="home-card-head"><span class="home-icon hz" aria-hidden="true">日</span><h2 id="home-activity-title">30 ngày gần nhất</h2></header>${heatmap()}`;

  $('#home-grammar-progress').innerHTML = grammar.levels.map(({ level, learned, size }) =>
    `<div class="lv"><span>HSK ${esc(level)}</span><div class="track"><i class="m" style="width:${learned / size * 100}%"></i></div><span>${learned} / ${size}</span></div>`
  ).join('') || '<p class="count">Đang tải ngữ pháp…</p>';

  $('#home-nudges').innerHTML = nudges();
}

export function initHome(go) {
  view.addEventListener('click', async event => {
    const target = event.target.closest('[data-go], [data-home]');
    if (!target) return;
    const action = target.dataset.home;
    if (action === 'sign-in') return $('#sign-in').click();
    if (action === 'install') {
      const prompt = installPrompt;
      installPrompt = undefined;
      renderHome();
      try { await prompt?.prompt(); } catch {}
      return;
    }
    if (action === 'dismiss-install') {
      try { localStorage.setItem(DISMISS_KEY, '1'); } catch {}
      return renderHome();
    }
    go(target.dataset.go);
  });
  window.addEventListener('beforeinstallprompt', event => {
    installPrompt = event;
    renderHome();
  });
  window.addEventListener('appinstalled', () => {
    installPrompt = undefined;
    renderHome();
  });
  // Sign-in state lives in the header; re-render the nudge when it flips.
  new MutationObserver(() => renderHome()).observe($('#account-button'), { attributes: true, attributeFilter: ['data-signed-in'] });
}
