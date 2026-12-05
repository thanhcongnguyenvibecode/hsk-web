# Brief UI-5: Học từ — grade buttons right under the answer

You are working in `D:\Code\EasyHanyu`, a git repo on branch `main`. **Do not commit**; Claude reviews and commits.
- Plain HTML/CSS/ES modules, no build step, no runtime packages. All UI text is Vietnamese.
- Read `docs/design-system.md` first (view ownership, token rules, `:where(#v-learn)` scoping).
- **Only edit files in `views/learn/`.** Do not touch `css/*.css`, `index.html`, `sw.js`, `js/cache.js`, shared `js/*.js` or another view; Claude bumps the cache. No raw colours.

## The user's complaint
In Học từ, after "Lật thẻ" the answer appears with pinyin, Hán Việt, meaning, a Nghe button, a Hanzii link and then the example sentences (`#learn-examples`, filled by `showExamples`). The grade buttons (Chưa biết / Hơi nhớ / Nhớ / Biết rõ, or Quên / Khó / Nhớ / Dễ) come **after** the examples, so on a phone the user must scroll down every time. For words they know well that is wasted effort; for words they don't know, they are happy to scroll down to study the examples.

## Current code
`views/learn/learn.js`:
- `answer(x)` builds `.learn-answer` (pinyin, Hán Việt, meaning, Nghe, Hanzii link, `#learn-examples`).
- `render()`, mode `see`: after flipping, `answer(x)` then `.grade` buttons.
- Modes `write`, `listen`, `mean`: after answering, `verdict() + answer(x) + afterBtns()` (the "Tiếp" button), so "Tiếp" also sits below the examples.

## What to build
- Put the action row **directly under the meaning and the Nghe button, before the Hanzii link and the examples**, in every mode:
  - `see`: the `.grade` row (and its `.kbd` hint).
  - `write` / `listen` / `mean`: the `afterBtns()` row ("Tiếp", plus "Tôi gõ nhầm, tính là đúng" when present).
- The examples and Hanzii link follow below, under a small heading such as "Câu ví dụ", so a user who wants to study can scroll down to them.
- On a phone (375×812) after flipping a card with 1–4 Hanzi, the grade buttons must be visible without scrolling (the floating bottom tab bar covers about the last 90px of the viewport; buttons must sit above it). If big Hanzi grids push them below, reduce vertical spacing on phones (≤600px) in `learn.css` rather than shrinking the Hanzi below readable size. Do not auto-scroll the page.
- The `.grade` buttons have 4 columns on desktop and 2×2 on phones (shared rule). Keep that.
- Keep all keyboard shortcuts (Space/Enter flip, 1–4 grade, E / Shift+E examples, Enter next, R replay), focus behaviour, autoplay, `data-*` attributes and SRS logic unchanged.

## Check before finishing
- `node --check views/learn/learn.js`.
- No horizontal scroll at 360px.
- Write `docs/briefs/ui-5-learn-grade-first.result.md`: what you changed, what you could not do, what Claude should check in a browser.
