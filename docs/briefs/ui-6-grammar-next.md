# Brief UI-6: Ngữ pháp — move to the next point or practise without going back

You are working in `D:\Code\EasyHanyu`, a git repo on branch `main`. **Do not commit**; Claude reviews and commits.
- Plain HTML/CSS/ES modules, no build step, no runtime packages. All UI text is Vietnamese.
- Read `docs/design-system.md` first (view ownership, token rules, `:where(#v-grammar)` scoping).
- **Only edit files in `views/grammar/`.** Do not touch `css/*.css`, `index.html`, `sw.js`, `js/cache.js`, shared `js/*.js` or another view; Claude bumps the cache. No raw colours. Use shared components (`.btn`, `.pri`, `.actions`).

## The user's complaint
In Ngữ pháp, after reading a grammar point the user must press "Quay lại danh sách" at the top, find the next point in the list and open it. They want, **at the end of the point**, a way to go to the next point, or to practise straight away.

## Current code (`views/grammar/grammar.js`)
- The list (`renderList`, `row`) shows points grouped by level; filtered by `#grammar-level` and `#grammar-query`; quick-mark mode (`quick`) changes what a row click does.
- `openDetail(id, level)` → `renderDetail()` fills `#grammar-panel`: "Quay lại danh sách" button, meta, explanation, examples, then either "Lần ôn tới: …" (point already in SRS, `G[id]` exists) or "Học điểm này" / "Đã biết" (`data-action="learn"/"known"` → `markGrammar` then `refreshGrammar()`, which returns to the list).
- Review: `startReview()` builds `session` from `grammarQueue(...)`, `advance()` / `renderReview()` show exercises; the end screen shows "Xong lượt ôn" and "Quay lại danh sách".

## What to build
1. **Bottom navigation in the detail view.** After the examples and the learn/known (or "Lần ôn tới") block, add a row:
   - "← Điểm trước" and "Điểm tiếp →" following the order of the list the user opened it from (same level filter and search query; ordered as the rows are shown). Hide or disable at the ends. Show the next point's title on the button or as a small line under it so the user knows where they're going.
   - Navigating re-renders the detail panel for that point, scrolls the panel top into view and focuses its first heading.
2. **"Học điểm này" / "Đã biết" no longer kick the user back to the list.** After marking, stay on the point and update the block (show the "Lần ôn tới" line for learn; a short status for known), with the bottom navigation still there. The list counts must still update (`renderCounts`).
3. **"Luyện điểm này".** In the detail view, for a point that is in SRS (after "Học điểm này" or already learned), offer a button that starts a review exercise for this point right away (reuse the existing review flow: `session` with a one-point queue, the same exercise types as `advance()` picks). When that mini session ends, offer "Điểm tiếp →" (the next point in the list) and "Quay lại danh sách".
4. **End of a normal review session** ("Xong lượt ôn"): keep "Quay lại danh sách" and add "Ôn tiếp" if more points are due.
- Keep the top "Quay lại danh sách" button, all keyboard shortcuts, `data-*` attributes and the quick-mark mode unchanged. Grading must use the existing `gradeGrammar` / `markGrammar` exactly as now (a practice from the detail view grades the point like a normal review).
- Phone (≤600px): the new buttons fit in one or two rows, min-height 44px, no horizontal scroll.

## Check before finishing
- `node --check views/grammar/grammar.js`.
- Write `docs/briefs/ui-6-grammar-next.result.md`: what you changed, what you could not do, what Claude should check in a browser.
