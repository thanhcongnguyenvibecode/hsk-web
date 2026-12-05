# Brief R1: split the markup and CSS so each tab lives in its own files

You are working in `D:\Claude Workspace\hsk-web`, a git repo on branch `main`. Do not commit; Claude reviews and commits.
- Plain ES modules, no build step, no npm runtime dependencies. All UI text is Vietnamese.
- Briefs UI-1, UI-2 and UI-3 in `docs/briefs/` just landed: home card alignment, credits moved to Cài đặt, and the account menu. Build on the current files.

## Goal
Today every tab's markup is in one `index.html` and every style is in one `css/app.css`, so any UI change edits the same two files. The user wants to change one tab's look or layout without touching the others, and to run several UI tasks in parallel without conflicts.

**This brief is a pure refactor: the app must look and behave exactly as it does now.** A new design comes in a later brief, R2.

## Target structure
```
index.html                 shell only: head, header (brand + account menu), tab bar, empty view containers, toast
css/tokens.css             design tokens only: colours (light + dark), radii, spacing, type scale, shadows, z-index, motion
css/base.css               reset, body, typography, layout of main, focus rings, utility classes
css/components.css         shared components: .card, .btn (+ .pri/.ghost), chips, number boxes (.home-num → generic name),
                           inputs/select/textarea, .lv progress bars, details/summary drawer, toast, popover/menu, tabs bar, header
views/home/home.html       markup of the view (the inner content of <section id="v-home">)
views/home/home.css        styles only for this view, every selector scoped under #v-home
views/home/home.js         the current js/views/home.js, moved
views/learn/…  views/grammar/…  views/practice/…  views/dict/…  views/settings/…  views/restore/…
```
Things that stay in `js/`:
- the shared modules `store`, `srs`, `sync`, `audio`, `data`, `sentences`, `grammar`, `ui`, `word-popover`, `account-menu` and `cache`;
- `main.js`.

Fix every import path. Delete `css/app.css` once it is empty.

## Loading without a build step
- **View markup.** The view modules read their elements at module top level, for example `const view = $('#v-home')`. So the markup must be in the DOM before those modules are evaluated.
  - Make `js/main.js` a small bootstrap: fetch every `views/*/*.html` in parallel, inject each into its `<section id="v-…">`, then `await import('./app.js')`.
  - `app.js` holds today's main.js logic.
  - Add `?v=` with the cache version to these fetches, the same way data uses DATA_VERSION, so a deploy is never stuck on stale markup.
  - If a fetch fails (offline and not cached), show a short Vietnamese error in the section, not a blank page.
- **CSS.** Use plain `<link rel="stylesheet">` tags in index.html, in this order: tokens, base, components, then each view. No `@import` chains.
- **Service worker.** `sw.js` must precache every new file and drop the removed ones. Bump `CACHE_NAME` in `js/cache.js`.
- **Startup.** No flash of an empty page longer than now. The header and tab bar are in the shell and render at once.

## Rules to write down
Create `docs/design-system.md` covering:
- **File ownership.**
  - Shared files (`tokens`, `base`, `components`, the shell) change only for shared things.
  - A view's own files may only style things inside its own `#v-x`, using tokens and components. They never set raw colour values: add a token instead.
  - Two tasks that touch different views never touch the same file.
- **Catalogue.** List every token and every shared component, with its class names, variants and a markup snippet.
- **Adding a new tab.** Create the folder, add the section and the tab button in the shell, add the HASH entry, and add the files to the SW precache list.
- **Naming.** View-specific classes use a prefix, for example `home-`, `gr-`, `pr-`. Shared components have no prefix.

R2 will restyle the components into liquid glass, so keep components token-driven. Every colour, radius, shadow and blur in a component must come from a token.

## Check before finishing
- `node --check` passes on every JS file.
- Grep that no JS still imports `./views/x.js` from an old path. Grep that every id the JS queries exists in some view HTML or in the shell. Report any that do not.
- Nothing visible may change. List any place where moving rules changed the cascade order and how you kept the result identical, for example selectors that relied on source order.
- Write `docs/briefs/r1-split-views.result.md` covering:
  - the final file tree;
  - the line counts;
  - what Claude must check in the browser.
