# UI-10: Tổng quan — ô số ngắn gọn, xếp ngang; icon chữ Hán không kẻ ô

Repo: Easy Hanyu (static PWA, no build). Read `CLAUDE.md` and `docs/design-system.md` first.
**Only edit `views/home/home.js` and `views/home/home.css`.** Do not bump `CACHE_NAME`. Do not commit. Only code; Claude reviews.

## 1. Shorter labels (views/home/home.js, the `nums([...])` calls ~lines 162–174)
The numbers are already "today" figures, so drop "hôm nay" and make labels parallel:

| Card | Old | New |
|---|---|---|
| Từ vựng | `cần ôn` · `từ mới hôm nay` · `đã làm hôm nay` | `từ cần ôn` · `từ cần học` · `từ đã học` |
| Ngữ pháp | `cần ôn` · `điểm mới` | `điểm cần ôn` · `điểm cần học` |
| Sổ từ | `cần ôn` · `từ đã lưu` | `từ cần ôn` · `từ đã lưu` |
| Luyện câu | `câu hôm nay` | `câu đã luyện` |

Keep the values and the `hot` flags as they are.

## 2. Boxes side by side, number above label (views/home/home.css)
Today on phones (`@media(max-width:600px)` block at the end of home.css) `.home-nums` is one column and each `.num-box` is a long pill with number left, text right.
Change to: the boxes of a card sit **in one row, equal width** (a card with 3 boxes → 3 columns, 2 → 2, 1 → 1; e.g. `grid-auto-flow:column;grid-auto-columns:minmax(0,1fr)`), and inside each box the **number on top, label below**, both centred.
- Phone cards are ~165px wide, so a 3-box row gives ~50px per box: number `var(--text-title)` is fine; label `var(--text-xs)`, allowed to wrap to 2 lines (remove the nowrap/ellipsis), `line-height:1.25`, `text-align:center`. Tighten padding (about `6px 4px`) and gap (about 4px).
- Keep the row heights aligned across the two cards of a pair (the existing subgrid stays).
- Desktop (>600px): apply the same "number on top, label below, centred, equal columns per card" look; `.home-nums` currently has a fixed `repeat(3,…)` — switch it to the auto-flow column rule so 2-box cards fill the width.
- No hard-coded colours; reuse existing tokens. Keep `.num-box`/`.hot` classes (colours come from components.css).

## 3. Card icon without the exercise-book grid
`.home-icon` (home.css line ~17–18) draws a cross of grid lines behind the Hán character via `background:linear-gradient(...)`. Remove that background so only the bordered square with the character centred remains (keep border, radius, colour, size; keep `display:grid;place-items:center`). Make sure the glyph is visually centred (`line-height:1`).

## Done when
Phone 375×812: each of the four cards shows its boxes in a single row, number above a short label, no "hôm nay" in labels, icons are plain bordered squares with a centred character. Desktop still looks tidy.
