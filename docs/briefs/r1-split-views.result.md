# R1 result: split views, shared styles and bootstrap

Implemented as a pure refactor, without committing. UI-1 home alignment, UI-2 settings credits and UI-3 account-menu behavior remain in place. No build step or runtime dependencies were added. `DATA_VERSION` stays at 4; the app cache is now `hsk-web-v8`.

## Final file tree

```text
index.html                         shell and shared word dialog; empty view sections
css/
  tokens.css                       palettes, radii, shadows, spacing, type, z-index, motion
  base.css                         reset, typography, main, focus, reduced motion, loading
  components.css                   reusable components, header/menu/tabs/dialog/toast
views/
  home/       home.html       home.css       home.js
  learn/      learn.html      learn.css      learn.js
  grammar/    grammar.html    grammar.css    grammar.js
  practice/   practice.html   practice.css   practice.js
  dict/       dict.html       dict.css       dict.js
  settings/   settings.html   settings.css   settings.js
  restore/    restore.html    restore.css    restore.js
js/
  main.js                          parallel HTML bootstrap
  app.js                           previous main logic, updated imports
  account-menu.js  audio.js  cache.js  data.js  firebase-config.js
  grammar.js  order.js  sentences.js  srs.js  store.js  sync.js
  ui.js  word-levels.js  word-popover.js
sw.js                              explicit new shell precache, versioned URL normalization
docs/
  design-system.md                 ownership, every token/component, snippets, new-tab steps
  briefs/r1-split-views.result.md   this handoff
tools/
  check-split-views.mjs             repeatable static/browser/offline regression checks
```

Removed `css/app.css` and the old `js/views/` directory. Existing data, icons, manifest, shared modules and other tooling remain in their existing locations. `#v-set` and `#cai-dat` remain compatible even though the owning folder is named `settings`.

## Line counts

Counts include blank/comment lines and exclude ignored test artifacts. View JS line counts match the original modules; only paths and extracted class names changed.

| File | Lines |
| --- | ---: |
| `index.html` | 88 |
| `css/tokens.css` | 68 |
| `css/base.css` | 15 |
| `css/components.css` | 140 |
| `js/main.js` | 35 |
| `js/app.js` | 132 |
| `js/cache.js` | 2 |
| `js/account-menu.js` | 86 |
| `js/audio.js` | 95 |
| `js/data.js` | 61 |
| `js/firebase-config.js` | 13 |
| `js/grammar.js` | 91 |
| `js/order.js` | 30 |
| `js/sentences.js` | 120 |
| `js/srs.js` | 169 |
| `js/store.js` | 188 |
| `js/sync.js` | 256 |
| `js/ui.js` | 11 |
| `js/word-levels.js` | 9 |
| `js/word-popover.js` | 92 |
| `sw.js` | 107 |
| `views/home/home.html` | 45 |
| `views/home/home.css` | 51 |
| `views/home/home.js` | 182 |
| `views/learn/learn.html` | 10 |
| `views/learn/learn.css` | 28 |
| `views/learn/learn.js` | 176 |
| `views/grammar/grammar.html` | 15 |
| `views/grammar/grammar.css` | 13 |
| `views/grammar/grammar.js` | 377 |
| `views/practice/practice.html` | 1 |
| `views/practice/practice.css` | 1 |
| `views/practice/practice.js` | 239 |
| `views/dict/dict.html` | 9 |
| `views/dict/dict.css` | 29 |
| `views/dict/dict.js` | 122 |
| `views/settings/settings.html` | 27 |
| `views/settings/settings.css` | 5 |
| `views/settings/settings.js` | 133 |
| `views/restore/restore.html` | 15 |
| `views/restore/restore.css` | 10 |
| `views/restore/restore.js` | 97 |
| `tools/check-split-views.mjs` | 210 |
| `docs/design-system.md` | 152 |
| `docs/briefs/r1-split-views.result.md` | 139 |

## Loading and offline behavior

- `main.js` imports only the cache version, fetches seven HTML fragments concurrently with `?v=hsk-web-v8`, injects them, and then dynamically imports `app.js`. No view module evaluates against an empty container.
- The header and tabs render from the shell immediately. A short Vietnamese loading message appears until home markup arrives, avoiding an entirely empty main region during fetching.
- A failed HTTP response or rejected fetch gets a short Vietnamese alert in the affected section and the initially visible section. Incomplete markup prevents app initialization; the message asks the user to check connectivity/reload instead of producing null-element exceptions.
- The service worker precaches all 21 view files, all three shared stylesheets, `app.js` and the existing shared assets. Removed paths are absent. Versioned shell requests use the unversioned precache key, so offline HTML fetches work immediately after installation, including views not previously opened.

## Cascade preservation

