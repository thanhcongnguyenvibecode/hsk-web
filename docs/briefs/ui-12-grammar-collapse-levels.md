# Brief UI-12: Ngữ pháp — collapse the levels you are not studying

Repo: Easy Hanyu, static PWA, no build step, at `D:\Claude Workspace\hsk-web`. Read `CLAUDE.md` and `docs/design-system.md` first.
**Only edit `views/grammar/grammar.js` and `views/grammar/grammar.css`.** Do not touch `css/*.css`, `index.html`, `sw.js`, `js/cache.js`, shared `js/*.js` or another view. No raw colours: tokens only. Do not commit, do not bump `CACHE_NAME`. Only code; Claude reviews in the browser.

## The problem
The grammar list (`renderList()` → `#grammar-rows`) shows every point of HSK 1–4 (276 points) expanded, grouped by level (`<section class="grammar-group"><h2>HSK n</h2>…`) and category (`<h3>`). A learner at HSK 1 must scroll past everything; it looks long and discouraging.

## What to build
- Render each level group as `<details class="grammar-group">` with a `<summary>`:
  - left: `HSK n` (same visual weight as the old `h2`; keep a heading inside the summary, e.g. `<h2>` in the summary, for screen readers);
  - right: progress `x / y đã học` where learned = `grammarState(id) !== 'new'`, plus a small chevron that rotates when open. Optionally a thin progress bar using existing tokens (`--line`, `--red`/`--jade`).
  - `min-height: 44px`, whole summary clickable, visible focus (`--focus`).
- **Which level is open by default:** the *current level* = the first level (in index order) that still has a point with state `new`; if none, the last level. Only the current level is open; earlier (finished) and later levels are collapsed. When the learner finishes HSK 1, HSK 1 collapses and HSK 2 opens automatically on the next render.
- **Search or level filter active** (`#grammar-query` non-empty or `#grammar-level` set): every matching group is open, as today.
- **Remember the user's own toggles** for the page session (a module-level `Map<level, boolean>` updated on the `toggle` event of each `<details>`), so `refreshGrammar()` after "Học điểm này" / returning from a detail does not close a level the user opened, or reopen one they closed. Defaults apply only to levels the user has not toggled.
- Keep everything else: row markup (`row()`), category `<h3>`, IDs, `data-id`/`data-level`, the detail prev/next order built from `rows.querySelectorAll('.grammar-row[data-id]')` (rows inside closed `<details>` stay in the DOM, so this still works — keep it so), counts, review button, keyboard handling.
- When opening a point from a level and coming back to the list, that level must still be open and the focus must return to the row as today (`closePanel(focusId)`). If `focusId`'s level is closed, open it first.
- CSS scoped with `:where(#v-grammar)`; hide the default marker (`summary::-webkit-details-marker`, `list-style:none`); respect `prefers-reduced-motion` for the chevron transition.

## Done when
- `node --check views/grammar/grammar.js` passes.
- Default view: only the current level open; search for a term → all matching levels open; clear search → back to defaults/user toggles.
- Write `docs/briefs/ui-12-grammar-collapse-levels.result.md` (Vietnamese, short): what changed, what Claude should check.
