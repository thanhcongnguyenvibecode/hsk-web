# Brief UI-4: Tổng quan cards in a 2×2 grid on phones

You are working in `D:\Code\EasyHanyu`, a git repo on branch `main`. **Do not commit**; Claude reviews and commits.
- Plain HTML/CSS/ES modules, no build step, no runtime packages. All UI text is Vietnamese.
- Read `docs/design-system.md` first (view ownership, token rules, `:where(#v-home)` scoping).
- **Only edit files in `views/home/`.** Do not touch `css/*.css`, `index.html`, `sw.js`, `js/cache.js` or another view; Claude bumps the cache. No raw colours: use tokens from `css/tokens.css`.

## The user's complaint
On a phone (≤600px) the four cards on Tổng quan (Từ vựng, Ngữ pháp, Sổ từ, Luyện câu) are stacked one under another, so the page is very long. The user wants them in a **2×2 grid** on phones.

## Current layout
- `views/home/home.html`: `.home-grid` holds 4 `.home-card` articles plus the wide `#home-activity` card. Each card has header, `.home-nums` (number boxes written by `home.js`), `.home-hint`, `.home-actions` (1–2 buttons) and, for Từ vựng/Ngữ pháp, a `<details class="drawer">` with level progress (`.levels` / `.lv` rows).
- `views/home/home.css`: desktop uses a 2-column grid with `grid-template-rows: subgrid` so sections line up; the `@media(max-width:600px)` block switches to one column with flex cards.

## What to build (≤600px only; desktop must look exactly as now)
- `.home-grid` is 2 equal columns on phones. `#home-activity` (the 30-day heatmap) stays full width under the four cards.
- Compact card content that fits a ~165px-wide card at 375px viewport, and still fits at 360px:
  - Header: smaller icon and title, on one line.
  - Number boxes: a compact form that stays readable (number ≥18px, label ≥12px). Labels may wrap to two lines but no text may be cut off or overflow. Choose the layout (e.g. one box per row with number and label side by side) that keeps the card shortest.
  - Hide `.home-hint` on phones (visually only; `#restore-note` and `#grammar-quick-note` must stay in the DOM because buttons use them via `aria-describedby`).
  - Buttons: full card width, min-height 44px, labels may wrap; the primary button stays visually primary.
  - Progress drawer: still usable. Restack each `.lv` row so it fits the narrow card (for example label + count on the first line, track below).
- The two cards in a row have equal height and their button groups line up at the bottom. Opening one card's drawer must not leave a large empty gap inside the sibling's middle (it may grow at the bottom).
- Keep every id, `data-go`, class that `home.js` reads or writes, and all behaviour.

## Check before finishing
- No horizontal scroll at 360px and 375px width; no text clipped or overlapping.
- Desktop (≥601px) layout unchanged.
- `node --check` on any JS you touched.
- Write `docs/briefs/ui-4-home-phone-grid.result.md`: what you changed, what you could not do, what Claude should check in a browser.
