# UI-1 result: home card alignment

Implemented without committing or adding runtime dependencies.

## Changes

- Desktop cards span five shared parent row tracks using CSS subgrid: header, numbers, hint, actions, progress. Missing sections leave their tracks empty. The activity card remains full width in its own row.
- Moved each explanatory hint above a stacked primary/secondary button group. All existing IDs, `data-go` values, button handlers, suggestion styling and Vietnamese copy are preserved.
- Number strips use three equal columns in every card, so grammar's two boxes occupy only two columns. Added one practice box: “câu đã luyện hôm nay”.
- Drawer expansion increases the shared final track; headers, numbers, hints and buttons keep their positions. The sibling's extra space stays below its actions.
- Added the requested flex-column fallback under `@supports not (grid-template-rows:subgrid)`, with `margin-top:auto` on actions. At the existing <=600px breakpoint, cards use natural flex flow, with no reserved empty section tracks; drawers and actions span the card width.
- Practice checks increment `meta.days[day].p` once per answered question, including wrong answers. Blank submissions and repeated checks do not increment it. It uses existing local persistence, backup, account and sync paths. Daily practice totals merge independently by maximum, preserving the existing vocabulary merge policy and older backups without `p`.
- Adjusted vocabulary streak calculation so a practice-only day does not hide a streak ending yesterday. Practice does not consume vocabulary quota or add vocabulary heatmap activity.
- Added `tools/check-practice-meta.mjs`, runnable with `node tools/check-practice-meta.mjs`, for persistence, legacy/independent merges, account switching, streak and vocabulary grading regression checks.

## Verification

- `node --check` passed for every touched JS/MJS file: `js/store.js`, `js/srs.js`, `js/views/home.js`, `js/views/practice.js`, and the regression script.
- The metadata regression script passed; `git diff --check` passed. Compared HTML against HEAD: every existing ID and `data-go` value remains, with no duplicate IDs.
- Headless Chrome/Playwright checked 1280, 900, 768, 640, 601, 600, 390 and 320px widths. Desktop paired cards have equal heights; section tops, button tops and number-box widths match. Each drawer separately and both together leave the sections above them stationary.
- At 390px (also 320px), document/body widths match the viewport and no home descendant protrudes horizontally. Mobile section gaps remain 12px.
- Exercised the actual fallback declarations by enabling their support condition in Chrome: equal card heights and no overflow at desktop/mobile widths.
- Exercised a real practice question: blank/duplicate guards, one increment, persisted value, sync dirty flag, refreshed home count and reload persistence passed. No uncaught page errors. Firebase was disabled only in the isolated test browser.
- Visually inspected desktop/open-drawer and 390px screenshots. Local screenshots and the temporary browser check are under ignored `tools/.cache/ui-1/`.

## Limits and browser handoff

- Omitted the optional “lượt luyện 7 ngày qua” statistic. Completed sessions were not previously recorded. The remaining number columns are unused; historical practice answers cannot be reconstructed, so the daily counter starts when this change is used.
- Live Firebase and simultaneous multi-device sessions were not tested. As with the existing day counters, the merge uses the greater daily count rather than adding concurrent device activity.
- Claude should spot-check Safari/Firefox and a browser that actually lacks subgrid support, keyboard navigation through both action groups/drawers, and a signed-in sync round trip. The fallback was simulated in Chrome rather than tested in an older engine.
