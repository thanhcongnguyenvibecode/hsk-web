import { $, esc, shuffle } from '../../js/ui.js';
import { CACHE_NAME } from '../../js/cache.js';
import { stopAudio } from '../../js/audio.js';

const view = $('#v-dialogue');
const content = $('#dialogue-content');
const notice = $('#dialogue-notice');
const steps = ['Nghe hiểu', 'Lời thoại', 'Nhắc lại', 'Kể lại'];
const levels = { de: 'Dễ', vua: 'Vừa', kho: 'Khó' };
const validId = id => typeof id === 'string' && /^[a-z0-9-]+$/.test(id);
const progress = Object.create(null);
let display = { pinyin: true, meaning: false };
try {
  const saved = JSON.parse(localStorage.getItem('hsk-dialogue'));
  for (const [id, entry] of Object.entries(saved || {})) {
    if (validId(id) && Number.isInteger(entry?.step) && entry.step >= 0 && entry.step <= 4
        && Number.isFinite(entry.ts) && entry.ts >= 0) progress[id] = entry;
  }
  const prefs = JSON.parse(localStorage.getItem('hsk-dialogue-display'));
  for (const key of Object.keys(display)) if (typeof prefs?.[key] === 'boolean') display[key] = prefs[key];
} catch {}

let topics, lesson, lessonInfo, step = 0, picks = [], filled = [], blank = 0, chips = [];
let loading, playback, player, objectUrl;

function completed() {
  return progress[lesson?.id]?.step || 0;
}

function saveStep(value) {
  progress[lesson.id] = { step: Math.max(completed(), value), ts: Date.now() };
  try {
    localStorage.setItem('hsk-dialogue', JSON.stringify(progress));
  } catch {
    notice.textContent = 'Không lưu được tiến độ trên máy này. Bạn vẫn có thể học trong phiên này.';
  }
}

async function fetchDialogue(path, signal) {
  const url = new URL('../../data/dialogues/' + path, import.meta.url);
  url.searchParams.set('v', CACHE_NAME);
  const response = await fetch(url, { signal });
  if (!response.ok) throw new Error('Không tải được dữ liệu hội thoại.');
  return response.json();
}

function validLesson(data, id) {
  return data?.id === id && typeof data.scene === 'string' && data.speakers
    && Array.isArray(data.lines) && data.lines.length > 0 && data.lines.every(line =>
      typeof line.s === 'string' && typeof data.speakers[line.s]?.name === 'string'
      && ['zh', 'py', 'vi'].every(key => typeof line[key] === 'string')
      && Array.isArray(line.tokens) && line.tokens.every(token => Array.isArray(token)
        && (token.length === 1 || token.length === 3) && token.every(value => typeof value === 'string'))
      && line.tokens.map(token => token[0]).join('') === line.zh)
    && Array.isArray(data.questions) && data.questions.length > 0 && data.questions.every(question =>
      typeof question.q === 'string' && Array.isArray(question.choices) && question.choices.length > 1
      && question.choices.every(choice => typeof choice === 'string')
      && Number.isInteger(question.answer) && question.answer >= 0 && question.answer < question.choices.length)
    && Array.isArray(data.patterns) && data.patterns.every(pattern =>
      typeof pattern.zh === 'string' && typeof pattern.vi === 'string'
      && Number.isInteger(pattern.line) && pattern.line >= 0 && pattern.line < data.lines.length)
    && typeof data.retell?.zh === 'string' && typeof data.retell.vi === 'string';
}

function renderList() {
  content.innerHTML = `<div class="dialogue-topics">${topics.map(topic => `<article class="card">
    <h2>${esc(topic.title)}</h2><div class="dialogue-lessons">${topic.lessons.map(item => {
      const done = progress[item.id]?.step || 0;
      return `<button type="button" class="btn dialogue-lesson" data-lesson="${esc(item.id)}">
        <span class="tag dialogue-level">${levels[item.level]}</span><span>${esc(item.title)}
        <small>${done ? `Đã xong ${done}/4 bước: ${steps.slice(0, done).join(' · ')}` : 'Chưa bắt đầu'}</small></span></button>`;
    }).join('')}</div></article>`).join('')}</div>`;
}

