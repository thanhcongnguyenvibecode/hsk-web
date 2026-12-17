import { $, esc } from '../../js/ui.js';
import { firebaseConfig } from '../../js/firebase-config.js';
import { G, S, X, cfg, meta } from '../../js/store.js';
import { LEVELS, levelName, levelOf, levelSize } from '../../js/data.js';
import { counts, streak, today, savedWord } from '../../js/srs.js';
import { loadGrammarIndex, grammarDue, grammarNew, grammarState } from '../../js/grammar.js';
import { renderStats } from '../learn/learn.js';
import { dialogueCounts } from '../dialogue/dialogue.js';
import { practiceCounts } from '../practice/practice.js';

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

function bestStreak() {
  const days = Object.keys(meta.days).filter(day => total(meta.days[day]) > 0).map(Number).sort((a, b) => a - b);
  let best = 0, current = 0, previous;
  for (const day of days) {
    current = day === previous + 1 ? current + 1 : 1;
    best = Math.max(best, current);
    previous = day;
  }
  return best;
}

function streakCard() {
  const d = today();
  const date = dayDate(d);
  const days = streak();
  const best = bestStreak();
  let reminder;
  if (total(meta.days[d]) > 0) {
    reminder = 'Đã giữ chuỗi hôm nay ✓';
    if (best > days) reminder += ` · kỷ lục ${best} ngày`;
    else if (days === best && days >= 2) reminder += ' · kỷ lục mới!';
  } else if (days >= 1) {
    reminder = `Học hôm nay để giữ chuỗi ${days} ngày`;
  } else if (best >= 2) {
    reminder = `Bắt đầu lại hôm nay — kỷ lục của bạn là ${best} ngày`;
  } else {
    reminder = best ? 'Học hôm nay để bắt đầu chuỗi' : 'Học ngày đầu tiên để bắt đầu chuỗi';
  }
  const monday = d - (date.getUTCDay() + 6) % 7;
  const week = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'].map((label, i) => ({
    label, day: monday + i, studied: total(meta.days[monday + i]) > 0
  }));
  const studied = week.filter(day => day.studied).map(day => day.label);
  const weekLabel = `Tuần này: đã học ${studied.length}/7 ngày${studied.length ? ` (${studied.join(', ')})` : ''}`;
  return `<header class="home-streak-head"><h2 class="home-date" id="home-date">${weekdays[date.getUTCDay()]}, ${dayLabel(d)}</h2>
    <p class="home-streak-count${days ? '' : ' empty'}"><span aria-hidden="true">🔥</span> <b>${days}</b>${days ? ' ngày' : ''}</p></header>
    <div class="home-week" role="img" aria-label="${esc(weekLabel)}">${week.map(({ label, day, studied }) =>
      `<div class="home-week-day${studied ? ' studied' : day > d ? ' future' : ''}${day === d ? ' today' : ''}" aria-hidden="true"><span class="home-week-label">${label}</span><i class="home-week-dot"></i></div>`
    ).join('')}</div>
    <p class="home-streak-reminder">${reminder}</p>`;
}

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

// Each level occupies an equal segment; the fill locates progress within the current level.
function levelBar(title, segments) {
  if (!segments.length) return '';
  const learned = segments.reduce((sum, s) => sum + s.learned, 0);
  const size = segments.reduce((sum, s) => sum + s.size, 0);
  const current = segments.find(s => s.learned < s.size) ?? segments.at(-1);
  const complete = segments.length > 0 && segments.every(s => s.learned >= s.size);
  const pos = complete ? 1 : current ? Math.max(0, Math.min(1,
    (segments.indexOf(current) + (current.size ? current.learned / current.size : 1)) / segments.length)) : 0;
  const fill = pos <= .25 ? 1 : pos <= .5 ? 2 : pos <= .75 ? 3 : 4;
  const label = `${title}: ${learned} trên ${size}${current ? `, đang ở HSK ${current.level} (${current.learned}/${current.size})` : ''}`;
  return `<section class="home-levelbar-group" style="--pos:${pos * 100}%;--segments:${segments.length};--fill:var(--seg-${fill})"><div class="home-levelbar-head"><h3>${title}</h3></div>
    <div class="home-bar" role="img" aria-label="${esc(label)}">
      ${segments.map((s, index) => `<span class="home-seg${pos > (index + .5) / segments.length ? ' done' : ''}${index > segments.indexOf(current) && s.learned < s.size ? ' upcoming' : ''}"
        aria-hidden="true" title="HSK ${esc(s.level)}: ${s.learned} / ${s.size}">${segments.length > 6 ? '' : 'HSK '}${esc(s.level)}</span>`).join('')}</div>
    <div class="home-axis" aria-hidden="true" style="--marker-width:${String(learned).length}ch">
      <span class="home-axis-edge home-axis-start"><span>0</span></span>
      <b class="home-axis-marker">${learned}</b>
      <span class="home-axis-edge home-axis-end"><span>${size}</span></span>
    </div></section>`;
}

