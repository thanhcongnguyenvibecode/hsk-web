# Brief UI-1: align the cards on the Tổng quan tab

You are working in `D:\Claude Workspace\hsk-web`, a git repo on branch `main`. Do not commit; Claude reviews and commits.
- Plain ES modules, no build step, no npm runtime dependencies. All UI text is Vietnamese.
- The relevant files are `index.html` (the `#v-home` section), `css/app.css` (the `.home-*` rules, about lines 40–90) and `js/views/home.js`.

## The user's complaint
The cards on the Tổng quan tab look clear, but:
- cards in the same row have different heights, one long and one short;
- the buttons are not lined up with each other.

## Current layout
`.home-grid` has 2 columns with `align-items:start`, and each card is a flex column. The cards in each row are:
- **Row 1, Từ vựng and Ngữ pháp:**
  - header and number boxes;
  - a primary button;
  - a secondary button followed by a hint line;
  - a `<details>` progress drawer.

  The number boxes differ: Từ vựng has 3, Ngữ pháp has 2.
- **Row 2, Sổ từ and Luyện câu:**
  - Sổ từ has number boxes, a hint and a button.
  - Luyện câu has only a hint and a button, with no number boxes.
- **Row 3:** the wide 30-day activity card.

`align-items:start` was added on purpose. Without it, opening one card's "Tiến độ theo cấp" drawer stretched its sibling and left a big empty area. Do not bring that bug back.

## What to build
On desktop, cards in the same row must have equal height. Each part must line up across the two cards: header, number boxes, hint text, and button group.
- **Use CSS subgrid.** Make each card span the same number of row tracks of the parent grid (`grid-template-rows: subgrid`), with one track per section. Missing sections become empty tracks. Add a flex-column fallback inside `@supports not (grid-template-rows: subgrid)`, with the button group pushed to the bottom using `margin-top:auto`.
- **Section order in every card:**
  1. header
  2. number boxes
  3. one hint line
  4. button group
  5. progress drawer (Từ vựng and Ngữ pháp only)

  In Từ vựng and Ngữ pháp:
  - the primary and secondary buttons stack together in the button group;
  - the explanatory hint moves above the button group, so the two buttons sit next to each other.
- **Number boxes:** use the same box width in both cards of a row, so Ngữ pháp's 2 boxes take the width of 2 of Từ vựng's 3 columns and do not stretch wider. Give Luyện câu number boxes too, so row 2 matches:
  - "câu đã luyện hôm nay";
  - "lượt luyện 7 ngày qua" (optional).

  Read `js/views/practice.js` and `js/store.js` to see what is already recorded. Only add a count if the data already exists or costs one small counter in `meta.days`. Otherwise leave the slot empty and say so in your result.
- **Opening a progress drawer:** that card may grow, and the sibling may grow to match, since the row is equal height. Everything above the drawer must stay aligned. The extra space must not appear between the number boxes and the buttons.
- **Mobile (<600px):** one column as now, with no empty gaps inside cards.
- Keep every existing id, `data-go` value and behaviour. `home.js` writes into `#home-words-nums`, `#home-grammar-nums`, `#home-book-nums`, `#home-book-hint` and `#home-practice`, and toggles `.home-suggest` and `.pri`.

## Check before finishing
- No horizontal scroll at 390px width.
- `node --check` passes on every JS file you touched.
- Write `docs/briefs/ui-1-home-align.result.md` covering:
  - what you changed;
  - what you could not do;
  - anything Claude should check in a browser.
