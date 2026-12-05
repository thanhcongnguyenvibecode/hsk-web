export const THEMES = ['son', 'toi', 'hong', 'bac-ha', 'tu-dong'];
const colors = { son: '#f8f5ef', toi: '#000000', hong: '#f9e1e8', 'bac-ha': '#dff4f1' };
export const validTheme = value => THEMES.includes(value);

export function readTheme() {
  try {
    const value = localStorage.getItem('hsk-theme');
    if (validTheme(value)) return value;
  } catch {}
  return 'son';
}

export function applyTheme(value) {
  const theme = validTheme(value) ? value : 'son';
  const resolved = theme === 'tu-dong' ? (matchMedia('(prefers-color-scheme: dark)').matches ? 'toi' : 'son') : theme;
  document.documentElement.dataset.themePreference = theme;
  document.documentElement.dataset.theme = resolved;
  document.querySelector('meta[name="theme-color"]').content = colors[resolved];
  for (const input of document.querySelectorAll('input[name="hsk-theme"]')) input.checked = input.value === theme;
  try { localStorage.setItem('hsk-theme', theme); } catch {}
}

export function initTheme() {
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => {
    if (document.documentElement.dataset.themePreference === 'tu-dong') applyTheme('tu-dong');
  });
}
