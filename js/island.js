// One-card quiz for the My Island desktop panel. Contract with the island: docs/island-integration.md.
import { $, esc, shortVi, shuffle, fmt } from './ui.js';
import { applyTheme } from './theme.js';
import { S, X, cfg, loadLocal } from './store.js';
import { loadLevels, levelOf, levelName } from './data.js';
import { today, grade, counts, wordCard, savedWords, reviewLevels, moveDroppedWords } from './srs.js';
import { initAudio, canSpeak, speak, SPK } from './audio.js';
import { firebaseConfig } from './firebase-config.js';

const VERSION = 1;
const view = $('#island-card');
const signInButton = $('#sign-in');
const host = window.chrome?.webview;
const forcedTheme = new URLSearchParams(location.search).get('theme');
let words = [];
let card = null;      // { x, n, mode, opts?, flipped, done, g }
let signedIn = false;
let reloadLevels = '';

/* ---------- bridge ---------- */

// Messages go to the WebView2 host; in a normal browser they become a window event for testing.
function send(type, data = {}) {
  const message = { source: 'easy-hanyu', version: VERSION, type, ...data };
  if (host) host.postMessage(message);
  else window.dispatchEvent(new CustomEvent('island-message', { detail: message }));
}

function setBrowserSignInWaiting(waiting) {
  signInButton.disabled = waiting;
  signInButton.textContent = waiting ? 'Đang chờ trình duyệt…' : 'Đăng nhập qua trình duyệt';
}

async function receive(message) {
  if (!message || typeof message !== 'object') return;
  if (message.type === 'auth' && typeof message.idToken === 'string') {
    try {
      const { signInWithGoogleIdToken } = await import('./sync.js');
      await signInWithGoogleIdToken(message.idToken);
    } catch (error) {
      send('auth-failed', { code: error?.code || 'unknown' });
    } finally {
      if (host) setBrowserSignInWaiting(false);
    }
  } else if (host && (message.type === 'auth-failed' || message.type === 'auth-cancelled')) {
    setBrowserSignInWaiting(false);
  } else if (message.type === 'refresh') {
    if (!card || card.done) await refresh(true);
    else report();
  } else if (message.type === 'theme') {
    applyTheme(message.theme);
  }
}
host?.addEventListener('message', event => receive(event.data));
window.islandReceive = receive;

function reviewCounts() {
  const day = today();
  const { due, newLeft } = counts(day);
  return { day, due, dueTomorrow: counts(day + 1).due, fresh: newLeft };
}

function report() {
  send('ready', { ...reviewCounts(), signedIn, hasCard: Boolean(card && !card.done) });
}

let lastHeight = 0;
function reportSize() {
  const height = Math.ceil($('#island').scrollHeight);
  if (height !== lastHeight) send('resize', { height });
  lastHeight = height;
}

/* ---------- picking a card ---------- */

function pick() {
  const d = today();
  const due = words.filter(x => S[x.w] && S[x.w][0] <= d);
  for (const x of savedWords()) if (X.cards[x.w]?.[0] <= d) due.push(x);
  due.sort((a, b) => wordCard(a)[0] - wordCard(b)[0] || wordCard(b)[4] - wordCard(a)[4]);
  if (due.length) {
    const x = due[0];
    const reps = wordCard(x)[3];
    return { x, n: false, mode: reps >= 2 && Math.random() < 0.6 ? 'mean' : 'see' };
  }
  if (counts().newLeft > 0) {
    const x = words.find(w => !S[w.w] && cfg.levels.includes(w.l));
    if (x) return { x, n: true, mode: 'see' };
  }
  return null;
}

function meaningOptions(x) {
  const same = shuffle(words.filter(w => w.l === x.l && w.w !== x.w && shortVi(w.v) !== shortVi(x.v)));
  const others = [];
  for (const w of same) {
    if (others.length === 3) break;
    if (!others.some(o => shortVi(o.v) === shortVi(w.v))) others.push(w);
  }
  return shuffle([x, ...others]);
}

/* ---------- rendering ---------- */

function status() {
  const { due, newLeft } = counts();
  $('#island-status').textContent = due ? `${due} từ cần ôn` : newLeft ? `${newLeft} từ mới hôm nay` : 'Xong việc hôm nay';
}

function nextLabel(x, g) {
  const c = wordCard(x);
  if (!c) return '';
  const [, ivl, ease] = c;
  const v = g === 0 ? 0 : g === 1 ? Math.max(1, Math.round(ivl * 1.2))
    : g === 2 ? Math.max(ivl + 1, Math.round(ivl * ease / 100))
    : Math.max(ivl + 2, Math.round(ivl * (ease + 15) / 100 * 1.3));
  return v ? fmt(Math.min(v, 365)) : 'ngay';
}

const say = x => canSpeak() ? `<button class="spk" type="button" data-say aria-label="Nghe ${esc(x.w)}">${SPK}</button>` : '';

function answer(x) {
  return `<div class="island-answer"><div class="island-pinyin">${esc(x.p)}</div>
    <div class="island-meaning">${esc(shortVi(x.v, 3))}</div>
    ${x.h ? `<div class="island-hv">Hán Việt: ${esc(x.h)}</div>` : ''}</div>`;
}

