# Brief UI-11: Tổng quan — one main number per card (phương án B)

Repo: Easy Hanyu, static PWA, no build step, at `D:\Claude Workspace\hsk-web`. Read `CLAUDE.md` and `docs/design-system.md` first.
**Only edit `views/home/home.js`, `views/home/home.css` and, if needed, `views/home/home.html`.** Do not touch `css/*.css` (Claude is changing the `--stat-*` tokens in `css/tokens.css` at the same time), `index.html`, `sw.js`, `js/cache.js`, shared `js/*.js` or another view. No raw colours: tokens only. Do not commit, do not bump `CACHE_NAME`. Only code; Claude reviews in the browser.

## The problem
On a 360px phone the Từ vựng card shows three `.num-box` side by side, each only 44px wide. A 3-digit number such as `128` (20px bold) wraps onto two lines. The cards sit in a 2×2 grid on phones (≤600px) and 2 columns on desktop, aligned with `grid-template-rows: subgrid`.

## What to build
Each of the four cards shows **one main number** (what to do now) and **one small secondary line** with the other figures.

| Card | Main number (when > 0) | Otherwise main number | Secondary line (omit the figure used as main; omit line if empty) |
|---|---|---|---|
| Từ vựng | `wordDue` · `từ cần ôn` (hot) | `words.newLeft` · `từ cần học` | `20 cần học · 148 đã học` style, from `newLeft`, `done` |
| Ngữ pháp | `grammar.due` · `điểm cần ôn` (hot) | `grammar.fresh` · `điểm cần học` (`…` while null) | `3 cần học` |
| Sổ từ | `bookDue` · `từ cần ôn` (hot) | `bookSize` · `từ đã lưu` | `12 đã lưu` |
| Luyện câu | `meta.days[d]?.p || 0` · `câu đã luyện` | — | `hôm nay` |

- Keep using the shared `.num-box` (and `.hot` when the main number is a due count > 0); it gets its colours from tokens. Make it span the card's content width.
- Inside the box: the number large (desktop ~32px, phone ~26px), label beside or under it. **Digits never wrap**: `white-space:nowrap`, `font-variant-numeric:tabular-nums`. Up to 5 digits must fit in a card at 320px viewport width; if needed shrink the number with `clamp()` / container query units, never `overflow-wrap:anywhere`.
- Secondary line: `font-size: var(--text-sm)` (phone `var(--text-xs)`), `color: var(--mut)`, numbers in `<b>`. It replaces the role of the old extra boxes, not `.home-hint` (keep the hints as they are, still visually hidden on phones).
- Keep the IDs `#home-words-nums`, `#home-grammar-nums`, `#home-book-nums`, `#home-practice-nums` (write main box + secondary line into them), the buttons, `setButton` logic, `aria-describedby` links and the subgrid alignment: the two cards in a row stay the same height with their buttons aligned, on phone and desktop.
- Accessibility: the main box and the secondary line must read naturally, e.g. `128 từ cần ôn`, `20 cần học, 148 đã học`.
- Remove CSS that only existed for the multi-box layout (e.g. the phone rule with `overflow-wrap:anywhere`).

## Done when
- `node --check views/home/home.js` passes.
- At 320/360/375px and 1280px: no horizontal scroll, digits never wrap with values like 0, 128, 1250, 99999, card pairs aligned.
- Write `docs/briefs/ui-11-home-hero-number.result.md` (Vietnamese, short): what changed, what Claude should check.
