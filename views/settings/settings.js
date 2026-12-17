import { applyTheme } from '../../js/theme.js';
import { $ } from '../../js/ui.js';
import { LEVELS, levelName } from '../../js/data.js';
import { cfg, meta, grammarLimit, setGrammarLimit, markDirty, autoplayExamples, setAutoplayExamples } from '../../js/store.js';
import { MODES } from '../../js/srs.js';
import { speak } from '../../js/audio.js';

export function renderSettings() {
  applyTheme(cfg.theme);
  $('#cLv').innerHTML = LEVELS.map(level =>
    `<label><input type="checkbox" value="${level}" ${cfg.levels.includes(level) ? 'checked' : ''}>HSK ${levelName(level)}</label>`).join('');
  $('#cMode').innerHTML = Object.entries(MODES).map(([key, label]) =>
    `<label><input type="checkbox" value="${key}" ${cfg.modes[key] ? 'checked' : ''}>${label}</label>`).join('');
  $('#cNew').value = String(cfg.newPerDay);
  $('#cGrammarNew').value = String(grammarLimit());
  $('#cDialogueNew').value = String(cfg.dialogueNewPerDay);
  $('#cPracticeDay').value = String(cfg.practicePerDay ?? 1);
  $('#cRate').value = String(cfg.rate);
  $('#cAutoplay').checked = autoplayExamples();
  syncPickers();
}

// Native select popups ignore the theme, so each settings select gets a glass listbox; the hidden select keeps the value and change events.
const pickers = [];

function syncPickers() {
  for (const { select, button } of pickers) button.firstChild.textContent = select.selectedOptions[0]?.text ?? '';
}

function closePickers(except) {
  for (const picker of pickers) {
    if (picker === except || picker.menu.hidden) continue;
    picker.menu.hidden = true;
    picker.button.setAttribute('aria-expanded', 'false');
  }
}

function initPickers() {
  for (const select of document.querySelectorAll('#v-set select.field')) {
    const wrap = document.createElement('div');
    wrap.className = 'set-pick';
    select.before(wrap);
    const button = document.createElement('button');
    Object.assign(button, { type: 'button', className: 'field set-pick-btn', id: select.id + '-pick' });
    button.setAttribute('aria-haspopup', 'listbox');
    button.setAttribute('aria-expanded', 'false');
    button.append(document.createElement('span'));
    const menu = document.createElement('div');
    Object.assign(menu, { className: 'glass glass-popover set-pick-menu', hidden: true });
    menu.setAttribute('role', 'listbox');
    select.hidden = true;
    wrap.append(select, button, menu);
    const label = document.querySelector(`label[for="${select.id}"]`);
    if (label) label.htmlFor = button.id;
    menu.setAttribute('aria-label', label?.textContent ?? '');
    const picker = { select, button, menu };
    pickers.push(picker);

    const open = () => {
      closePickers(picker);
      menu.innerHTML = [...select.options].map(option => `<button type="button" role="option" data-value="${option.value}"
        aria-selected="${option.selected}">${option.text}</button>`).join('');
      menu.hidden = false;
      button.setAttribute('aria-expanded', 'true');
      menu.querySelector('[aria-selected="true"]')?.focus();
    };
    const close = () => {
      closePickers();
      button.focus();
    };
    button.onclick = () => (menu.hidden ? open() : close());
    menu.onclick = event => {
      const choice = event.target.closest('[data-value]');
      if (!choice) return;
      if (select.value !== choice.dataset.value) {
        select.value = choice.dataset.value;
        select.dispatchEvent(new Event('change', { bubbles: true }));
      }
      syncPickers();
      close();
    };
    menu.onkeydown = event => {
      const items = [...menu.querySelectorAll('[role="option"]')];
      const i = items.indexOf(document.activeElement);
      if (event.key === 'Escape') close();
      else if (event.key === 'ArrowDown') items[Math.min(items.length - 1, i + 1)].focus();
      else if (event.key === 'ArrowUp') items[Math.max(0, i - 1)].focus();
      else return;
      event.preventDefault();
    };
  }
  document.addEventListener('click', event => {
    if (!event.target.closest('.set-pick')) closePickers();
  });
}

export function initSettings(onChange) {
  for (let n = 0; n <= 10; n++) $('#cGrammarNew').add(new Option(n, n));
  initPickers();
  function cfgChanged() {
    meta.t = Date.now();
    markDirty('meta');
    onChange();
  }

  $('#cTheme').addEventListener('change', event => {
    cfg.theme = event.target.value;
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
