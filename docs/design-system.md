# Design system and view ownership

R1 split the notebook into isolated views; R2 supplies liquid glass and R3 supplies switchable themes. Use plain ES modules, linked stylesheets and fetched HTML; there is no build step or runtime package dependency. Keep user-facing text Vietnamese.

## File ownership

| Owner | Files | Responsibility |
| --- | --- | --- |
| Shell | `index.html` | Head, header/account menu, tab bar, empty sections, toast and shared word dialog. |
| Tokens | `css/tokens.css` | Theme colours, radii, spacing, type, shadows, stacking and motion; no layout/component rules. |
| Base | `css/base.css` | Reset, body, typography utility, main layout, focus rings, reduced motion and startup status. |
| Components | `css/components.css` | Reusable cards, buttons, controls, number boxes, progress, drawers, exercises, sentences, header/menu, tabs, toast and word dialog. |
| Phone | `css/phone.css` | Every ≤600px rule for shared chrome and components (header, bottom tab bar, toast, exercise grids, word bottom sheet, main padding). |
| A view | `views/<name>/<name>.html`, `.css`, `.js` | Only that view's inner markup, layout and behavior. |
| Startup/navigation | `js/main.js`, `js/app.js` | Markup loading, navigation/HASH mapping, initialization and shared callbacks. |
| Shared behavior | Other `js/*.js` | Storage, SRS, sync, audio, data, sentences, grammar, ordering, account menu, word popover and configuration. |
| Offline release | `sw.js`, `js/cache.js` | Precache manifest and release version. |

**Phone rules:** shared phone layout lives only in `css/phone.css`, linked right after `components.css` with `media="(max-width:600px)"`. Never add a `@media(max-width:600px)` block to `base.css` or `components.css`: a later shared rule of equal specificity would silently undo it (this hid the bottom tab bar once). Being linked after them, phone.css always wins over shared rules and still loses to view stylesheets, as before. A view's phone rules stay in its own stylesheet; put new ones in a `@media(max-width:600px)` block at the end of the file (dict and learn still have older blocks mid-file).

Shared files change only for shared things. A task changing an existing tab edits only that tab's folder. Two tasks on different views must never need to touch the same file. Coordinate any new shared token/component as a separate shared change. Adding a tab and changing the shared design explicitly require shared-file edits.

Every selector in a view stylesheet must be contained by its own section, normally `:where(#v-home) .home-card`. Existing selectors such as `#v-restore .tools` are already scoped. `:where()` adds zero specificity: containment must not make view styles unexpectedly stronger. A view may customize a component only inside its own section. Never target another view, `:root`, `body` or the shell from a view stylesheet.

Views use tokens and shared components; never add raw colours to a view. Add a named token instead. Every colour, radius, shadow and blur in a component must resolve through tokens. `currentColor` inherits the token-derived colour; `none`, zero square corners and inherited values express absence/inheritance. Reuse the glass level tokens for blur. Runtime values such as progress widths, `--word-top`, `--word-left` and learning-square `--s` are positioning/data, not design tokens.

## Naming

View-specific classes use an owner prefix: `home-`, `learn-`, `grammar-`, `dict-`, `set-`; use `practice-` for new practice-only classes. Variants can be short (`hot`, `right`, `wrong`, `ok`, `no`, `placed`). Shared components have no view prefix; the shared `sentence-` and `word-` families describe content.

R1 renames `home-num` to shared `num-box`, `home-more` to shared `drawer`, and `dict-word` to shared `word-link`. Extracted view-only classes include `learn-strip`, `learn-stat`, `learn-grids`, `learn-sq`, `learn-answer`, `learn-pinyin`, `learn-hanviet`, `learn-meaning`, `learn-links`, `learn-write`, `learn-grammar-link`, `home-heat*`, `home-restore-*`, `dict-table`, `dict-row`, `dict-word-cell`, `dict-status`, `dict-book-entry`, `restore-remembered` and `restore-unsure`. IDs and Vietnamese hashes remain compatible. The `settings` folder owns the existing `#v-set` section.

