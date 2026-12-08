import { $, esc } from '../../js/ui.js';
import { firebaseConfig } from '../../js/firebase-config.js';
import { G, S, X, cfg, meta } from '../../js/store.js';
import { LEVELS, levelOf, levelSize } from '../../js/data.js';
import { counts, streak, today, savedWord } from '../../js/srs.js';
import { loadGrammarIndex, grammarDue, grammarNew, grammarState } from '../../js/grammar.js';
import { renderStats } from '../learn/learn.js';
import { dialogueCounts } from '../dialogue/dialogue.js';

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
    mature: rows.filter(row => grammarState(row.id) === 'mat').length,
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

// Each level ends at a milestone; the pointer locates progress within the current stretch.
function levelBar(title, note, segments) {
  const learned = segments.reduce((sum, s) => sum + s.learned, 0);
  const size = segments.reduce((sum, s) => sum + s.size, 0);
  const current = segments.find(s => !s.off && s.learned < s.size) ?? segments.findLast(s => !s.off);
  const complete = segments.length > 0 && segments.every(s => s.learned >= s.size);
  const pos = complete ? 1 : current ? Math.max(0, Math.min(1,
    (segments.indexOf(current) + (current.size ? current.learned / current.size : 1)) / segments.length)) : 0;
  const label = `${title}: ${learned} trên ${size}${current ? `, đang ở HSK ${current.level} (${current.learned}/${current.size})` : ''}`;
  return `<section class="home-levelbar-group"><div class="home-levelbar-head"><h3>${title}</h3><span>${learned} / ${size}</span></div>
    <div class="home-stepper" role="img" aria-label="${esc(label)}" style="--pos:${pos * 100}%">
      <div class="home-stepper-line" aria-hidden="true"><i></i></div>
      <span class="home-stepper-start" aria-hidden="true"></span>
      <svg class="home-stepper-pointer" viewBox="0 0 12 8" aria-hidden="true" focusable="false"><path d="M0 0h12L6 8z" fill="currentColor"/></svg>
      ${segments.map((s, index) => `<div class="home-stepper-milestone${s.off ? ' off' : s.learned >= s.size ? ' complete' : s === current ? ' now' : ''}"
        style="left:${(index + 1) / segments.length * 100}%" aria-hidden="true">
        <span class="home-stepper-dot" title="HSK ${esc(s.level)}: ${s.learned} / ${s.size}">${esc(s.level)}</span>
        <span class="home-stepper-label">HSK ${esc(s.level)}</span></div>`).join('')}</div>
    <p class="home-levelbar-note">${current ? `Đang ở <b>HSK ${current.level}</b>: ${current.learned} / ${current.size}` : ''}${note ? ` · ${note}` : ''}</p></section>`;
}

function wordLevels() {
  const levels = LEVELS.map(level => ({ level, learned: 0, mature: 0, size: levelSize(level), off: !cfg.levels.includes(level) }));
  for (const [word, card] of Object.entries(S)) {
    const level = levelOf(word);
    if (!level) continue;
    levels[level - 1].learned++;
    if (card[1] >= 21) levels[level - 1].mature++;
  }
  return levels;
}

