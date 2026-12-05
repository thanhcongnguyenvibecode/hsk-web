# R3 result: switchable themes

R2 was incomplete after the duplicate runs: its result file and most shared glass styles/tokens were missing. Reconciled and verified R2 first; see [R2 result](r2-liquid-glass.result.md). R3 builds on that state. No commit, build step or runtime dependency was added.

## Delivered

- Cài đặt → Giao diện has five native radio rows: Đỏ son, Tối, Hồng, Bạc hà, Theo máy. Each has a fixed swatch and selected accent outline/check circle. Tab/arrow/Space navigation and visible keyboard focus are supported.
- Đỏ son is the default even on a dark OS. The guarded inline head script reads hsk-theme before app CSS/first paint. js/theme.js applies the resolved palette and browser theme-color instantly, without reload. Theo máy persists its own ID and follows live OS changes between son/toi.
- cfg.theme participates in the existing timestamp-based synced metadata, account storage and backups. Valid saved/synced cfg replaces the fast preference; old/invalid theme fields preserve a valid current choice. Local picker changes mark meta dirty without restarting study sessions. Incoming cfg retains the existing app refresh behavior.
- Floating mobile glass navigation uses 12px margins plus safe areas; main and toast spacing keep the last content/action reachable. Learning and grammar exercise surfaces remain calm. Wrong/correct/review colours, stat gradients and the 学 seal stay fixed across themes.
- Shared surfaces transition background colour/text for 160ms. Reduced motion disables transitions and press scaling. Reduced transparency/no-backdrop support uses solid fills; forced colours supplies system-colour borders. Mobile and accessibility modes skip refraction.
- v10 precaches js/theme.js; DATA_VERSION remains 4. Design-system documentation now records palette tokens, ownership, adding themes, glass behavior and the rule against hard-coded view colours.

## Main palette values and AA contrast

Ratios below use sRGB relative luminance. The repeatable checker covers all 0/max combinations of background colour fields, solid fills, nested glass/sheen, accent-soft backgrounds and arbitrary black/white content underneath floating chrome/popovers. Floating chrome frost was raised to .94 for scrolling-content contrast. These are conservative lower bounds for the authored surfaces, without relying on SVG refraction.

| Theme | Background / paper | Ink / muted | Accent / button fill | Body / muted / heading | Accent / white button label |
| --- | --- | --- | --- | --- | --- |
| son | #f8f5ef / #fffcf8 | #211b18 / #62564e | #b52b1b / #ae2516 | 12.81 / 5.34 / 12.81 | 4.76 / 6.83 |
| toi | #000000 / #16161a | #f5f2f6 / #b7b4bf | #ff9d8c / #9d291d | 12.97 / 7.06 / 12.97 | 7.17 / 7.59 |
| hong | #f9e1e8 / #fff7fa | #351e2a / #72515c | #a52556 / #a52556 | 10.94 / 4.92 / 8.19 | 5.00 / 7.00 |
| bac-ha | #dff4f1 / #f5fffc | #163832 / #46615c | #12695f / #12695f | 9.98 / 5.26 / 7.87 | 5.07 / 6.54 |
| tu-dong | resolves to son/toi | inherits resolved palette | inherits resolved palette | same as son/toi | same as son/toi |

All ratios are :1 and exceed 4.5:1. Mint retains the bright #4fd1c5 picker dot; its text/button accent is darker for AA. Dark keeps a bright red accent with a darker red primary fill and white text. Pink headings use #681d3d; mint headings use #164a40. The full token table (fields, tint, rims, line, grid and shadows) is in [design-system.md](../design-system.md).

Fixed feedback pairs: jade #11795a on #e1f3ec = 4.67:1; wrong red #b52b1b on #fbe6e2 = 5.27:1; review amber #925000 on #fff0d5 = 5.54:1. Stat gradients use white text with worst endpoints 5.19:1 (red/coral) and 4.81:1 (orange/amber). The unchanged red 学 seal has 5.34:1 white-text contrast. Feedback uses opaque paired backgrounds in dark mode so semantic values stay fixed and readable.

