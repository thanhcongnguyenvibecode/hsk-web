# R2 result: reconciled liquid glass

The duplicate R2 runs left partial changes and no result file. Retained the existing view split, glass module, calm exercise overrides and list-row fills; completed the missing shared tokens, component layer, fixed backdrop, fallbacks and mobile navigation. No commit and no runtime dependency were added. R3 builds on this reconciled state.

## Tokens and surfaces

Card: radius 28px, blur 3px, frost .06, saturation 150%, edge refraction 72, bezel 26px, dispersion .12, light direction −60° (CSS 150°), rim .95, sheen .35, shadow .35. Chrome: .84 tint/12px blur/refraction 32. Control: .88 tint/no blur/refraction definition 12 (unattached). Popover: .96 tint/14px blur/refraction definition 24 (unattached). Primary fill is nearly opaque red for white-text contrast. Dark glass uses a dark tint, dim fields and softer light rims. See the current theme catalogue for R3 palette values.

Real blur is limited to cards, header, tabs, account menu, word dialog and toast. Controls, chips, stat boxes and progress tracks get fills/rims without blur. Dictionary, grammar and restore rows use cheap translucent fills. Learning/grammar exercise cards use solid paper and no sheen. Desktop Chromium optionally refracts only header, tabs and the first two home cards. Phones, reduced motion/transparency and forced colours never refract. No-backdrop-filter and reduced-transparency fallbacks use solid fills. Forced colours supplies real system-colour borders.

The phone bar floats 12px above safe-area insets, with side margins, rounded selected pills and 96px + safe-area main bottom padding. Toasts sit above it. The red 学 seal is independent of the header surface.

## Verification before R3

- All 33 JS/MJS files passed node --check.
- tools/check-liquid-glass.mjs passed the 390/1280 × light/dark matrix: home/subgrid alignment, front/back/write learning, writing feedback, grammar list/review, practice, dictionary, settings, restore, account menu and word popover. No page errors or horizontal overflow.
- Verified no row blur, desktop-only refraction, reduced-motion removal, reduced-transparency solid fills and forced-colours borders.
- Visually inspected phone/light and desktop/dark home screenshots under tools/.cache/r2-liquid-glass/.

## Browser handoff

Check real Safari/iOS frosted fallback, physical-phone scrolling and safe-area/keyboard behavior, and desktop Chromium edge optics. Test without backdrop-filter support, reduced transparency, forced colours and reduced motion. Check real Google fonts, audio and authenticated Google/Firebase operations; automated screens use local data and Firebase disabled. Test an existing installed PWA upgrade and offline reload. R3's result records the final themed regression coverage.