## Theme tokens and persistence (R3)

The default is **Đỏ son**, independent of the OS. Native radio inputs in Cài đặt → Giao diện select son (Đỏ son), toi (Tối), hong (Hồng), bac-ha (Bạc hà) or tu-dong (Theo máy). The inline head script validates hsk-theme in localStorage before the first stylesheet; failures fall back to son. data-theme contains the resolved palette; data-theme-preference retains the choice. Theo máy resolves to son/toi and follows live prefers-color-scheme changes without changing the saved preference or its sync timestamp.

js/theme.js owns validation, the fast preference, runtime application, theme-color metadata and the OS listener. store.js defaults/migrates cfg.theme from the fast preference; a valid account cfg overrides it at load. Settings changes apply instantly, advance meta.t and mark meta dirty, using sync.js's existing metadata shard and timestamp conflict policy. Newer synced cfg wins and renderSettings applies it to the whole app, radio state, browser bar and fast preference. Older clients without theme preserve the current choice; invalid values never become CSS selectors. Local picker edits do not restart learning/practice sessions; incoming cfg follows the existing synced-settings refresh. Changing account uses that account's stored cfg. Backup export/import includes cfg.theme. Storage-denied browsing still works, with session-only changes. js/theme.js is in the v10 shell cache; DATA_VERSION remains 4.

| Token | son | toi | hong | bac-ha |
| --- | --- | --- | --- | --- |
| --bg / browser theme-color | #f8f5ef | #000000 | #f9e1e8 | #dff4f1 |
| --paper / solid fallback | #fffcf8 | #16161a | #fff7fa | #f5fffc |
| --ink | #211b18 | #f5f2f6 | #351e2a | #163832 |
| --mut | #62564e | #b7b4bf | #72515c | #46615c |
| --heading | #211b18 | #f5f2f6 | #681d3d | #164a40 |
| --line | #ded2c8 | #45434d | #ddbdca | #accfc6 |
| --accent / --red / --focus | #b52b1b | #ff9d8c | #a52556 | #12695f |
| --accent-soft / --redsoft | #fbe6e2 | #391e22 | #f7d5e2 | #c6eae2 |
| --grid | #e6a69a | #8a514b | #d49aad | #88bdb0 |
| --glass-tint (RGB) | 255 252 248 | 22 22 26 | 255 247 250 | 245 255 252 |
| --glass-rim-color (RGB) | 255 255 255 | 255 255 255 | 255 247 250 | 245 255 252 |
| --glass-card-frost | .06 | .72 | .32 | .32 |
| --glass-highlight alpha | .35 | .025 | .26 | .26 |
| --glass-rim-near / far alpha | .95 / .18 | .16 / .05 | .9 / .18 | .9 / .18 |
| --glass-shadow-color | rgb(65 35 20 / .16) | rgb(0 0 0 / .35) | rgb(95 25 55 / .14) | rgb(20 85 69 / .14) |
| --glass-accent / --accent-solid | #ae2516 | #9d291d | #a52556 | #12695f |
| --field-coral | rgb(232 111 88 / .10) | rgb(86 35 41 / .12) | rgb(210 91 137 / .08) | rgb(79 209 197 / .09) |
| --field-jade | rgb(91 166 137 / .08) | rgb(20 63 55 / .10) | rgb(211 156 198 / .06) | rgb(75 159 122 / .06) |
| --field-gold | rgb(221 175 80 / .07) | rgb(63 48 25 / .08) | rgb(240 197 154 / .05) | rgb(220 204 133 / .05) |

