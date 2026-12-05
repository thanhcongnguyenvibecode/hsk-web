import { initTheme } from './theme.js';
import { $ } from './ui.js';
import { initAudio, stopAudio } from './audio.js';
import { firebaseConfig } from './firebase-config.js';
import { loadLocal } from './store.js';
import { refreshLearn, renderStats, startSession } from '../views/learn/learn.js';
import { renderDict, refreshWordBook } from '../views/dict/dict.js';
import { initSettings, renderSettings } from '../views/settings/settings.js';
import { initRestore, openRestore, resetRestore } from '../views/restore/restore.js';
import { resetPractice, resumePractice } from '../views/practice/practice.js';
import { initGrammar, refreshGrammar, resetGrammar } from '../views/grammar/grammar.js';
import { closeWord } from './word-popover.js';
import { initHome, renderHome } from '../views/home/home.js';
import { initAccountMenu } from './account-menu.js';
import { initTabIndicator, updateTabIndicator } from './tab-indicator.js';

initTabIndicator();

const VIEWS = ['home', 'learn', 'dict', 'grammar', 'practice', 'set', 'restore'];
const HASH = {
  home: 'tong-quan', learn: 'hoc', grammar: 'ngu-phap', practice: 'luyen-cau',
  dict: 'tu-dien', set: 'cai-dat', restore: 'khoi-phuc'
};
const TAB_OF = Object.fromEntries(Object.entries(HASH).map(([tab, hash]) => [hash, tab]));
const PARENT = { restore: 'home', set: null };

function showTab(tab, { push = true } = {}) {
  if (!VIEWS.includes(tab)) tab = 'home';
  const changed = $('#v-' + tab).hidden;
  if (changed) {
    closeWord();
    stopAudio();
  }
  const selected = tab in PARENT ? PARENT[tab] : tab;
  document.querySelectorAll('.tabs button').forEach(button => {
    button.setAttribute('aria-selected', button.dataset.tab === selected);
  });
  updateTabIndicator();
  $('#account-button').classList.toggle('active', tab === 'set');
  for (const view of VIEWS) $('#v-' + view).hidden = view !== tab;
  if (push && location.hash.slice(1) !== HASH[tab]) history.pushState(null, '', '#' + HASH[tab]);
  if (changed) window.scrollTo(0, 0);
  if (tab === 'home') renderHome();
  if (tab === 'dict') renderDict();
  if (tab === 'learn') {
    renderStats();
    refreshGrammar();
  }
  if (tab === 'grammar') refreshGrammar();
  if (tab === 'restore') openRestore();
  if (tab === 'practice' && changed) resumePractice();
}

const tabFromHash = () => TAB_OF[decodeURIComponent(location.hash.slice(1))] ?? 'home';
window.addEventListener('popstate', () => showTab(tabFromHash(), { push: false }));

document.querySelector('.tabs').addEventListener('click', event => {
  const button = event.target.closest('button');
  if (button) showTab(button.dataset.tab);
});
initAccountMenu(Boolean(firebaseConfig), () => showTab('set'));
$('#open-restore').onclick = () => {
  showTab('restore');
  $('#r-level').focus();
};
$('#close-restore').onclick = () => {
  showTab('home');
  $('#open-restore').focus();
};
document.addEventListener('click', event => {
  const link = event.target.closest('a[href^="#"]');
  const tab = link && TAB_OF[link.getAttribute('href').slice(1)];
  if (!tab) return;
  event.preventDefault();
  showTab(tab);
});

initHome(target => {
  if (target === 'grammar-review') {
    showTab('grammar');
    $('#grammar-start').click();
  } else if (target === 'grammar-quick') {
    showTab('grammar');
    if ($('#grammar-quick').getAttribute('aria-pressed') !== 'true') $('#grammar-quick').click();
  } else if (target === 'wordbook') {
    showTab('dict');
    if ($('#word-book-filter').getAttribute('aria-pressed') !== 'true') $('#word-book-filter').click();
  } else showTab(target);
});

if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('./sw.js', { type: 'module', updateViaCache: 'none' }).catch(() => {});
}

loadLocal();
initTheme();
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
showTab(tabFromHash(), { push: false });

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
      renderHome();
    });
  });
}
