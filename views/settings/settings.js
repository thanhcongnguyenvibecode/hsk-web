import { applyTheme } from '../../js/theme.js';
import { $ } from '../../js/ui.js';
import { LEVELS, levelOf } from '../../js/data.js';
import {
  S, G, X, cfg, meta, grammarDay, grammarLimit, setGrammarLimit, markDirty,
  mergeCards, mergeWordBook, mergeMeta, mergeGrammarDay, autoplayExamples, setAutoplayExamples
} from '../../js/store.js';
import { MODES, savedWords } from '../../js/srs.js';
import { speak } from '../../js/audio.js';

const isMap = value => value && typeof value === 'object' && !Array.isArray(value);
const isCard = card => Array.isArray(card) && card.length === 6 && card.every(Number.isFinite);
const isCustom = id => /\p{Script=Han}/u.test(id) && !levelOf(id);

function validBook(book) {
  return isMap(book?.words) && isMap(book.cards)
    && Object.entries(book.words).every(([id, word]) => isCustom(id) && isMap(word) && Number.isFinite(word.ts)
      && (word.del === true || (word.del === undefined && typeof word.p === 'string'
        && typeof word.v === 'string' && typeof word.src === 'string')))
    && Object.entries(book.cards).every(([id, card]) => isCustom(id) && isCard(card));
}

export function renderSettings() {
  applyTheme(cfg.theme);
  $('#cLv').innerHTML = LEVELS.map(level =>
    `<label><input type="checkbox" value="${level}" ${cfg.levels.includes(level) ? 'checked' : ''}>HSK ${level}</label>`).join('');
  $('#cMode').innerHTML = Object.entries(MODES).map(([key, label]) =>
    `<label><input type="checkbox" value="${key}" ${cfg.modes[key] ? 'checked' : ''}>${label}</label>`).join('');
  $('#cNew').value = String(cfg.newPerDay);
  $('#cGrammarNew').value = String(grammarLimit());
  $('#cDialogueNew').value = String(cfg.dialogueNewPerDay);
  $('#cPracticeDay').value = String(cfg.practicePerDay ?? 1);
  $('#cRate').value = String(cfg.rate);
  $('#cAutoplay').checked = autoplayExamples();
}

export function initSettings(onChange) {
  for (let n = 0; n <= 10; n++) $('#cGrammarNew').add(new Option(n, n));
  function cfgChanged() {
    meta.t = Date.now();
    markDirty('meta');
    onChange();
  }

  document.querySelector('.set-themes').addEventListener('change', event => {
    const input = event.target.closest('input[name="hsk-theme"]');
    if (!input) return;
    cfg.theme = input.value;
    applyTheme(cfg.theme);
    meta.t = Date.now();
    markDirty('meta');
  });

  $('#cLv').addEventListener('change', () => {
    const levels = [...document.querySelectorAll('#cLv input:checked')].map(input => +input.value);
    if (!levels.length) {
      renderSettings();
      return;
    }
    cfg.levels = levels;
    cfgChanged();
  });
  $('#cMode').addEventListener('change', () => {
    for (const input of document.querySelectorAll('#cMode input')) cfg.modes[input.value] = input.checked;
    cfgChanged();
  });
  $('#cNew').onchange = event => {
    cfg.newPerDay = +event.target.value;
    cfgChanged();
  };
  $('#cDialogueNew').onchange = event => {
    cfg.dialogueNewPerDay = +event.target.value;
    cfgChanged();
  };
  $('#cPracticeDay').onchange = event => {
    cfg.practicePerDay = +event.target.value;
    cfgChanged();
  };
  $('#cGrammarNew').onchange = event => {
    setGrammarLimit(+event.target.value);
    onChange({ grammarOnly: true });
  };
  $('#cRate').onchange = event => {
    cfg.rate = +event.target.value;
    cfgChanged();
    speak('你好，我们开始吧');
  };
  $('#cAutoplay').onchange = event => setAutoplayExamples(event.target.checked);

  $('#bCopy').onclick = async () => {
    const text = JSON.stringify({ S, G, X, cfg, meta, grammarDay, grammarNewPerDay: grammarLimit() });
    try {
      await navigator.clipboard.writeText(text);
      const custom = savedWords().filter(({ w }) => X.cards[w]).length;
      $('#impMsg').textContent = 'Đã chép ' + (Object.keys(S).length + Object.keys(G).length + custom) + ' thẻ vào bộ nhớ tạm.';
    } catch {
      $('#tImp').value = text;
      $('#impMsg').textContent = 'Không chép tự động được — bản sao lưu đã nằm trong ô trên, bạn tự chép nhé.';
    }
  };
  $('#bImp').onclick = () => {
    try {
      const backup = JSON.parse($('#tImp').value);
      const words = Object.keys(backup.S || {});
      const grammar = Object.entries(backup.G || {});
      if (!isMap(backup.S) && !Object.hasOwn(backup, 'G') && !Object.hasOwn(backup, 'X')) throw new Error();
      if (Object.hasOwn(backup, 'G') && (!isMap(backup.G)
          || grammar.some(([id, card]) => !/^(?:[1-6]-\d+|x-[a-z]+)$/.test(id) || !isCard(card)))) throw new Error();
      if (Object.hasOwn(backup, 'X') && !validBook(backup.X)) throw new Error();
      mergeCards(backup.S);
      const keys = new Set(words.map(levelOf).filter(Boolean).map(level => 'L' + level));
      if (mergeCards(backup.G, G)) keys.add('G');
      if (mergeWordBook(backup.X)) keys.add('X');
      mergeGrammarDay(backup.grammarDay);
      setGrammarLimit(backup.grammarNewPerDay);
      if (backup.meta) {
        mergeMeta({ meta: backup.meta, cfg: backup.cfg, t: Date.now() });
        keys.add('meta');
      }
      markDirty(...keys);
      renderSettings();
      onChange();
      const custom = Object.keys(backup.X?.cards || {}).filter(id => backup.X.words[id] && !backup.X.words[id].del).length;
      $('#impMsg').textContent = 'Đã nhập ' + (words.length + grammar.length + custom) + ' thẻ.';
    } catch {
      $('#impMsg').textContent = 'Nội dung dán vào không đúng định dạng sao lưu.';
    }
  };

  const installButton = $('#install-button');
  const installHint = $('#install-hint');
  let installPrompt;
  if (window.matchMedia('(display-mode: standalone)').matches || navigator.standalone) $('#install').hidden = true;
  window.addEventListener('beforeinstallprompt', event => {
    event.preventDefault();
    installPrompt = event;
    installButton.hidden = false;
    installHint.hidden = true;
  });
  installButton.onclick = async () => {
    const prompt = installPrompt;
    if (!prompt) return;
    installPrompt = undefined;
    installButton.hidden = true;
    installHint.hidden = false;
    try {
      await prompt.prompt();
    } catch {}
  };
  window.addEventListener('appinstalled', () => {
    installPrompt = undefined;
    $('#install').hidden = true;
  });
}