export async function resumeDialogue() {
  if (lesson) return renderLesson();
  if (topics) {
    notice.textContent = '';
    return renderList();
  }
  if (loading) return;
  const active = new AbortController();
  loading = active;
  notice.textContent = 'Đang tải danh sách hội thoại…';
  content.replaceChildren();
  try {
    const rows = await fetchDialogue('index.json', active.signal);
    if (!Array.isArray(rows) || !rows.length || !rows.every(topic => validId(topic.id)
        && typeof topic.title === 'string' && Array.isArray(topic.lessons) && topic.lessons.every(item =>
          validId(item.id) && Object.hasOwn(levels, item.level) && typeof item.title === 'string'))) throw new Error();
    if (active.signal.aborted) return;
    topics = rows;
    notice.textContent = '';
    renderList();
  } catch {
    if (!active.signal.aborted) {
      notice.textContent = 'Không tải được danh sách hội thoại. Kiểm tra kết nối rồi thử lại.';
      content.innerHTML = '<button type="button" class="btn" data-action="retry">Thử lại</button>';
    }
  } finally {
    if (loading === active) loading = null;
  }
}

async function openLesson(id) {
  const info = topics.flatMap(topic => topic.lessons).find(item => item.id === id);
  if (!info) return;
  stopDialogue();
  const active = new AbortController();
  loading = active;
  notice.textContent = 'Đang tải bài hội thoại…';
  content.innerHTML = '<button type="button" class="btn" data-action="back">Về danh sách</button>';
  try {
    const data = await fetchDialogue(id + '.json', active.signal);
    if (!validLesson(data, id)) throw new Error();
    if (active.signal.aborted) return;
    lesson = data;
    lessonInfo = info;
    step = Math.min(completed(), 3);
    picks = [];
    filled = [];
    blank = 0;
    const answers = retellAnswers();
    const distractors = shuffle([...new Set(data.lines.flatMap(line => line.tokens)
      .filter(token => token.length === 3 && /^\p{Script=Han}{2,}$/u.test(token[0])).map(token => token[0]))]
      .filter(word => !answers.includes(word))).slice(0, 3);
    chips = shuffle([...new Set([...answers, ...distractors])]);
    if (completed() === 4) filled = [...answers];
    notice.textContent = '';
    renderLesson();
    content.querySelector('h2').focus();
  } catch {
    if (!active.signal.aborted) {
      notice.textContent = 'Không tải được bài hội thoại. Kiểm tra kết nối rồi thử lại.';
      content.innerHTML = `<div class="dialogue-controls"><button type="button" class="btn" data-lesson="${esc(id)}">Thử lại</button>
        <button type="button" class="btn" data-action="back">Về danh sách</button></div>`;
    }
  } finally {
    if (loading === active) loading = null;
  }
}

function audioControls(shadow = false) {
  return `<div class="dialogue-controls"><button type="button" class="btn pri" data-action="${shadow ? 'shadow' : 'listen'}">${shadow ? 'Bắt đầu nhắc lại' : 'Phát cả bài'}</button>
    ${shadow ? '<label><input type="checkbox" id="dialogue-slow">Phát chậm</label>'
      : '<button type="button" class="btn" data-action="listen-slow">Phát chậm cả bài</button>'}
    ${shadow ? `<label>Đóng vai <select id="dialogue-role" class="field"><option value="">Không đóng vai</option>${Object.keys(lesson.speakers).map(role =>
      `<option value="${esc(role)}">${esc(lesson.speakers[role].name)}</option>`).join('')}</select></label>` : ''}
    <button type="button" class="btn" data-action="stop">Dừng</button></div>
    <p id="dialogue-audio-status" class="note" role="status" aria-live="polite"></p>`;
}