## Verification

- All 37 application/tool JS and MJS files pass node --check; git diff --check passes.
- tools/check-theme-store.mjs passes fast-path migration, saved cfg precedence, valid/invalid/legacy remote settings, stale timestamps, account migration/restoration, before-paint execution and blocked storage.
- tools/check-theme-contrast.mjs passes every palette, semantic pair, gradient endpoint and seal against AA.
- tools/check-themes.mjs passes all 8 combinations of 390px/1280px × son/toi/hong/bac-ha, with 14 screenshots per combination (112 states): home, account menu, learning front/back/write/write feedback, word popover, grammar list/review, practice right/wrong, dictionary, settings picker and restore. No horizontal overflow or page errors; home subgrid alignment and cheap list-row fills remain intact.
- Native radio keyboard changes persist through reload. Live OS changes update Theo máy and theme-color without changing its saved choice/timestamp; explicit palettes ignore OS changes. Local theme edits preserve an already-flipped learning card. Newer merged cfg updates the palette, radio and fast preference.
- Blocked-storage browser controls remain usable. Fresh v10 service-worker precache includes theme.js, and all 7 page hashes reload offline with the selected palette.
- Reduced motion removes refraction and active press scaling; reduced transparency gives solid surfaces; forced colours gives real borders. Mobile pill margins/main padding and account-menu stacking pass geometry/hit-testing checks.
- Existing tools/check-account-menu.mjs passes guest/auth/avatar/sync/keyboard/navigation/mobile/dark/Firebase-off checks with mocks. Its launcher now supports CHROME_PATH and the installed system Chrome path. tools/check-practice-meta.mjs passes unchanged behavior checks.
- Inspected phone dark home, pink picker, desktop mint home and dark wrong-answer screenshots. Artifacts/logs are under ignored tools/.cache/r3-themes/; final.log ends with EXIT 0. Automated runs use system fonts/Firebase mocks or disabled Firebase. R1 pixel-parity checks intentionally do not apply to this redesign.

Repeatable checks (Playwright is installed tooling only):

~~~powershell
node tools/check-theme-store.mjs
node tools/check-theme-contrast.mjs
node tools/check-practice-meta.mjs
node tools/check-themes.mjs "D:/Codex Workspace/tools/playwright-cli/node_modules/@playwright/cli/node_modules/playwright/index.mjs"
node tools/check-account-menu.mjs "D:/Codex Workspace/tools/playwright-cli/node_modules/@playwright/cli/node_modules/playwright/index.mjs"
~~~

## What Claude must check in a browser

1. Physical iPhone/Safari and Android: scroll long lists, change every theme, open the word sheet/account menu and use writing mode with the keyboard. Check safe-area insets, smooth scrolling, floating navigation and that the final action can scroll above it. Safari must retain readable frost without Chromium refraction.
2. Chromium desktop: inspect subtle edge optics on header/tabs/first two home cards, including resizing and theme switching. Check all themes at 390px/1280px plus the 600px navigation breakpoint, with real Google fonts and long Vietnamese account names.
3. Test actual OS reduced motion/transparency, forced colours and a browser with no backdrop-filter support. Confirm solid surfaces and visible focus; no colour/press transitions under reduced motion. The fallback CSS is implemented; Chrome emulation cannot establish old-browser/Safari rendering parity.
4. Sign in on two real devices: select a theme, allow sync, then foreground the other device. Confirm newer cfg wins, stale data cannot undo a newer local choice, Theo máy remains the saved choice while devices may display different palettes, and signing out/in restores account preferences. Automated checks use local/fake Firebase data, not live credentials.
5. Upgrade an installed older PWA to v10, change themes offline and relaunch. Automated coverage checks fresh v10 precache and offline reloads; an already-installed mobile upgrade still needs device verification. Confirm native mobile browser bar colour; emulation checks the meta value only.
6. Real audio/TTS and backup clipboard permissions remain device checks. Screenshot runs block remote fonts and may show an audio-unavailable toast from the test host; this does not validate sound playback.