The aliases --red/--redsoft remain for existing accent consumers. They do not represent wrong-answer semantics. Fixed tokens across every theme: --jade #11795a on --jadesoft #e1f3ec; --danger #b52b1b on --dangersoft #fbe6e2; --amber #925000 on --ambersoft #fff0d5. Feedback always uses its paired opaque background, including dark mode. This preserves colour meaning and AA readability. The 学 seal stays --seal #c8321f with --seal-ink #fff. Stat gradients stay --stat-red (#9f221c → #bf4233) and --stat-gold (#88410b → #a9600c), with white labels/numbers. Fixed swatch tokens identify each picker row; mint's bright #4fd1c5 swatch is paired with a darker readable teal accent.

Glass derived tokens: --glass-card = tint/card-frost; --glass-chrome = tint/.94; --glass-control = tint/.88; --glass-popover = tint/.96; --glass-row = tint/.28. --surface-solid defaults to --paper; primary buttons use --accent-solid. On-accent is always white. See R2 below for fixed geometry, typography and glass behavior. Shared shape/type/spacing/motion/stacking tokens remain in css/tokens.css. Theme transitions are 160ms background-color/color only on main surfaces; press transforms keep the short R2 easing. Reduced motion removes both.

**Adding a theme:** add a full :root[data-theme="name"] override for every palette row above, a fixed picker swatch, a native radio row and its scoped styling. Add its ID to THEMES and the head whitelist, its matching page colour to both theme-color maps, and extend the automated theme matrix/contrast checks. Include its new result values in this document. Check all surfaces, solid/no-filter fallbacks, feedback and text contrast before release. For a new automatic option, persist its ID while resolving to an existing concrete palette.

**View rule:** never hard-code colours in a view stylesheet or generated markup; use semantic or accent tokens and shared components. Never replace --danger/--jade/--amber with the current accent. Palette definitions live only in tokens.css; the browser-bar colour maps are the intentional JS/head exception.

## Shared component catalogue

Snippets illustrate structure; provide accessible labels, unique IDs and actions. `.hz` is the Hanzi typography utility; `[hidden]` always hides content.