function renderQuestions() {
  return lesson.questions.map((question, q) => `<fieldset class="dialogue-question"><legend>${q + 1}. ${esc(question.q)}</legend>
    <div class="opts">${question.choices.map((choice, i) => `<button type="button" class="opt${picks[q] != null
      ? i === question.answer ? ' right' : i === picks[q] ? ' wrong' : '' : ''}" data-question="${q}" data-choice="${i}"
      aria-pressed="${picks[q] === i}" ${picks[q] != null ? 'disabled' : ''}>${esc(choice)}</button>`).join('')}</div>
    ${picks[q] != null ? `<p class="verdict ${picks[q] === question.answer ? 'ok' : 'no'}" role="status">${picks[q] === question.answer
      ? 'Chính xác.' : `Chưa đúng. Đáp án: ${esc(question.choices[question.answer])}.`}</p>` : ''}</fieldset>`).join('');
}

// A word and the punctuation after it share a no-wrap group, so "。" never starts a line.
function tokens(line) {
  const groups = [];
  for (const token of line.tokens) {
    const html = token.length === 1 ? esc(token[0])
      : `<button type="button" class="sentence-token" aria-haspopup="dialog" data-word="${esc(token[0])}" data-pinyin="${esc(token[1])}" data-meaning="${esc(token[2])}" data-source="">${esc(token[0])}</button>`;
    if (token.length === 1 && groups.length) groups[groups.length - 1] += html;
    else groups.push(html);
  }
  return groups.map(group => `<span class="dialogue-word">${group}</span>`).join('');
}

function renderLines() {
  return `<div class="dialogue-controls"><label><input type="checkbox" data-display="pinyin" ${display.pinyin ? 'checked' : ''}>Hiện pinyin</label>
    <label><input type="checkbox" data-display="meaning" ${display.meaning ? 'checked' : ''}>Hiện nghĩa Việt</label></div>
    <p class="note">Bấm bong bóng để nghe dòng đó. Bấm từng từ để xem nghĩa và lưu vào sổ từ.</p>
    <div class="dialogue-controls"><label><input type="checkbox" id="dialogue-slow">Phát chậm</label><button type="button" class="btn" data-action="stop">Dừng</button></div>
    <p id="dialogue-audio-status" class="note" role="status" aria-live="polite"></p>
    <div class="dialogue-lines">${lesson.lines.map((line, i) => `<div class="dialogue-bubble${line.s === 'A' ? '' : ' dialogue-other'}" data-line="${i}" tabindex="0" role="group" aria-label="Nghe dòng ${i + 1}, vai ${esc(line.s)}">
      <div class="dialogue-speaker"><span class="hz" lang="zh-CN">${esc(lesson.speakers[line.s].name)}</span>
        <button type="button" class="spk" data-play-line="${i}" aria-label="Nghe dòng ${i + 1}">▶</button></div>
      <div class="sentence-hanzi hz" lang="zh-CN">${tokens(line)}</div>
      <div class="sentence-pinyin" data-text="pinyin" ${display.pinyin ? '' : 'hidden'}>${esc(line.py)}</div>
      <div data-text="meaning" ${display.meaning ? '' : 'hidden'}>${esc(line.vi)}</div></div>`).join('')}</div>`;
}

function retellAnswers() {
  return [...lesson.retell.zh.matchAll(/\{([^{}]+)\}/g)].map(match => match[1]);
}

function retellDone() {
  return retellAnswers().every((answer, i) => filled[i] === answer);
}