function render() {
  status();
  $('#island').removeAttribute('aria-busy');
  if (!card) {
    view.innerHTML = `<p class="island-note">Không còn từ nào cần ôn. Nghỉ chút nhé!</p>
      <div class="actions"><button class="btn" type="button" data-close>Đóng</button></div>`;
    return reportSize();
  }
  const { x, n, mode } = card;
  const level = levelOf(x.w);
  let h = `<div class="island-meta">${n ? '<b>Từ mới</b>' : '<b>Ôn tập</b>'} · ${level ? 'HSK ' + levelName(level) : 'Sổ từ'}</div>
    <div class="island-word"><span class="island-hanzi hz" lang="zh-CN">${esc(x.w)}</span>${card.flipped || card.done || mode === 'mean' ? say(x) : ''}</div>`;

  if (card.done) {
    h += mode === 'mean' ? `<div class="verdict ${card.g ? 'ok' : 'no'}">${card.g ? 'Chính xác' : 'Chưa đúng'}</div>` : '';
    h += answer(x) + `<div class="actions"><button class="btn pri" type="button" data-more>Thêm 1 từ</button>
      <button class="btn" type="button" data-close>Xong</button></div><p class="kbd">Enter: thêm 1 từ · Esc: xong</p>`;
  } else if (mode === 'mean') {
    card.opts ??= meaningOptions(card.x);
    h += `<div class="opts">${card.opts.map((o, i) => `<button class="opt" type="button" data-o="${i}">${esc(shortVi(o.v))}</button>`).join('')}</div>
      <p class="kbd">Phím 1–4 để chọn</p>`;
  } else if (!card.flipped) {
    h += `<div class="actions"><button class="btn pri" type="button" data-flip>Lật thẻ</button></div><p class="kbd">Nhớ nghĩa rồi lật · phím cách</p>`;
  } else {
    const labels = n ? ['Chưa biết', 'Hơi nhớ', 'Nhớ', 'Biết rõ'] : ['Quên', 'Khó', 'Nhớ', 'Dễ'];
    const hints = n ? ['ngay', '1 ngày', '3 ngày', '30 ngày'] : [0, 1, 2, 3].map(g => nextLabel(x, g));
    h += answer(x) + `<div class="grade">${labels.map((label, g) =>
      `<button class="btn g${g}" type="button" data-g="${g}">${label}<small>${hints[g]}</small></button>`).join('')}</div>
      <p class="kbd">Phím 1–4 để chấm</p>`;
  }
  view.innerHTML = h;
  reportSize();
}

/* ---------- actions ---------- */

function finish(g) {
  const { x, n } = card;
  grade(x.w, g, n && !wordCard(x));
  card.done = true;
  card.g = g;
  send('done', { word: x.w, grade: g, correct: g > 0, ...reviewCounts() });
  render();
  if (canSpeak() && card.mode === 'mean') speak(x.w);
}

async function refresh(newCard = false) {
  await moveDroppedWords().catch(() => {});
  const levels = reviewLevels();
  const key = levels.join(',');
  if (key !== reloadLevels) {
    words = await loadLevels(levels);
    reloadLevels = key;
  }
  if (newCard || !card) card = pick();
  render();
  report();
}

view.addEventListener('click', event => {
  const button = event.target.closest('button');
  if (!button) return;
  if (button.hasAttribute('data-close')) return send('close');
  if (button.hasAttribute('data-more')) return refresh(true);
  if (!card || card.done) return;
  if (button.hasAttribute('data-say')) return speak(card.x.w);
  if (button.hasAttribute('data-flip')) {
    card.flipped = true;
    render();
    if (canSpeak()) speak(card.x.w);
    return;
  }
  if (button.dataset.g) return finish(+button.dataset.g);
  if (button.dataset.o != null) return finish(card.opts[+button.dataset.o] === card.x ? 2 : 0);
});
$('#island-close').addEventListener('click', () => send('close'));

document.addEventListener('keydown', event => {
  if (event.ctrlKey || event.altKey || event.metaKey) return;
  const key = event.key;
  if (key === 'Escape') return send('close');
  if (event.target === signInButton && (key === ' ' || key === 'Enter')) return;
  if (!card) return;
  if (card.done) {
    if (key === 'Enter') { event.preventDefault(); refresh(true); }
    return;
  }
  if (card.mode === 'see' && !card.flipped && (key === ' ' || key === 'Enter')) {
    event.preventDefault();
    view.querySelector('[data-flip]')?.click();
  } else if (/^[1-4]$/.test(key)) {
    view.querySelector(card.mode === 'mean' ? `[data-o="${+key - 1}"]` : `[data-g="${+key - 1}"]`)?.click();
  }
});

/* ---------- start ---------- */

loadLocal();
if (!forcedTheme) applyTheme(cfg.theme);
initAudio();
refresh().catch(() => {
  view.innerHTML = '<p class="island-note">Không tải được dữ liệu từ vựng.</p>';
  send('error', { reason: 'data' });
});

if (firebaseConfig) {
  $('#island-foot').hidden = false;
  import('./sync.js').then(({ initSync }) => {
    initSync(firebaseConfig, ({ accountChanged, cfgChanged, cardsChanged }) => {
      if (accountChanged || cfgChanged) {
        if (!forcedTheme) applyTheme(cfg.theme);
        refresh(!card || card.done || accountChanged);
      } else if (cardsChanged && (!card || card.done)) {
        refresh(true);
      } else {
        status();
        report();
      }
    }, {
      setSync() {},
      account(user) {
        signedIn = Boolean(user);
        $('#island-account').textContent = signedIn
          ? 'Đồng bộ với ' + (user.email || 'tài khoản Google')
          : 'Chưa đăng nhập: tiến độ chỉ lưu trong đảo.';
        if (host && signedIn) setBrowserSignInWaiting(false);
        signInButton.hidden = signedIn;
        if (!signedIn) send('need-auth');
        report();
      }
    });
    if (host) {
      setBrowserSignInWaiting(false);
      signInButton.onclick = () => {
        setBrowserSignInWaiting(true);
        send('sign-in');
      };
    }
  });
}