| Component | Classes/variants | Markup snippet |
| --- | --- | --- |
| Card | `.card`; responsive padding, border and shadow | `<article class="card"><h2>Tiêu đề</h2></article>` |
| Button | `.btn`, `.pri`, `.ghost`, nested `small` | `<button class="btn pri">Học từ<small>15 từ mới</small></button>` |
| Action row | `.actions`; centered and wrapping | `<div class="actions"><button class="btn">Tiếp</button></div>` |
| Number box | `.num-box`, `.hot`, `b`, `span` | `<div class="num-box hot"><b>5</b><span>cần ôn</span></div>` |
| Tags | `.tag`, `.tag.j` | `<span class="tag j">Ôn tập</span>` |
| Chips | `.chips`, nested `label` and checkbox | `<div class="chips"><label><input type="checkbox">HSK 1</label></div>` |
| Tool row | `.tools`; styles nested inputs/selects | `<div class="tools"><input aria-label="Tìm từ"><select aria-label="Cấp"><option>Mọi cấp</option></select></div>` |
| Standalone controls | `.field` for input/select; `.field-area` for textarea | `<select class="field" aria-label="Tốc độ"><option>Vừa</option></select><textarea class="field-area" aria-label="Bản sao lưu"></textarea>` |
| Session progress | `.bar`, nested `i` | `<div class="bar"><i style="width:50%"></i></div>` |
| Level progress | `.levels`, `.lv`, `.track`, `.m` (mature), `.s` (learning) | `<div class="levels"><div class="lv"><span>HSK 1</span><div class="track"><i class="m" style="width:50%"></i><i class="s" style="width:10%"></i></div><span>60 / 100 từ</span></div></div>` |
| Legend | `.legend`, nested `i`; token or owning view controls colour | `<div class="legend"><span><i style="background:var(--jade)"></i>Đã vững</span></div>` |
| Drawer | `.drawer`, `summary`, `[open]`; native details | `<details class="drawer"><summary>Tiến độ theo cấp</summary><div class="levels">…</div></details>` |
| Exercise choices | `.opts`, `.hzs`, `.opt`, `.hzopt`, `.right`, `.wrong`, `.picked` | `<div class="opts hzs"><button class="opt hzopt hz right">你</button></div>` |
| Grades | `.grade`, `.g0` (red), `.g3` (jade) | `<div class="grade"><button class="btn g0">Quên</button><button class="btn g3">Dễ</button></div>` |
| Feedback/completion | `.verdict`, `.ok`, `.no`, `.done` and its heading | `<p class="verdict ok" role="status">Chính xác</p><div class="done"><h2>Xong phần hôm nay</h2></div>` |
| Text treatments | `.meta`, `.qlabel`, `.prompt`, `.sub`, `.kbd`, `.note`, `.count` | `<p class="meta">Câu 1/10</p><p class="prompt">Chọn nghĩa đúng</p><p class="kbd">Phím 1–4 để chọn</p><p class="note">Gợi ý</p>` |
| Speaker | `.spk`, optional SVG | `<button class="spk" aria-label="Nghe câu">▶</button>` |
| Sentence | `.sentence-examples`, `.sentence-example`, `.sentence-hanzi`, `.sentence-pinyin`, nested `mark`; empty group hides | `<div class="sentence-examples"><div class="sentence-example"><div class="sentence-hanzi hz" lang="zh-CN">你好。</div><div class="sentence-pinyin">Nǐ hǎo.</div></div></div>` |
| Sentence controls/order | `.sentence-audio`, `.sentence-chips`, `.placed`; buttons use `.spk`/`.btn` | `<div class="sentence-chips placed"><button class="btn">你好</button></div>` |
| Tappable words | `.sentence-token` opens dialog; `.word-link` expands dictionary row | `<button class="sentence-token" aria-haspopup="dialog" data-word="你">你</button><button class="word-link hz">你</button>` |
| Header/brand | `.top`, `.row`, `.brand`, `.seal` | `<header class="top"><div class="row"><div class="brand"><span class="seal hz">学</span>Easy Hanyu</div></div></header>` |
| Tabs | `.tabs`, `button[aria-selected=true]`, SVG; bottom bar at ≤600px | `<nav class="tabs" role="tablist" aria-label="Mục chính"><button role="tab" data-tab="home" aria-selected="true">Tổng quan</button></nav>` |
| Account button/avatar | `.account-area`, `.account-button`, `.active`, `[aria-expanded=true]`, `[data-sync-state]`, `.account-avatar`, `.account-avatar-fallback`, `#account-button-name` | `<div class="account-area"><button class="account-button" aria-haspopup="menu" aria-expanded="false"><span class="account-avatar"><span class="account-avatar-fallback">A</span><i class="sync-dot"></i></span><span id="account-button-name">An</span></button></div>` |
| Account menu | `.account-menu`, `.account-summary`, `.account-soon`, `#account-email`; child buttons accept `.pri`/`disabled` | `<div class="account-menu" role="menu" hidden><button role="menuitem">Cài đặt</button><button role="menuitem" disabled>Cập nhật hồ sơ<span class="account-soon">Sắp có</span></button></div>` |
| Sync | `.sync`, `.sync-dot`, `.ok`, `.busy`; account button has matching `data-sync-state`; pulse respects reduced motion | `<div class="sync busy"><i class="sync-dot" aria-hidden="true"></i><span role="status">Đang đồng bộ…</span></div>` |
| Toast | `#audio-toast`, `role=status`, `[hidden]`; above mobile navigation, 16px on desktop | `<div id="audio-toast" role="status" hidden></div>` |
| Word dialog | `#word-popover`, `::backdrop`, `.word-heading`, `#word-title`, `#word-level`, `#word-details`, shared text/buttons; anchored desktop, bottom sheet phone | `<dialog id="word-popover" aria-labelledby="word-title"><div class="word-heading"><h2 id="word-title" class="hz">你</h2><button class="spk" aria-label="Đóng">×</button></div><span id="word-level" class="tag">HSK 1</span><div id="word-details"></div><button class="btn">Lưu từ</button></dialog>` |

