# Brief R2: liquid-glass design system, like iOS

You are working in `D:\Claude Workspace\hsk-web`, a git repo on branch `main`. Do not commit.
- R1 has just split the code into `css/tokens.css`, `css/base.css`, `css/components.css` and `views/<tab>/<tab>.{html,css,js}`, with the rules in `docs/design-system.md`. Read that file first and follow it.
- Plain CSS and JS, no dependencies, no build step. All UI text is Vietnamese.

## Goal
A modern look in the style of Apple's "liquid glass": translucent panels that blur and slightly bend what is behind them, with a bright rim, a soft sheen and a soft shadow. The brand stays as it is:
- the red seal 学 and red as the accent colour;
- the Chinese-character typography.

The user tuned a reference generator to these parameters, so use them as the default "card" glass:
```
radius 28px · blur 3px · frost 0.06 (white fill alpha) · saturate 150% · tint #ffffff
refract 72 · bezel 26px · dispersion 0.12 · light angle -60deg · rim 0.95 · sheen 0.35 · shadow 0.35
```
The meaning of each parameter:
- **frost:** the opacity of the tint fill over the blurred backdrop.
- **rim:** the strength of a 1px inner highlight along the edge. It is brightest on the side facing the light angle (−60°, i.e. top-left) and fades on the far side.
- **sheen:** a soft diagonal gradient highlight across the surface.
- **refract, bezel, dispersion:** the edge refraction, implemented with an SVG `feDisplacementMap` filter used through `backdrop-filter: url(#…)`. The displacement is strongest within `bezel` px of the edge. Dispersion is a slight RGB split at the edge.

Refraction only works in Chromium. Everywhere else the glass is simply frosted.

## Build it as tokens and components
1. **Tokens.** Put the glass parameters in `css/tokens.css` as custom properties, with light and dark variants. Define:
   - glass levels:
     - `--glass-chrome`: header and tab bar, slightly more frosted for legibility;
     - `--glass-card`: the parameters above;
     - `--glass-control`: buttons, chips, inputs;
     - `--glass-popover`: menus and the word popover, more frost so text stays readable;
   - an accent glass for primary buttons: red tint.
2. **Components.** In `css/components.css`, add a `.glass` base plus level modifiers. Apply them to:
   - `.card`;
   - the header and tab bar, including the mobile bottom bar;
   - `.btn` (default, `.pri` as red-tinted glass, `.ghost`);
   - chips and toggle chips;
   - number boxes;
   - inputs, select and textarea;
   - progress bars;
   - the account menu popover;
   - the word popover;
   - the toast.

   Buttons get a pill or rounded shape with a pressed state, a slight scale-down on `:active`, and short spring-like easing.
3. **Backdrop.** Glass needs something behind it. Give `body` a calm, fixed, colourful backdrop: soft blurred colour fields in warm red/coral, jade and a little gold, on an off-white base. In dark mode use a deep ink base with dimmer fields.
   - Pure CSS (gradients) or one small inline SVG. No image downloads.
   - It must not move while scrolling on mobile. Avoid `background-attachment: fixed` on iOS; use a fixed pseudo-element.
4. **Refraction.** A small module `js/glass.js` injects one hidden inline SVG with the displacement filters, one per glass level, built from the tokens.
   - Enable it only on Chromium desktop, on a few large surfaces: header, tab bar and home cards. Never on list rows or many small elements.
   - Skip it on phones, on `prefers-reduced-motion` and on `prefers-reduced-transparency`.
   - Keep it optional: the app must look right without it.
5. **Fallbacks.** Each of these must stay readable:
   - **`prefers-reduced-transparency`:** a solid fill in the same colour.
   - **No `backdrop-filter` support:** the same solid fill, using `@supports`.
   - **`forced-colors`:** real borders.
   - **Contrast:** body text on glass must meet WCAG AA (4.5:1) against the worst case of the backdrop. Raise frost where needed, mainly in popovers and on small text.
6. **Views.**
   - Update each `views/*/*.css` only where its layout needs it, for example spacing that suited flat cards.
   - Keep the home card alignment from UI-1, which uses subgrid, and keep all behaviour.
   - Exercise content must stay calm: the big Chinese character, inputs and answer feedback (đúng = jade, sai = red) need strong contrast and no busy sheen behind the character.
7. **Performance.** Phones must scroll smoothly.
   - Limit how many elements use `backdrop-filter`. List rows in the dictionary, grammar list and restore list must use a cheap translucent fill, not blur.
   - Avoid animating blur.
8. **Docs.** Update `docs/design-system.md` with the glass levels, when to use each, the fallbacks, and do/don't examples.

## Check before finishing
- `node --check` passes on all JS.
- Visually reason through these screens, in light and dark, at 390px and 1280px wide:
  - home;
  - learn card: front, back, and the write mode with input;
  - grammar list and review;
  - practice;
  - dictionary;
  - settings;
  - account menu, open;
  - word popover.
- Write `docs/briefs/r2-liquid-glass.result.md` covering:
  - the token values;
  - which elements use real blur;
  - what Claude must check in a browser.
