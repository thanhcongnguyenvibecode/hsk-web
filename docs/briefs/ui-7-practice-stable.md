# Brief UI-7: Luyện câu — the Kiểm tra / Tiếp button must not jump

You are working in `D:\Code\EasyHanyu`, a git repo on branch `main`. **Do not commit**; Claude reviews and commits.
- Plain HTML/CSS/ES modules, no build step, no runtime packages. All UI text is Vietnamese.
- Read `docs/design-system.md` first (view ownership, token rules, `:where(#v-practice)` scoping).
- **Only edit files in `views/practice/`.** Do not touch `css/*.css`, `index.html`, `sw.js`, `js/cache.js`, shared `js/*.js` or another view; Claude bumps the cache. No raw colours.

## The user's complaint
In Luyện câu, after choosing an answer and pressing "Kiểm tra", the card expands with the verdict, the full sentence, pinyin, meaning and audio buttons. This pushes the button (now "Tiếp") further down, the screen feels like it jerks, and the user cannot tap "Tiếp" straight away without looking for it.

## Current code (`views/practice/practice.js`, `render()`)
Order in `#practice-card`: meta, h2, (listen audio), prompt (fill sentence / meaning / order chips — **removed once answered**), `.opts` options, then when answered `.verdict` + `.sentence-example` details, then the `.actions` row with the single `data-action="check"`/`"next"` button, then `.kbd`.

## What to build
- The primary button ("Kiểm tra" → "Tiếp") must stay **at the same position on screen** when the user presses Kiểm tra (allowed drift: a few px). Answer feedback appears **below** the button.
  - Suggested order: exercise (prompt + options/chips) → `.actions` button → verdict → sentence details → `.kbd`.
  - Content above the button must not change height when answered: keep the prompt and the order chips (now disabled, showing the user's placed order; mark right/wrong with existing tokens if useful) instead of removing them, and keep the options with their right/wrong states as now.
- The verdict should still be noticed: place it right under the button (or inside the button row) so the user sees "Chính xác"/"Chưa đúng" without scrolling.
- Avoid a visible jerk: no layout jump above the button; new content below may simply appear (no animation needed; if you add one it must respect `prefers-reduced-motion`).
- Phone (375×812): the button must stay above the floating bottom tab bar (about the last 90px of the viewport).
- Keep keyboard shortcuts (1–4, Space, Enter), focus behaviour (`check()` focuses "Tiếp"), audio autoplay, the word-tap hint, results screen and the `meta.days[...].p` counter unchanged.

## Check before finishing
- `node --check views/practice/practice.js`.
- For each exercise type (listen, fill, order), the button's `getBoundingClientRect().top` before and after Kiểm tra differs by at most a few px.
- No horizontal scroll at 360px.
- Write `docs/briefs/ui-7-practice-stable.result.md`: what you changed, what you could not do, what Claude should check in a browser.
