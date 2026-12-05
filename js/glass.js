const NS = 'http://www.w3.org/2000/svg';
const levels = ['chrome', 'card', 'control', 'popover'];
const targets = '.top, .tabs, #v-home .home-card:nth-child(-n+2)';
const desktop = matchMedia('(min-width: 901px) and (hover: hover) and (pointer: fine)');
const motion = matchMedia('(prefers-reduced-motion: reduce)');
const transparency = matchMedia('(prefers-reduced-transparency: reduce)');
const forced = matchMedia('(forced-colors: active)');
const chromium = /(?:Chrome|Chromium|Edg)\//.test(navigator.userAgent)
  && !/Android|Mobile/.test(navigator.userAgent);
let svg, frame;

function element(name, attributes = {}) {
  const node = document.createElementNS(NS, name);
  for (const [key, value] of Object.entries(attributes)) node.setAttribute(key, value);
  return node;
}

// A neutral centre and a rounded edge band: RG encode the surface normal.
function edgeMap(width, height, radius, bezel) {
  const canvas = document.createElement('canvas');
  const ratio = Math.min(1, 600 / width, 600 / height);
  canvas.width = Math.max(2, Math.round(width * ratio));
  canvas.height = Math.max(2, Math.round(height * ratio));
  const context = canvas.getContext('2d');
  if (!context) throw new Error('Canvas unavailable');
  const image = context.createImageData(canvas.width, canvas.height);
  const halfW = canvas.width / 2, halfH = canvas.height / 2;
  const r = Math.min(radius * ratio, halfW, halfH);
  const band = Math.max(1, Math.min(bezel * ratio, halfW, halfH));
  for (let y = 0; y < canvas.height; y++) {
    for (let x = 0; x < canvas.width; x++) {
      const dx = x + .5 - halfW, dy = y + .5 - halfH;
      const qx = Math.abs(dx) - halfW + r, qy = Math.abs(dy) - halfH + r;
      const nx = Math.max(qx, 0), ny = Math.max(qy, 0);
      const length = Math.hypot(nx, ny);
      const distance = -(length + Math.min(Math.max(qx, qy), 0) - r);
      const strength = distance > 0 && distance < band ? Math.sin(Math.PI * distance / band) * .22 : 0;
      const normalX = length ? nx / length : Number(qx > qy);
      const normalY = length ? ny / length : Number(qy >= qx);
      const i = (y * canvas.width + x) * 4;
      image.data[i] = Math.round(127.5 + 255 * strength * normalX * Math.sign(dx));
      image.data[i + 1] = Math.round(127.5 + 255 * strength * normalY * Math.sign(dy));
      image.data[i + 2] = 128;
      image.data[i + 3] = 255;
    }
  }
  context.putImageData(image, 0, 0);
  return canvas.toDataURL();
}

function buildFilter(level, style, reference) {
  // Tokens can be empty while stylesheets are still loading; bail out and let the next refresh build it.
  const finite = value => { if (!Number.isFinite(value)) throw new Error('glass token not ready'); return value; };
  const token = name => finite(parseFloat(style.getPropertyValue(name)));
  const bounds = reference?.getBoundingClientRect();
  const width = bounds?.width || 400, height = bounds?.height || 300;
  const radius = reference ? finite(parseFloat(getComputedStyle(reference).borderTopLeftRadius)) : token('--glass-radius');
  const filter = element('filter', { id: 'glass-' + level, x: '0%', y: '0%', width: '100%', height: '100%', 'color-interpolation-filters': 'sRGB' });
  filter.append(element('feImage', { href: edgeMap(width, height, radius, token('--glass-bezel')), x: '0', y: '0', width: '100%', height: '100%', preserveAspectRatio: 'none', result: 'edge' }));
  const scale = level === 'card' ? token('--glass-refract') : token('--glass-' + level + '-refract');
  const dispersion = token('--glass-dispersion');
  for (const [index, channel] of ['r', 'g', 'b'].entries()) {
    filter.append(element('feDisplacementMap', { in: 'SourceGraphic', in2: 'edge', scale: scale * (1 + (1 - index) * dispersion), xChannelSelector: 'R', yChannelSelector: 'G', result: 'shift-' + channel }));
    const matrix = [0, 0, 0].map((_, row) => [0, 0, 0, 0, 0].map((_, col) => Number(row === index && col === index)).join(' ')).join(' ') + ' 0 0 0 1 0';
    filter.append(element('feColorMatrix', { in: 'shift-' + channel, type: 'matrix', values: matrix, result: channel }));
  }
  filter.append(element('feBlend', { in: 'r', in2: 'g', mode: 'screen', result: 'rg' }));
  filter.append(element('feBlend', { in: 'rg', in2: 'b', mode: 'screen' }));
  return filter;
}

function refresh() {
  cancelAnimationFrame(frame);
  frame = requestAnimationFrame(() => {
    const surfaces = [...document.querySelectorAll(targets)];
    for (const surface of surfaces) {
      surface.removeAttribute('data-glass-refract');
      surface.style.removeProperty('--glass-filter');
    }
    if (!chromium || !desktop.matches || motion.matches || transparency.matches || forced.matches
        || !CSS.supports('backdrop-filter', 'url("#glass-card") blur(3px)')) {
      svg?.remove();
      svg = null;
      return;
    }
    try {
      const style = getComputedStyle(document.documentElement);
      const definitions = element('defs');
      for (const level of levels) {
        const reference = level === 'card' ? surfaces.find(node => node.classList.contains('home-card'))
          : level === 'chrome' ? document.querySelector('.tabs') : null;
        definitions.append(buildFilter(level, style, reference));
      }
      if (!svg) {
        svg = element('svg', { class: 'glass-filters', 'aria-hidden': 'true', focusable: 'false' });
        document.body.append(svg);
      }
      svg.replaceChildren(definitions);
      for (const surface of surfaces) {
        const level = surface.classList.contains('home-card') ? 'card' : 'chrome';
        surface.style.setProperty('--glass-filter', 'url("#glass-' + level + '")');
        surface.setAttribute('data-glass-refract', level);
      }
    } catch {
      // Optical enhancement must never prevent studying or the frosted fallback.
      svg?.remove();
      svg = null;
    }
  });
}

for (const preference of [desktop, motion, transparency, forced]) preference.addEventListener('change', refresh);
new MutationObserver(refresh).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
const resize = new ResizeObserver(refresh);
for (const surface of document.querySelectorAll(targets)) resize.observe(surface);
refresh();