function wordLevels() {
  const levels = LEVELS.map(level => ({ level: levelName(level), learned: 0, mature: 0, size: levelSize(level) }));
  for (const [word, card] of Object.entries(S)) {
    const level = levelOf(word);
    if (!level) continue;
    levels[level - 1].learned++;
    if (card[1] >= 21) levels[level - 1].mature++;
  }
  return levels.filter((_, i) => cfg.levels.includes(LEVELS[i]));
}

function homeRow({ icon, name, go, main, secondary = [], hot = false }) {
  const label = `${name}: ${[main, ...secondary].join(', ')}`;
  return `<button type="button" class="home-row" data-go="${esc(go)}" aria-label="${esc(label)}">
    <span class="home-icon hz" aria-hidden="true">${esc(icon)}</span><span class="home-row-name">${esc(name)}</span>
    <span class="home-row-info"><strong class="home-row-main${hot ? ' hot' : ''}">${esc(main)}</strong>
      ${secondary.length ? `<span class="home-row-sub">${esc(secondary.join(' · '))}</span>` : ''}</span>
    <span class="home-row-arrow" aria-hidden="true">›</span></button>`;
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
  const words = counts();
  const bookDue = wordBookDue();
  const wordDue = words.due - bookDue;
  const grammar = grammarCounts();
  const dialogue = dialogueCounts();
  const practice = practiceCounts();

  const wordWork = wordDue + words.newLeft;
  const grammarWork = grammar.due + (grammar.fresh ?? 0);
  const todayWork = wordWork + bookDue + grammarWork + dialogue.due + dialogue.newLeft + practice.left;
  const allDone = todayWork === 0 && grammar.fresh !== null;
  const bookSize = Object.values(X.words).filter(word => !word.del).length;

  $('#home-streak-card').innerHTML = streakCard();

  $('#home-today-title').textContent = allDone ? 'Xong hết việc hôm nay 🎉' : `Hôm nay: ${todayWork} việc`;
  const [, go, label] = [
    [wordDue + bookDue, 'learn', `Ôn ${wordDue + bookDue} từ`],
    [grammar.due, 'grammar-review', `Ôn ${grammar.due} điểm ngữ pháp`],
    [dialogue.due, 'dialogue-review', `Ôn ${dialogue.due} mẫu câu`],
    [words.newLeft, 'learn', `Học ${words.newLeft} từ mới`],
    [grammar.fresh, 'grammar-review', `Học ${grammar.fresh} điểm ngữ pháp`],
    [dialogue.newLeft, 'dialogue-new', `Học ${dialogue.newLeft} bài hội thoại`],
    [practice.left, 'practice-start', `Luyện ${practice.left} bài câu`]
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
      icon: '话', name: 'Hội thoại', go: dialogue.due > 0 ? 'dialogue-review' : dialogue.newLeft > 0 ? 'dialogue-new' : 'dialogue',
      hot: dialogue.due > 0 || dialogue.newLeft > 0,
      main: dialogue.due > 0 ? `${dialogue.due} mẫu câu cần ôn` : dialogue.newLeft > 0 ? `${dialogue.newLeft} bài mới`
        : dialogue.goal > 0 ? 'Xong hôm nay' : dialogueProgress,
      secondary: [...(dialogue.due > 0 && dialogue.newLeft > 0 ? [`${dialogue.newLeft} bài mới`] : []),
        ...(dialogue.due > 0 || dialogue.goal > 0 ? [dialogueProgress] : [])]
    },
    {
      icon: '听', name: 'Luyện câu', go: practice.left > 0 ? 'practice-start' : 'practice', hot: practice.left > 0,
      main: practice.left > 0 ? `${practice.left} bài cần luyện` : practice.goal > 0 ? 'Xong hôm nay' : `${meta.days[d]?.p || 0} câu hôm nay`,
      secondary: practice.goal > 0 ? [`${meta.days[d]?.p || 0} câu hôm nay`] : []
    },
    {
      icon: '本', name: 'Sổ từ', go: 'wordbook', hot: bookDue > 0,
      main: bookDue > 0 ? `${bookDue} từ cần ôn` : `${bookSize} từ đã lưu`
    }
  ].map(homeRow).join('');


  $('#home-progress-summary').innerHTML = levelBar('Từ vựng · HSK 3.0', wordLevels()) +
    (grammar.levels.length ? levelBar('Ngữ pháp · HSK 3.0', grammar.levels) : '');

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
