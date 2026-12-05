# Brief R3: switchable themes, in the style of the user's "mytask" app

You are working in `D:\Claude Workspace\hsk-web`, a git repo on branch `main`. Do not commit.
- R1 split the code into `css/tokens.css`, `base.css`, `components.css` and `views/<tab>/`.
- R2 then restyled it as liquid glass.
- Read `docs/design-system.md` and both result files in `docs/briefs/` first. Build on the current files.
- Plain CSS and JS, no dependencies. All UI text is Vietnamese.

## What the user wants
Liquid glass, plus a theme picker like the one in another app they use, "mytask".

## The reference: what mytask looks like
mytask is a Flutter app; Claude looked at its screenshots. Its settings have a "Giao diện" page listing 4 themes. Each theme is a row:
- a translucent rounded card;
- a coloured dot on the left and the name;
- the selected row shows a check mark in a circle on the right and a 1px outline in the accent colour.

The switch is instant. The 4 themes:

| Theme | Page background | Cards | Accent (buttons, selected tab, links) |
|---|---|---|---|
| Mặc định | very light cool grey-lavender (≈ `#f0f0f6`) | white, translucent | blue (≈ `#3366d6`) |
| Dark Mode | pure black | very dark grey translucent (≈ `#16161a`) with a faint light rim | bright blue (≈ `#3b82f6`) |
| Pink Mode | pale pink (≈ `#f9e1e8`) | pink-white translucent | raspberry (≈ `#c8346a`); headings take a deep wine tint |
| Mint Mode | pale mint (≈ `#dff4f1`) | mint-white translucent | teal (≈ `#4fd1c5`) |

Other traits worth copying:
- **Calm surfaces:** soft, low-contrast panels with large radii (≈ 18–22px), very soft shadows and thin light borders. Text is dark on light themes and off-white on dark.
- **Stat tiles:** small tiles with colourful gradients (red→coral, orange→amber) and white numbers. These stay the same in every theme.
- **Bottom tab bar on phone:** a floating glass pill detached from the screen edges, about 12px margin, fully rounded. The selected tab has a soft accent-tinted pill behind its icon and label, and the labels are small.

## What to build
1. **Theme tokens.** Each theme is a set of token overrides on `:root[data-theme="…"]`: background, background colour fields, glass tints and rims, text, muted text, line, accent, accent-soft, the accent glass for `.btn.pri`, and focus ring. Themes:
   - **`son` "Đỏ son":** our current brand look (red accent, warm). This is the default.
   - **`toi` "Tối":** dark, keeping our red accent, or blue if red fails contrast. The dark tones follow mytask's Dark Mode.
   - **`hong` "Hồng":** follows Pink Mode.
   - **`bac-ha` "Bạc hà":** follows Mint Mode.
   - **`tu-dong` "Theo máy":** follows `prefers-color-scheme`, choosing `son` or `toi`.

   Keep these fixed in every theme:
   - the semantic colours: đúng = jade, sai = red, cần ôn = amber;
   - the stat-tile gradients;
   - the red seal 学 brand mark.

   Every theme must meet WCAG AA for body text and for the accent on its button.
2. **Picker.** In Cài đặt, add a "Giao diện" section near the top: one row per theme, styled like mytask's (dot, name, check, accent outline when selected). Use a real radio group (`role="radiogroup"` or inputs), keyboard operable.
3. **Persistence.**
   - **Apply before first paint:** a tiny inline script in `<head>` of `index.html` reads `localStorage['hsk-theme']`, wrapped in try/catch, and sets `data-theme`. Default `son`.
   - **Sync:** also store the theme in the synced settings (the existing cfg object in `store.js` that already syncs via `sync.js`), so it follows the user across devices. Local is the fast path; synced cfg wins when it arrives.
   - **`<meta name="theme-color">`:** update it per theme so the mobile browser bar matches.
4. **Bottom bar.** On mobile, make the bottom tab bar the floating glass pill described above, if R2 did not already. Keep safe-area insets and do not cover content: adjust `main`'s padding-bottom.
5. **Theme changes.** Switching must be instant, with no reload. Animate only colour and background via a short transition on the main surfaces; nothing under `prefers-reduced-motion`.
6. **Docs.** Update `docs/design-system.md`:
   - how themes work;
   - the token list per theme;
   - how to add a theme;
   - the rule that views never hard-code colours.

## Check before finishing
- `node --check` passes on touched JS.
- Reason through each theme at 390px and 1280px:
  - home;
  - learn card: front, back, write mode;
  - grammar;
  - practice with right and wrong feedback;
  - dictionary;
  - settings with the picker;
  - account menu;
  - word popover.
- Write `docs/briefs/r3-themes.result.md` covering:
  - each theme's main token values and contrast ratios;
  - what Claude must check in a browser.
