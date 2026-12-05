# Brief UI-8: one shared "Tiến độ theo cấp" panel on Tổng quan

You are working in `D:\Code\EasyHanyu`, a git repo on branch `main`. **Do not commit**; Claude reviews and commits.
- Plain HTML/CSS/ES modules, no build step, no runtime packages. All UI text is Vietnamese.
- Read `docs/design-system.md` first (view ownership, token rules, `:where(#v-home)` scoping).
- **Only edit files in `views/home/`.** Do not touch `css/*.css`, `index.html`, `sw.js`, `js/cache.js`, shared `js/*.js` or another view; Claude bumps the cache. No raw colours. Another task is editing the header in `index.html`/`css/` at the same time: do not touch them.

## The user's complaint
On Tổng quan, both the Từ vựng and Ngữ pháp cards have their own "Tiến độ theo cấp" drawer:
- The labels don't match: "Tiến độ theo cấp" vs "Tiến độ theo cấp (HSK 3.0)". (The reason: vocabulary uses the HSK 2.0 list, 6 levels, `cfg.program === 'hsk2'`; grammar uses HSK 3.0 levels 1–4.)
- On phones the cards sit side by side (2×2 grid, brief UI-4). Opening the drawer in one card stretches the sibling card, which shows an empty area.
The user wants **one separate "Tiến độ theo cấp" section**; opening it shows both vocabulary and grammar progress.

## Current code
- `views/home/home.html`: `#home-words` has `<details class="drawer">` with `#lvbars` (rendered by `views/learn/learn.js` `renderStats()`, do not change that file) and a legend; `#home-grammar` has a drawer with `#home-grammar-progress` (rendered by `views/home/home.js`) and a "Xem danh sách điểm ngữ pháp" button (`data-go="grammar"`).
- `views/home/home.css`: cards use `grid-template-rows: subgrid` with 5 tracks on desktop (header, nums, hint, actions, drawer) and 4/3 tracks on phones; see the `@media(max-width:600px)` block at the end.

## What to build
- Remove both drawers from the cards. The cards keep header, number boxes, hint and actions; adjust the subgrid track counts on desktop and phone so the rows stay aligned with no empty track.
- Add one full-width `<details class="drawer">` section (inside a `.card home-card home-wide`, or styled consistently with the other cards) placed **after the four cards and before the 30-day activity card**. Summary: "Tiến độ theo cấp".
- Inside, two groups with clear headings that explain the different standards:
  - "Từ vựng · HSK 2.0 (6 cấp)": `#lvbars` + the existing legend (Đã vững / Đang học).
  - "Ngữ pháp · HSK 3.0 (cấp 1–4)": `#home-grammar-progress` + the "Xem danh sách điểm ngữ pháp" button.
  - Desktop: the two groups side by side (two columns); phone (≤600px): stacked.
  - Keep the ids `#lvbars` and `#home-grammar-progress` exactly (other modules write into them).
- Phone: the `.lv` rows fit the full card width now, so use a normal one-line row (label · track · count) if it fits at 360px; otherwise keep the restacked layout.
- Keep every other id, `data-go`, class that `home.js` reads or writes, and all behaviour.

## Check before finishing
- No horizontal scroll at 360px and 375px; at 1280px the cards still line up as before.
- Opening the progress section does not change the height of any card above it.
- `node --check` on any JS you touched.
- Write `docs/briefs/ui-8-home-progress.result.md`: what you changed, what you could not do, what Claude should check in a browser.
