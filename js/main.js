import { $ } from './ui.js';
import { initAudio } from './audio.js';
import { firebaseConfig } from './firebase-config.js';
import { loadLocal } from './store.js';
import { refreshLearn, renderStats, startSession } from './views/learn.js';
import { renderDict } from './views/dict.js';
import { initSettings, renderSettings } from './views/settings.js';
import { initRestore, openRestore, resetRestore } from './views/restore.js';

function showTab(tab) {
  document.querySelectorAll('.tabs button').forEach(button => {
    const active = button.dataset.tab === (tab === 'restore' ? 'learn' : tab);
    button.setAttribute('aria-selected', active);
  });
  for (const view of ['learn', 'dict', 'set', 'restore']) $('#v-' + view).hidden = view !== tab;
  if (tab === 'dict') renderDict();
  if (tab === 'learn') renderStats();
  if (tab === 'restore') openRestore();
}

document.querySelector('.tabs').addEventListener('click', event => {
  const button = event.target.closest('button');
  if (button) showTab(button.dataset.tab);
});
$('#open-restore').onclick = () => {
  showTab('restore');
  $('#r-level').focus();
};
$('#close-restore').onclick = () => {
  showTab('learn');
  $('#open-restore').focus();
};

if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('./sw.js', { type: 'module', updateViaCache: 'none' }).catch(() => {});
}

loadLocal();
initAudio();
initSettings(startSession);
initRestore(startSession);
renderSettings();
startSession();

if (firebaseConfig) {
  import('./sync.js').then(({ initSync }) => {
    initSync(firebaseConfig, ({ accountChanged, cfgChanged, cardsChanged }) => {
      if (accountChanged) resetRestore();
      if (accountChanged || cfgChanged) {
        $('#tImp').value = '';
        $('#impMsg').textContent = '';
        renderSettings();
        startSession();
      } else {
        refreshLearn(cardsChanged);
      }
      if (!$('#v-dict').hidden) renderDict();
    });
  });
}
