import { applyTheme } from '../../js/theme.js';
import { $ } from '../../js/ui.js';
import { LEVELS } from '../../js/data.js';
import { cfg, meta, grammarLimit, setGrammarLimit, markDirty, autoplayExamples, setAutoplayExamples } from '../../js/store.js';
import { MODES } from '../../js/srs.js';
import { speak } from '../../js/audio.js';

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
