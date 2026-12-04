import { $ } from './ui.js';
import { initAudio, stopAudio } from './audio.js';
import { firebaseConfig } from './firebase-config.js';
import { loadLocal } from './store.js';
import { refreshLearn, renderStats, startSession } from './views/learn.js';
import { renderDict, refreshWordBook } from './views/dict.js';
import { initSettings, renderSettings } from './views/settings.js';
import { initRestore, openRestore, resetRestore } from './views/restore.js';
import { resetPractice, resumePractice } from './views/practice.js';
import { initGrammar, refreshGrammar, resetGrammar } from './views/grammar.js';
import { closeWord } from './word-popover.js';

function showTab(tab) {
  const changed = $('#v-' + tab).hidden;
  if (changed) {
    closeWord();
    stopAudio();
  }
  document.querySelectorAll('.tabs button').forEach(button => {
    const active = button.dataset.tab === (tab === 'restore' ? 'learn' : tab);
    button.setAttribute('aria-selected', active);
  });
  for (const view of ['learn', 'dict', 'grammar', 'practice', 'set', 'restore']) $('#v-' + view).hidden = view !== tab;
  if (tab === 'dict') renderDict();
  if (tab === 'learn') {
    renderStats();
    refreshGrammar();
  }
  if (tab === 'grammar') refreshGrammar();
  if (tab === 'restore') openRestore();
  if (tab === 'practice' && changed) resumePractice();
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
$('#grammar-link').onclick = event => {
  event.preventDefault();
  showTab('grammar');
  $('#grammar-start').focus();
};

if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('./sw.js', { type: 'module', updateViaCache: 'none' }).catch(() => {});
}

loadLocal();
initAudio();
initGrammar();
initSettings(({ grammarOnly } = {}) => {
  resetGrammar();
  if (grammarOnly) return;
  resetPractice();
  startSession();
});
initRestore(startSession);
$('#v-practice').addEventListener('review-today', () => startSession());
document.addEventListener('word-review-changed', () => {
  refreshLearn(true);
  refreshWordBook();
});
renderSettings();
startSession();

if (firebaseConfig) {
  import('./sync.js').then(({ initSync }) => {
    initSync(firebaseConfig, ({ accountChanged, cfgChanged, cardsChanged, grammarChanged }) => {
      if (accountChanged) {
        closeWord();
        resetRestore();
      }
      if (accountChanged || cfgChanged) {
        if (!$('#v-practice').hidden) stopAudio();
        resetPractice();
        resetGrammar();
        $('#tImp').value = '';
        $('#impMsg').textContent = '';
        renderSettings();
        startSession();
      } else {
        refreshLearn(cardsChanged);
        if (grammarChanged) refreshGrammar();
      }
      if (!$('#v-dict').hidden) renderDict();
    });
  });
}
