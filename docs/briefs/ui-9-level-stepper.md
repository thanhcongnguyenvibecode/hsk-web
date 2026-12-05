# Brief UI-9: level progress as a milestone track with a position pointer

You are working in `D:\Code\EasyHanyu`, a git repo on branch `main`. **Do not commit, do not bump `CACHE_NAME`; only code.** Claude reviews and tests.
- Plain HTML/CSS/ES modules, no build step, no runtime packages. All UI text is Vietnamese.
- Read `docs/design-system.md` (view ownership, tokens, `:where(#v-home)` scoping).
- **Only edit `views/home/home.js` and `views/home/home.css`.** No raw colours: use tokens from `css/tokens.css` (`--red`, `--jade`, `--line`, `--mut`, `--ink`, `--paper`, `--on-accent`, `--grid`, …).

## Current state
`views/home/home.js` → `levelBar(title, note, segments)` renders, inside `#home-progress-summary`, one bar per program: a row of equal segments (`.home-seg`), each filled by that level's progress, with the level number below. Callers:
- `levelBar('Từ vựng · HSK 2.0', 'cấp tắt hiện mờ', wordLevels())` — 6 levels; `off: true` for levels the user disabled.
- `levelBar('Ngữ pháp · HSK 3.0', 'dữ liệu hiện có cấp 1–4', grammar.levels)` — 4 levels, no `off`.
Each segment object: `{ level, learned, mature, size, off? }`. `current` = first non-off level with `learned < size` (else the last non-off level).

## What the user wants
A **stepper-style track** like a checkout progress bar: one continuous line with **milestone dots for HSK 1, 2, 3 … on the line**, the part already covered filled in, and a **small pointer (a downward triangle/caret) above the line** showing exactly where the learner is in the whole program.

## Design to implement (replace the segment row; keep the header line `title · learned / total` and the note line)
- **Geometry:** the line runs from 0 % to 100 % of the width. There are `n` equal stretches, one per level; the **milestone dot for level k sits at the end of stretch k**, at `k / n` of the width (so HSK 6 is at the right end). Put a small start cap at 0 %.
- **Position:** `pos = (index of current level + current.learned / current.size) / n`, clamped to [0, 1]. If every level is complete, `pos = 1`.
- **Fill:** the line is `--line`; from 0 to `pos` it is filled with `--red` (or `--jade` for stretches whose level is complete — your choice, keep it calm and readable).
- **Dots (~22px, number inside, label "HSK k" under the dot, centred on it):**
  - level complete (`learned >= size`): filled `--jade` with a ✓ (or the number) in `--on-accent`;
  - current level: ring in `--red`, number in `--red`, label bold `--red`;
  - future level: ring `--line`, number `--mut`;
  - `off` level: same as future but faded (opacity ~.45).
- **Pointer:** a small caret/triangle (CSS border triangle or an inline SVG using `currentColor`) in `--red`, positioned above the line at `pos` (`left: calc(pos * 100%)`, translateX(-50%)). It must stay inside the card at 0 % and 100 % (clamp or shift it so it is never cut off).
- **Accessibility:** the track is `role="img"` with an `aria-label` like `Từ vựng: 7 trên 4991 từ, đang ở HSK 1 (3/150)`; dots/labels can be `aria-hidden`. Each dot keeps a `title="HSK k: learned / size"`.
- **Responsive:** must fit at 360 px viewport width (card inner width ≈ 300 px with 6 dots) without overlap of labels; no horizontal scroll. Desktop (≥601 px) uses the same component, it may be a bit larger.
- Remove CSS for the old `.home-seg*` / `.home-levelbar` segment row that is no longer used; keep `.home-levelbar-group`, `.home-levelbar-head`, `.home-levelbar-note` (or rename consistently).
- Do not change anything else (cards, `#lvbars`, `#home-grammar-progress`, the "Xem chi tiết từng cấp" drawer, ids, `data-go`).

## Report
Run `node --check views/home/home.js`. Write `docs/briefs/ui-9-level-stepper.result.md` (what changed, anything Claude should check). No browser testing needed; Claude tests.
