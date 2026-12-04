import { $ } from '../ui.js';
import { LEVELS, levelOf } from '../data.js';
import { S, cfg, meta, markDirty, mergeCards, mergeMeta, autoplayExamples, setAutoplayExamples } from '../store.js';
import { MODES } from '../srs.js';
import { speak } from '../audio.js';

export function renderSettings() {
  $('#cLv').innerHTML = LEVELS.map(level =>
    `<label><input type="checkbox" value="${level}" ${cfg.levels.includes(level) ? 'checked' : ''}>HSK ${level}</label>`).join('');
  $('#cMode').innerHTML = Object.entries(MODES).map(([key, label]) =>
    `<label><input type="checkbox" value="${key}" ${cfg.modes[key] ? 'checked' : ''}>${label}</label>`).join('');
  $('#cNew').value = String(cfg.newPerDay);
  $('#cRate').value = String(cfg.rate);
  $('#cAutoplay').checked = autoplayExamples();
}

export function initSettings(onChange) {
  function cfgChanged() {
    meta.t = Date.now();
    markDirty('meta');
    onChange();
  }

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
  $('#cRate').onchange = event => {
    cfg.rate = +event.target.value;
    cfgChanged();
    speak('你好，我们开始吧');
  };
  $('#cAutoplay').onchange = event => setAutoplayExamples(event.target.checked);

  $('#bCopy').onclick = async () => {
    const text = JSON.stringify({ S, cfg, meta });
    try {
      await navigator.clipboard.writeText(text);
      $('#impMsg').textContent = 'Đã chép ' + Object.keys(S).length + ' thẻ vào bộ nhớ tạm.';
    } catch {
      $('#tImp').value = text;
      $('#impMsg').textContent = 'Không chép tự động được — bản sao lưu đã nằm trong ô trên, bạn tự chép nhé.';
    }
  };
  $('#bImp').onclick = () => {
    try {
      const backup = JSON.parse($('#tImp').value);
      const words = Object.keys(backup.S || {});
      if (!words.length) throw new Error();
      mergeCards(backup.S);
      const keys = new Set(words.map(levelOf).filter(Boolean).map(level => 'L' + level));
      if (backup.meta) {
        mergeMeta({ meta: backup.meta, cfg: backup.cfg, t: Date.now() });
        keys.add('meta');
      }
      markDirty(...keys);
      renderSettings();
      onChange();
      $('#impMsg').textContent = 'Đã nhập ' + words.length + ' thẻ.';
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
