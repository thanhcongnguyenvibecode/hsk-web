import { CACHE_NAME } from './cache.js';

const views = ['home', 'learn', 'grammar', 'practice', 'dialogue', 'dict', 'settings'];
const message = 'Không tải được giao diện. Kiểm tra kết nối rồi tải lại trang.';

function showError(section) {
  const error = document.createElement('p');
  error.className = 'note';
  error.setAttribute('role', 'alert');
  error.textContent = message;
  section.replaceChildren(error);
}

const loaded = await Promise.all(views.map(async name => {
  const section = document.querySelector('#v-' + (name === 'settings' ? 'set' : name));
  const url = new URL('../views/' + name + '/' + name + '.html', import.meta.url);
  url.searchParams.set('v', CACHE_NAME);
  try {
    const response = await fetch(url);
    if (!response.ok) throw new Error();
    section.innerHTML = await response.text();
    return true;
  } catch {
    showError(section);
    return false;
  }
}));

document.querySelector('main').removeAttribute('aria-busy');
if (loaded.every(Boolean)) {
  await import('./app.js');
  // Glass is optional; a failed enhancement must not affect the app.
  import('./glass.js').catch(() => {});
} else {
  // View modules read elements on evaluation; do not start with incomplete markup.
  showError(document.querySelector('main section:not([hidden])'));
}