function renderRetell() {
  const done = retellDone();
  let i = 0;
  const text = lesson.retell.zh.split(/(\{[^{}]+\})/g).map(part => {
    if (!part.startsWith('{') || !part.endsWith('}')) return esc(part);
    const pos = i++;
    return done ? esc(part.slice(1, -1)) : `<button type="button" class="dialogue-blank" data-blank="${pos}" aria-pressed="${blank === pos}" aria-label="Chỗ trống ${pos + 1}${filled[pos] ? ': ' + esc(filled[pos]) : ''}">${esc(filled[pos] || '…')}</button>`;
  }).join('');
  return `<p class="note">Chọn một chỗ trống rồi chọn từ thích hợp để kể lại câu chuyện.</p>
    <div class="dialogue-retell hz" lang="zh-CN">${text}</div>
    ${done ? `<p>${esc(lesson.retell.vi)}</p><p class="verdict ok" role="status">Bạn đã điền đúng toàn bộ đoạn kể lại.</p>
      <h3>Mẫu câu đáng nhớ</h3>${lesson.patterns.map(pattern => `<div class="dialogue-pattern"><div class="hz" lang="zh-CN">${esc(pattern.zh)}</div>
        <p>${esc(pattern.vi)}</p><button type="button" class="spk" data-play-line="${pattern.line}">▶ Nghe dòng gốc</button></div>`).join('')}`
      : `<div class="dialogue-chips">${chips.map((word, index) => `<button type="button" class="btn hz" lang="zh-CN" data-chip="${index}">${esc(word)}</button>`).join('')}</div>`}
    <p id="dialogue-retell-feedback" class="verdict" role="status" aria-live="polite"></p>
    <p id="dialogue-audio-status" class="note" role="status" aria-live="polite"></p>`;
}

function canContinue() {
  if (step === 0) return lesson.questions.every((_, i) => picks[i] != null) || completed() > 0;
  return step !== 3 || retellDone();
}

function renderLesson() {
  content.innerHTML = `<div class="dialogue-heading"><button type="button" class="btn" data-action="back">← Danh sách</button>
    <h2 tabindex="-1">${esc(lessonInfo.title)}</h2><span class="tag">${levels[lessonInfo.level]}</span></div>
    <nav class="dialogue-steps" aria-label="Các bước học">${steps.map((label, i) => `<button type="button" class="btn${completed() > i ? ' dialogue-complete' : ''}" data-step="${i}"
      ${i === step ? 'aria-current="step"' : ''} ${i > completed() ? 'disabled' : ''}>${i + 1}. ${label}${completed() > i ? ' ✓' : ''}</button>`).join('')}</nav>
    <article class="card dialogue-panel"><h3>${steps[step]}</h3>${step === 0
      ? `<p>${esc(lesson.scene)}</p>${audioControls()}<div id="dialogue-questions">${renderQuestions()}</div>`
      : step === 1 ? renderLines() : step === 2
        ? `<p>Nghe từng dòng, rồi nói theo trong khoảng nghỉ. Khi đóng vai, bạn tự nói lượt của mình.</p>${audioControls(true)}<div id="dialogue-shadow" aria-live="polite"></div>`
        : `<div id="dialogue-retell">${renderRetell()}</div>`}
    <div class="actions"><button type="button" class="btn pri" data-action="next" ${canContinue() ? '' : 'disabled'}>${step === 3 ? 'Hoàn thành bài' : 'Đã học xong · Tiếp'}</button></div></article>`;
}

function audioStatus(text) {
  const status = $('#dialogue-audio-status');
  if (status) status.textContent = text;
}

function releaseAudio() {
  if (!player) return;
  player.pause();
  player.removeAttribute('src');
  player.load();
  if (objectUrl) URL.revokeObjectURL(objectUrl);
  objectUrl = null;
}

export function stopDialogue() {
  loading?.abort();
  loading = null;
  const wasPlaying = Boolean(playback);
  playback?.abort();
  playback = null;
  releaseAudio();
  view.querySelectorAll('.dialogue-speaking').forEach(row => row.classList.remove('dialogue-speaking'));
  if (wasPlaying) audioStatus('Đã dừng.');
}