| Changed source order | How the existing rendered result is preserved |
| --- | --- |
| Base now precedes components; all view styles follow both | View containment uses `:where(#v-x)`, adding zero specificity. Existing descendant/variant specificity is retained. The two existing `#v-restore .tools` selectors already contain their view and keep their original specificity. |
| Home card rules move after shared `.card` | The original later `.card` overrode `.home-card` padding and shadow, including the earlier mobile home padding. Removed those ineffective home declarations. Cards retain `clamp(18px,3vw,30px)` padding and the shared card shadow at every breakpoint. This deliberately preserves the rendered source, including that existing quirk. |
| Home number boxes and details become shared components | `home-num` → `num-box` and `home-more` → `drawer`, including generated markup. Number-box descendants/`.hot` keep the original specificity. Home's scoped drawer progress/button layout overrides keep their original higher specificity over `.levels`, `.lv` and `.btn`. |
| Ghost buttons move into the shared stylesheet | `.btn.ghost` remains before `.btn.pri`. A button carrying both retains the primary background, border and text precedence. |
| Toast rules are consolidated | The original late `#audio-toast{bottom:16px}` overrode the earlier mobile 76px declaration. Removed the ineffective mobile rule; kept 16px on all sizes instead of changing the existing appearance. |
| Settings select/textarea styles become shared `.field`/`.field-area` | Added these classes to settings markup and kept every declaration. They do not compete with another select/textarea treatment in that view. Settings layout/text rules remain scoped locally. |
| Table, restore, grammar and learning-only rules leave global CSS | Prefixed view-only classes and scoped selectors retain the same matching elements and declarations. Dictionary mobile table rules and the later example-row padding override remain in the same order. Restore state fills still follow shared legend rules. |
| Header/menu, tabs, exercises, sentences and word dialog become shared CSS | Their internal source order is unchanged; mobile overrides remain after their corresponding desktop definitions. Reduced-motion `!important` rules remain effective from base. Token substitution preserves the original resolved colours/radii/shadows/type. |

No intended visual redesign was made. The desktop/phone notebook style, bottom navigation, current home subgrid/flex fallback and shared dialog remain as before.

## Verification

- `node --check` passes on all 31 application/tool JS and MJS files, including `sw.js`; no missing relative module imports and no old `./views/x.js` app imports remain.
- Every static ID queried by app JS exists in the shell or a view fragment, except **`learn-examples`** and **`wi`**. Those are intentional: `views/learn/learn.js` creates the sentence-example container and writing input in its card templates before querying them. The `'#v-' + tab`/name selectors resolve to all seven existing section IDs. No unresolved queried IDs remain.
- Browser comparison against pre-refactor commit `bf1598862832e6c0d1bb5c5255525d71fcf06378`: all seven views at 360, 600, 601 and 1000px in light/dark themes, comparing computed geometry, colours, type, borders, shadows, grids and flex layout. **56 view states and 16 drawer/menu/flipped-card states passed.** Both sides use the same local data, deterministic randomness and system fallback fonts; Firebase is disabled for these comparisons.
- Full-page home screenshots at 360px/light and 1000px/dark are pixel-identical to the baseline; both were visually inspected. Artifacts are under ignored `tools/.cache/r1-split-views/`.
- Parsed every view stylesheet in Chrome: all selectors stay inside their owning section and no view contains a raw colour literal. Shared component styles have no raw colour literals; the final `--card` alias resolves to the original paper colour in both themes.
- Bootstrap regression verifies all seven versioned requests start before a delayed fragment completes, `app.js` waits for the last fragment, and a simulated 503 produces Vietnamese alerts with no page error.
- Real headless Chrome service-worker test verifies the complete v8 precache and reloads every hash offline, with every view stylesheet available and no startup alerts/page errors.
- Existing `tools/check-account-menu.mjs` passes guest/auth/avatar/sync/keyboard/navigation/mobile/dark/Firebase-off checks using its Firebase mocks. `tools/check-practice-meta.mjs` passes persistence, counters and account checks.
- `git diff --check` passes. No commit was created.

Run the R1 suite with installed Playwright and Chrome as test tools (not runtime dependencies):

```powershell
node tools/check-split-views.mjs "D:/Codex Workspace/tools/playwright-cli/node_modules/@playwright/cli/node_modules/playwright/index.mjs"
node tools/check-practice-meta.mjs
```

`CHROME_PATH` can select another Chrome binary; `R1_BASELINE_REF` can override the frozen pre-refactor Git commit. The runner serves baseline files directly from Git without changing the checkout. Screenshots/logs are written only under ignored `tools/.cache/`.

## What Claude must check in the browser

1. Open desktop and a 360px phone in light/dark mode. Compare every tab, account dropdown and word popover with the previous release, especially home card alignment/padding/shadow, expanded progress drawers, dictionary example rows and mobile bottom navigation. Check 599–601px transitions and the home flex fallback in a browser without subgrid.
2. Follow home actions into learning, grammar review/quick marking, restore and wordbook. Exercise flipped, typing and multiple-choice learning cards; practice listen/order/fill; grammar detail/review; restore remembered/unsure/meanings/save. Verify the migrated settings controls, backup import/export, install UI and credits. No redesign should appear.
3. Test direct hashes, back/forward and settings from the account menu. Real Google sign-in/sign-out, real avatar fetching and Firebase writes still need an authenticated browser check; automated account coverage uses mocks.
4. Check real Google Fonts rendering, audio/TTS and physical phone interactions. Automated visual comparisons intentionally block remote fonts and do not judge real audio output.
5. Update an existing installed v7 PWA to v8, reload offline and visit every tab/hash. The headless suite covers fresh installation and seven offline reloads; an actual installed-app upgrade and real Safari/iOS behavior remain manual checks.
6. Throttle the initial markup requests: header/tabs should paint immediately and main should show loading/content. Simulate one failed fragment with no cache: the visible Vietnamese error must replace a blank/crashed startup. Reconnect and reload to recover.