function homeRow({ icon, name, go, main, secondary = [], hot = false }) {
  const label = `${name}: ${[main, ...secondary].join(', ')}`;
  return `<button type="button" class="home-row" data-go="${esc(go)}" aria-label="${esc(label)}">
    <span class="home-icon hz" aria-hidden="true">${esc(icon)}</span><span class="home-row-name">${esc(name)}</span>
    <span class="home-row-info"><strong class="home-row-main${hot ? ' hot' : ''}">${esc(main)}</strong>
      ${secondary.length ? `<span class="home-row-sub">${esc(secondary.join(' · '))}</span>` : ''}</span>
    <span class="home-row-arrow" aria-hidden="true">›</span></button>`;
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
  const dialogue = dialogueCounts();
  const days = streak();

  const wordWork = wordDue + words.newLeft;
  const grammarWork = grammar.due + (grammar.fresh ?? 0);
  const todayWork = wordWork + bookDue + grammarWork + dialogue.due;
  const allDone = todayWork === 0 && grammar.fresh !== null;
  const bookSize = Object.values(X.words).filter(word => !word.del).length;

  $('#home-greeting').innerHTML = `<div><p class="home-date">${weekdays[date.getUTCDay()]}, ${dayLabel(d)}</p>
    <p class="home-streak">${days ? `🔥 <b>${days}</b> ngày liên tiếp` : 'Bắt đầu chuỗi mới hôm nay'}</p></div>`;

  $('#home-today-title').textContent = allDone ? 'Xong hết việc hôm nay 🎉' : `Hôm nay: ${todayWork} việc`;
  const [, go, label] = [
    [wordDue + bookDue, 'learn', `Ôn ${wordDue + bookDue} từ`],
    [grammar.due, 'grammar-review', `Ôn ${grammar.due} điểm ngữ pháp`],
    [dialogue.due, 'dialogue-review', `Ôn ${dialogue.due} mẫu câu`],
    [words.newLeft, 'learn', `Học ${words.newLeft} từ mới`],
    [grammar.fresh, 'grammar-review', `Học ${grammar.fresh} điểm ngữ pháp`]
  ].find(([work]) => work > 0) || [0, 'practice', 'Luyện 10 câu'];
  $('#home-today-go').dataset.go = go;
  $('#home-today-go').textContent = label;

  const dialogueProgress = `${dialogue.completed}${dialogue.total == null ? '' : ` / ${dialogue.total}`} bài đã xong`;
  $('#home-today-rows').innerHTML = [
    {
      icon: '字', name: 'Từ vựng', go: 'learn', hot: wordWork > 0,
      main: wordDue > 0 ? `${wordDue} từ cần ôn` : words.newLeft > 0 ? `${words.newLeft} từ mới` : 'Xong hôm nay',
      secondary: [...(wordDue > 0 && words.newLeft ? [`${words.newLeft} từ mới`] : []), `${words.done} đã học`]
    },
    {
      icon: '法', name: 'Ngữ pháp', go: grammarWork > 0 ? 'grammar-review' : 'grammar', hot: grammarWork > 0,
      main: grammar.due > 0 ? `${grammar.due} điểm cần ôn` : grammar.fresh > 0 ? `${grammar.fresh} điểm mới` : grammar.fresh === null ? '…' : 'Xong hôm nay',
      secondary: grammar.due > 0 ? [`${grammar.fresh ?? '…'} điểm mới`] : []
    },
    {
      icon: '话', name: 'Hội thoại', go: dialogue.due > 0 ? 'dialogue-review' : 'dialogue', hot: dialogue.due > 0,
      main: dialogue.due > 0 ? `${dialogue.due} mẫu câu cần ôn` : dialogueProgress,
      secondary: dialogue.due > 0 ? [dialogueProgress] : []
    },
    {
      icon: '听', name: 'Luyện câu', go: 'practice', main: `${meta.days[d]?.p || 0} câu hôm nay`,
      secondary: ['10 câu mỗi lượt']
    },
    {
      icon: '本', name: 'Sổ từ', go: 'wordbook', hot: bookDue > 0,
      main: bookDue > 0 ? `${bookDue} từ cần ôn` : `${bookSize} từ đã lưu`,
      secondary: bookSize ? [] : ['Chạm vào từ trong câu để lưu']
    }
  ].map(homeRow).join('');

  $('#home-activity').innerHTML = `<header class="home-card-head"><span class="home-icon hz" aria-hidden="true">日</span><h2 id="home-activity-title">30 ngày gần nhất</h2></header>${heatmap()}`;

  $('#home-progress-summary').innerHTML = levelBar('Từ vựng · HSK 2.0', 'cấp tắt hiện mờ', wordLevels()) +
    (grammar.levels.length ? levelBar('Ngữ pháp · HSK 3.0', 'dữ liệu hiện có cấp 1–4', grammar.levels) : '');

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