function waitFor(eventName, signal) {
  return new Promise((resolve, reject) => {
    const clean = () => {
      player.removeEventListener(eventName, done);
      player.removeEventListener('error', fail);
      signal.removeEventListener('abort', fail);
      clearTimeout(timeout);
    };
    const done = () => { clean(); resolve(); };
    const fail = () => { clean(); reject(new Error('Không tải được âm thanh.')); };
    const timeout = eventName === 'loadedmetadata' ? setTimeout(fail, 20000) : null;
    player.addEventListener(eventName, done, { once: true });
    player.addEventListener('error', fail, { once: true });
    signal.addEventListener('abort', fail, { once: true });
    if (signal.aborted) fail();
  });
}

function pause(ms, signal) {
  return new Promise((resolve, reject) => {
    const cancel = () => { clearTimeout(timer); reject(new Error('Đã dừng.')); };
    const timer = setTimeout(() => { signal.removeEventListener('abort', cancel); resolve(); }, ms);
    signal.addEventListener('abort', cancel, { once: true });
    if (signal.aborted) cancel();
  });
}

async function playLine(index, slow, silent, signal) {
  const url = new URL(`../../data/dialogues/audio/${lesson.id}/${index}${slow ? '-slow' : ''}.mp3`, import.meta.url);
  const response = await fetch(url, { signal });
  if (!response.ok) throw new Error('Không tải được âm thanh.');
  const blob = await response.blob();
  if (signal.aborted) return;
  player ||= new Audio();
  releaseAudio();
  const metadata = waitFor('loadedmetadata', signal);
  objectUrl = URL.createObjectURL(blob);
  player.src = objectUrl;
  player.load();
  await metadata;
  const duration = player.duration;
  if (!Number.isFinite(duration) || duration <= 0) throw new Error('Không đọc được thời lượng âm thanh.');
  if (!silent) {
    // Attach the ended listener before play; abort also settles it if play is refused.
    const ended = waitFor('ended', signal);
    await Promise.all([ended, player.play()]);
  }
  return duration;
}

async function runAudio(mode, index, slow = $('#dialogue-slow')?.checked || false) {
  stopDialogue();
  stopAudio();
  const active = new AbortController();
  playback = active;
  const role = mode === 'shadow' ? $('#dialogue-role').value : '';
  try {
    const indices = mode === 'line' ? [index] : lesson.lines.map((_, i) => i);
    for (const i of indices) {
      if (active.signal.aborted) return;
      const line = lesson.lines[i];
      const ownTurn = role === line.s;
      audioStatus(`${ownTurn ? 'Đến lượt bạn' : 'Đang phát'} · Dòng ${i + 1}/${lesson.lines.length} · ${lesson.speakers[line.s].name}`);
      const row = view.querySelector(`[data-line="${i}"]`);
      row?.classList.add('dialogue-speaking');
      if (mode === 'shadow') $('#dialogue-shadow').innerHTML = `<p>${ownTurn ? 'Đến lượt bạn nói' : 'Nghe rồi nhắc lại'} · ${esc(lesson.speakers[line.s].name)}</p><div class="dialogue-shadow-line hz" lang="zh-CN">${esc(line.zh)}</div>`;
      const duration = await playLine(i, slow, ownTurn, active.signal);
      if (active.signal.aborted) return;
      if (mode === 'shadow') {
        audioStatus(`${ownTurn ? 'Đến lượt bạn nói' : 'Bạn hãy nhắc lại'} · Dòng ${i + 1}/${lesson.lines.length}`);
        await pause(duration * 1200, active.signal);
      } else if (mode === 'listen' && i < lesson.lines.length - 1) await pause(400, active.signal);
      row?.classList.remove('dialogue-speaking');
    }
    audioStatus(mode === 'shadow' ? 'Đã nhắc lại hết bài.' : 'Đã phát xong.');
  } catch (error) {
    if (!active.signal.aborted) {
      audioStatus(error?.name === 'NotAllowedError' ? 'Trình duyệt chưa cho phát âm thanh. Bấm phát để thử lại.'
        : 'Không tải hoặc phát được âm thanh. Kiểm tra kết nối rồi thử lại.');
    }
  } finally {
    if (playback === active) {
      active.abort();
      playback = null;
      releaseAudio();
      view.querySelectorAll('.dialogue-speaking').forEach(row => row.classList.remove('dialogue-speaking'));
    }
  }
}

