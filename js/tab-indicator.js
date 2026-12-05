// A glass pill that slides behind the selected tab. The edge in front moves
// faster than the one behind, so the pill stretches like a drop, then settles.
const FAST = 260, SLOW = 440;
let tabs, pill, current;

function place(animate) {
  const selected = tabs.querySelector('button[aria-selected="true"]');
  if (!selected) {
    pill.classList.remove('on');
    current = null;
    return;
  }
  const box = tabs.getBoundingClientRect(), rect = selected.getBoundingClientRect();
  if (!rect.width) return; // not laid out yet; the ResizeObserver calls again once it is
  const left = rect.left - box.left - tabs.clientLeft;
  const right = box.right - rect.right - tabs.clientLeft;
  const top = rect.top - box.top - tabs.clientTop;
  const bottom = box.bottom - rect.bottom - tabs.clientTop;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!animate || reduced || !current || !pill.classList.contains('on')) {
    pill.style.transitionDuration = '0ms';
  } else {
    const movingRight = left > current.left;
    pill.style.transitionDuration = movingRight
      ? `${SLOW}ms, ${FAST}ms, ${FAST}ms, ${FAST}ms, 200ms`
      : `${FAST}ms, ${SLOW}ms, ${FAST}ms, ${FAST}ms, 200ms`;
  }
  Object.assign(pill.style, { left: left + 'px', right: right + 'px', top: top + 'px', bottom: bottom + 'px' });
  pill.classList.add('on');
  current = { left };
}

export function updateTabIndicator(animate = true) {
  if (!tabs) return;
  // Synchronous on purpose: requestAnimationFrame is paused in background tabs and embedded panes,
  // which left the pill unplaced. Reading two rects per tab change is cheap.
  place(animate);
}

export function initTabIndicator() {
  tabs = document.querySelector('.tabs');
  if (!tabs) return;
  pill = document.createElement('span');
  pill.className = 'tab-pill';
  pill.setAttribute('aria-hidden', 'true');
  tabs.prepend(pill);
  // Layout changes (resize, phone/desktop switch, font load) jump without animating.
  const resize = new ResizeObserver(() => updateTabIndicator(false));
  resize.observe(tabs);
  for (const button of tabs.querySelectorAll('button')) resize.observe(button);
  addEventListener('load', () => updateTabIndicator(false));
  document.fonts?.ready.then(() => updateTabIndicator(false));
}
