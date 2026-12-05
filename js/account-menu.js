import { $ } from './ui.js';

export function updateAccountMenu(user) {
  const signedIn = Boolean(user);
  const name = user?.displayName?.trim() || user?.email || 'Người dùng';
  const button = $('#account-button');
  button.dataset.signedIn = String(signedIn);
  button.setAttribute('aria-label', 'Tài khoản: ' + (signedIn ? name : 'Khách'));
  $('#account-button-name').textContent = signedIn ? name : 'Khách';
  $('#account-name').textContent = signedIn ? name : 'Chưa đăng nhập';
  $('#account-email').textContent = user?.email || '';
  $('#account-email').hidden = !user?.email;
  $('#account-summary-avatar').hidden = !signedIn;
  $('#sign-in').hidden = signedIn;
  $('#sign-out').hidden = !signedIn;
  document.querySelectorAll('.account-avatar').forEach(avatar => {
    const fallback = avatar.querySelector('.account-avatar-fallback');
    avatar.querySelector('img')?.remove();
    fallback.hidden = false;
    if (signedIn) fallback.textContent = Array.from(name)[0].toLocaleUpperCase('vi');
    else fallback.replaceChildren($('#account-person-icon').content.cloneNode(true));
    if (!user?.photoURL) return;
    const img = document.createElement('img');
    img.alt = '';
    img.referrerPolicy = 'no-referrer';
    img.hidden = true;
    img.onload = () => { img.hidden = false; fallback.hidden = true; };
    img.onerror = () => { img.hidden = true; fallback.hidden = false; };
    img.src = user.photoURL;
    avatar.prepend(img);
  });
}

export function initAccountMenu(enabled, openSettings) {
  const area = $('#account-area');
  const button = $('#account-button');
  const menu = $('#account-menu');
  $('#account-summary').hidden = !enabled;
  $('#account-profile').hidden = !enabled;

  function close(returnFocus = false) {
    menu.hidden = true;
    button.setAttribute('aria-expanded', 'false');
    if (returnFocus) button.focus();
  }
  const items = () => [...menu.querySelectorAll('button:not(:disabled):not([hidden])')];
  function open(last = false) {
    menu.hidden = false;
    button.setAttribute('aria-expanded', 'true');
    const buttons = items();
    (last ? buttons.at(-1) : buttons[0])?.focus();
  }
  button.addEventListener('click', () => menu.hidden ? open() : close());
  button.addEventListener('keydown', event => {
    if (!['ArrowDown', 'ArrowUp'].includes(event.key)) return;
    event.preventDefault();
    open(event.key === 'ArrowUp');
  });
  menu.addEventListener('click', event => {
    const item = event.target.closest('button');
    if (!item || item.id === 'account-profile') return;
    close(true);
    if (item.id === 'account-settings') openSettings();
  });
  menu.addEventListener('keydown', event => {
    if (!['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(event.key)) return;
    event.preventDefault();
    const buttons = items();
    const index = buttons.indexOf(document.activeElement);
    const next = event.key === 'Home' ? 0 : event.key === 'End' ? buttons.length - 1
      : (index + (event.key === 'ArrowDown' ? 1 : -1) + buttons.length) % buttons.length;
    buttons[next]?.focus();
  });
  document.addEventListener('click', event => {
    if (!area.contains(event.target)) close();
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && !menu.hidden) {
      event.preventDefault();
      close(true);
    }
  });
  area.addEventListener('focusout', event => {
    if (!area.contains(event.relatedTarget)) close();
  });
}