view.addEventListener('click', event => {
  if (event.target.closest('.sentence-token')) {
    stopDialogue();
    return;
  }
  const button = event.target.closest('button');
  const action = button?.dataset.action;
  if (action === 'retry') return resumeDialogue();
  if (button?.dataset.lesson) return openLesson(button.dataset.lesson);
  if (action === 'back') {
    stopDialogue();
    lesson = null;
    notice.textContent = '';
    renderList();
    content.querySelector('button')?.focus();
    return;
  }
  if (!lesson) return;
  if (action === 'stop') return stopDialogue();
  if (action === 'listen' || action === 'shadow') return runAudio(action);
  if (action === 'listen-slow') return runAudio('listen', undefined, true);
  if (button?.dataset.step != null) {
    const next = Number(button.dataset.step);
    if (next > completed()) return;
    stopDialogue();
    step = next;
    renderLesson();
    content.querySelector('[aria-current="step"]').focus();
    return;
  }
  if (action === 'next' && canContinue()) {
    stopDialogue();
    saveStep(step + 1);
    if (step === 3) {
      lesson = null;
      renderList();
      notice.textContent ||= 'Đã hoàn thành bài hội thoại.';
      content.querySelector('button')?.focus();
    } else {
      step++;
      renderLesson();
      content.querySelector('[aria-current="step"]').focus();
    }
    return;
  }
  if (button?.dataset.question != null) {
    const q = Number(button.dataset.question), choice = Number(button.dataset.choice);
    if (picks[q] != null) return;
    picks[q] = choice;
    $('#dialogue-questions').innerHTML = renderQuestions();
    content.querySelector('[data-action="next"]').disabled = !canContinue();
    const target = content.querySelector(`button[data-question="${q + 1}"]`) || content.querySelector('[data-action="next"]');
    target.focus();
    return;
  }
  if (button?.dataset.blank != null) {
    blank = Number(button.dataset.blank);
    $('#dialogue-retell').innerHTML = renderRetell();
    content.querySelector(`[data-blank="${blank}"]`).focus();
    return;
  }
  if (button?.dataset.chip != null && !retellDone()) {
    const word = chips[Number(button.dataset.chip)];
    if (word !== retellAnswers()[blank]) {
      const feedback = $('#dialogue-retell-feedback');
      feedback.className = 'verdict no';
      feedback.textContent = 'Chưa đúng. Bạn thử chọn từ khác nhé.';
      return;
    }
    filled[blank] = word;
    blank = retellAnswers().findIndex((_, i) => !filled[i]);
    $('#dialogue-retell').innerHTML = renderRetell();
    content.querySelector('[data-action="next"]').disabled = !canContinue();
    (content.querySelector(`[data-blank="${blank}"]`) || content.querySelector('[data-action="next"]')).focus();
    return;
  }
  const line = button?.dataset.playLine ?? (!button ? event.target.closest('[data-line]')?.dataset.line : undefined);
  if (line != null) runAudio('line', Number(line));
});

view.addEventListener('change', event => {
  const key = event.target.dataset.display;
  if (!Object.hasOwn(display, key)) return;
  display[key] = event.target.checked;
  view.querySelectorAll(`[data-text="${key}"]`).forEach(text => { text.hidden = !display[key]; });
  try { localStorage.setItem('hsk-dialogue-display', JSON.stringify(display)); } catch {}
});

view.addEventListener('keydown', event => {
  if (event.key !== 'Enter' && event.key !== ' ') return;
  // Native token buttons keep Enter/Space so the shared word popover receives their click.
  if (event.target.closest('.sentence-token')) return;
  if (!event.target.matches('.dialogue-bubble')) return;
  event.preventDefault();
  if (!event.repeat) runAudio('line', Number(event.target.dataset.line));
});
