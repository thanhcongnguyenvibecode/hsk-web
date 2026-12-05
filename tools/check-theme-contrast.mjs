// Run: node tools/check-theme-contrast.mjs
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
const css = await readFile(new URL('../css/tokens.css', import.meta.url), 'utf8');
const rgb = hex => hex.slice(1).match(/../g).map(x => parseInt(x, 16));
const luminance = color => color.map(v => (v /= 255) <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4)
  .reduce((sum, v, i) => sum + v * [.2126,.7152,.0722][i], 0);
const contrast = (a, b) => {
  const x = luminance(a), y = luminance(b);
  return (Math.max(x, y) + .05) / (Math.min(x, y) + .05);
};
const blend = (a, b, alpha) => b.map((v, i) => a[i] * alpha + v * (1 - alpha));
for (const theme of ['son','toi','hong','bac-ha']) {
  const block = css.match(new RegExp(':root\\[data-theme="' + theme + '"\\]\\{([^}]+)'))[1];
  const p = Object.fromEntries(block.split(';').filter(v => v.includes(':')).map(v => v.trim().split(/:(.*)/s).slice(0,2)));
  const fields = ['--field-coral','--field-jade','--field-gold'].map(k => p[k].match(/[\d.]+/g).map(Number));
  const tint = p['--glass-tint'].split(' ').map(Number);
  const sheen = +p['--glass-highlight'].match(/[\d.]+(?=\))/)[0];
  const backgrounds = [rgb(p['--paper'])];
  // All 0/max combinations bound the radial-gradient fields; include nested glass and solid fallbacks.
  for (let mask = 0; mask < 8; mask++) {
    let bg = rgb(p['--bg']);
    for (let i = fields.length - 1; i >= 0; i--) if (mask & (1 << i)) bg = blend(fields[i].slice(0,3), bg, fields[i][3]);
    backgrounds.push(bg);
    for (const alpha of [+p['--glass-card-frost'], .94,.88,.96,1]) {
      const surface = blend([255,255,255], blend(tint, bg, alpha), sheen);
      backgrounds.push(surface, blend([255,255,255], blend(tint, surface, .88), sheen));
    }
  }
  // Floating chrome/popovers can cover any pixel, including a white number or black ink.
  for (const underlying of [[0,0,0],[255,255,255]]) for (const alpha of [.94,.96]) {
    const surface = blend(tint, underlying, alpha);
    backgrounds.push(surface, blend([255,255,255],surface,sheen));
  }
  const ratios = Object.fromEntries(['--ink','--mut','--heading','--accent'].map(k => [k,Math.min(...backgrounds.map(bg => contrast(rgb(p[k]),bg)))]));
  ratios['--accent'] = Math.min(ratios['--accent'],contrast(rgb(p['--accent']),rgb(p['--accent-soft'])));
  ratios.button = contrast([255,255,255],rgb(p['--accent-solid']));
  for (const [label, ratio] of Object.entries(ratios)) assert.ok(ratio >= 4.5, theme + ' ' + label + ': ' + ratio);
  console.log(theme + ': ' + Object.entries(ratios).map(([k,v]) => k + ' ' + v.toFixed(2) + ':1').join(', '));
}
for (const [fg,bg] of [['#11795a','#e1f3ec'],['#b52b1b','#fbe6e2'],['#925000','#fff0d5'],['#ffffff','#bf4233'],['#ffffff','#a9600c'],['#ffffff','#c8321f']]) {
  const ratio = contrast(rgb(fg),rgb(bg));
  assert.ok(ratio >= 4.5, fg + ' / ' + bg);
  console.log(fg + ' / ' + bg + ': ' + ratio.toFixed(2) + ':1');
}
