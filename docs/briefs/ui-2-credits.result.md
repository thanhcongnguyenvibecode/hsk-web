# UI-2 result: data credits in Cài đặt

Implemented without committing or adding runtime dependencies. Existing UI-1 changes and unrelated working-tree edits are preserved.

## Changes

- Removed the global `<footer class="note">` from `index.html`.
- Moved all four attribution paragraphs into the final `.set > div` inside `#v-set`, headed “Nguồn dữ liệu và giấy phép”. This uses the existing settings spacing, heading and paragraph styles.
- Preserved every attribution sentence, link label and URL, including MIT and CC BY-SA 4.0 notices.
- Removed `footer a{color:inherit}` and added `.set a{color:var(--red)}`. Links retain their native underline and the existing keyboard focus outline.
- Moved the base `main` rule before the mobile navigation media query. Its padding shorthand previously overrode the mobile bottom padding. Phones now receive `calc(96px + env(safe-area-inset-bottom))`; desktop keeps 48px.

## Verification

- Headless Chrome/Playwright passed at 1280, 601, 600, 390 and 320px widths in both light and dark modes, with no horizontal overflow.
- Compared the moved paragraphs' complete HTML against the original footer in HEAD: all four paragraphs and six links match exactly.
- Verified credits are hidden on Tổng quan, Học từ, Ngữ pháp, Luyện câu, Từ điển and the known-word marking screen; visible through the settings button and direct `#cai-dat` navigation.
- On mobile, scrolled to the bottom and verified the full credits block ends above the fixed tab bar and the final link can receive pointer input. Computed bottom padding is at least 96px; desktop remains 48px.
- Verified links are underlined and have a distinct theme-aware color in both themes. No uncaught page errors.
- Visually inspected desktop and mobile screenshots. The temporary check and screenshots are in ignored `tools/.cache/ui-2/`.
- `git diff --check` passed.

## Limits

- Browser checks used Chrome with Firebase disabled in the isolated test context. Safari/Firefox and a physical device with a nonzero safe-area inset were not tested.
- External attribution destinations were preserved and checked for reachability within the page; their remote availability was not tested.