The real menu/dialog retain their complete ID/ARIA contract in the shell; do not duplicate snippet IDs. Tab-specific tables, restore tiles, character grids, settings layout and the home heatmap belong to their view folders.

## Adding a tab

1. Create `views/<name>/<name>.html`, `.css`, `.js`. HTML is only the section's inner content. Scope CSS under `#v-<name>` and prefix view classes. Shared imports use `../../js/…`; other views use `../<other>/<other>.js`.
2. Add an empty `<section id="v-<name>" hidden></section>` and Vietnamese tab button (`role="tab"`, `data-tab`, `aria-selected`) in the shell. Link the view CSS after tokens, base and components. No `@import` chains.
3. Add the name to the parallel loader in `js/main.js`; `settings` → `v-set` is the existing compatibility mapping.
4. Add it to `VIEWS` and `HASH` in `js/app.js`, import its behavior and wire init/render. Use `PARENT` only for child destinations selecting another tab.
5. Add all three files to `sw.js`'s explicit `shell` precache list. Bump `CACHE_NAME` in `js/cache.js`; bootstrap uses it as HTML's `?v=`. The worker normalizes versioned shell requests to precached URLs offline. `DATA_VERSION` changes separately with data.
6. Check JS syntax, imports, queried IDs, navigation/history, phone/desktop light/dark layouts and offline reload after worker activation.

View modules can query elements at module top level because bootstrap waits for every HTML injection before importing `app.js`. If any fetch fails, it writes a Vietnamese alert in that section and the initially visible section, and avoids evaluating modules against incomplete markup. The shell remains visible; the message asks the user to reconnect/reload. A short loading message occupies main until home markup arrives.

## Liquid glass (R2)

Shared surface aliases are implemented by the same rules as the reusable `.glass` base. Use `.glass` with a `.glass-card`, `.glass-chrome`, `.glass-control` or `.glass-popover` modifier on a new shared surface; existing cards, chrome, controls and popovers already select their level. A view may set `--surface-fill`, `--surface-solid` and `--surface-sheen` using tokens to keep exercise content calm.

| Level | Fill | Blur | Use |
| --- | --- | --- | --- |
| card | tint at palette frost (.06 default) | 3px, 150% saturation | Large cards |
| chrome | tint at .94 | 12px | Header, tabs |
| control | tint at .88 | none | Buttons, chips, inputs, number boxes, tracks |
| popover | tint at .96 | 14px | Account menu, word dialog, toast |

Card radius is 28px. Optical defaults: refraction 72, bezel 26px, RGB dispersion .12, light direction −60° (CSS gradient 150°), rim .95, sheen .35, shadow .35. Shadow geometry is held in `--glass-lift`; rim highlights in `--glass-edge`. The CSS backdrop uses fixed colour-field gradients on `body::before`, never fixed background attachment.

`js/glass.js` optionally builds four SVG filters from the tokens and a canvas rounded-edge displacement map. Only desktop Chromium with fine pointer/hover, width ≥901px and no accessibility reductions attaches URL filters, on header and tabs only (home cards dropped: their rim refracted the card text into a ghost). Controls and long dictionary/grammar/restore rows never use real blur. Learning and grammar review cards use solid paper with no sheen. No blur is animated.

No backdrop-filter support or reduced transparency uses `--surface-solid` and removes sheen. Reduced transparency also removes the background fields. Forced colours removes filters/shadows and uses Canvas/CanvasText with real borders. Reduced motion disables transitions, press scaling and optical refraction.

Do: reuse `.card` for a panel, a cheap `--glass-row` fill for long lists, and opaque `--paper` behind exercises. Do not add a backdrop filter to each dictionary row, animate blur, hard-code a colour in a view, or depend on the optional SVG effect for legibility.
