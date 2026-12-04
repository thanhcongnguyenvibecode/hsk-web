# Brief: Phase 1: port the artifact to a static PWA with Firebase sync

You are working in `D:\Claude Workspace\hsk-web` (git repo, branch `main`). Read `PLAN.md` for product context: a personal HSK Chinese study web app for a Vietnamese learner. Everything the user sees is in Vietnamese. The repo will later open to other users.

## Starting point
`_from-artifact/index.html` is a working single-file vocabulary SRS app. It was built as a claude.ai artifact.
- It has a learn tab with 4 modes (see / write / listen / mean), a dictionary tab, a settings tab, stats, level progress bars and backup/import.
- It loads its word list from `_from-artifact/words.json`, an array of `[hanzi, pinyin, level, vietnamese, hanViet]` covering HSK 2.0 levels 1–6.
- It uses claude.ai runtime APIs that do not exist on a normal website. Remove both:
  - `claude.use('db')`, which provides the `db.doc(path).get()/.set()` sync.
  - `claude.use('tts')`.

## Goal
Turn it into a static site that runs on GitHub Pages at `https://thanhcongnguyenvibecode.github.io/hsk-web/`, which is a sub-path.
- Keep **all existing behaviour, SRS maths, keyboard shortcuts, wording and visual design** unless this brief says otherwise.
- No build step and no npm runtime dependencies. Write plain HTML, CSS and native ES modules.
- Use relative URLs everywhere so the sub-path works.

## Deliverables

### 1. Structure
```
index.html
css/app.css
js/main.js        (boot, tabs)
js/data.js        (word loading)
js/srs.js         (grade, counts, streak, session building)
js/store.js       (localStorage + merge logic)
js/sync.js        (Firebase)
js/audio.js       (speech)
js/views/learn.js
js/views/dict.js
js/views/settings.js
js/views/restore.js
js/firebase-config.js
data/hsk2/1.json … 6.json
manifest.webmanifest
sw.js
icons/            (192, 512, maskable 512 PNG + favicon.svg)
firestore.rules
tools/split-words.mjs
README.md
```
Split the code sensibly. The module names above are a guide, not a contract. Delete `_from-artifact/` at the end, because it stays in git history.

### 2. Data
- Write `tools/split-words.mjs`, a Node script. It splits `words.json` into `data/hsk2/{level}.json` and keeps the same tuple format. Run it once and commit its output.
- Load only the level files needed:
  - The learn tab needs the enabled levels.
  - The dictionary loads a level the first time the user filters or searches across it. "Mọi cấp" loads all six.
- Show a small loading state while a level file loads.
- Keep the `data/hsk2/` path pattern so `data/hsk3/` can be added later. Put a `program: 'hsk2'` field in config, defaulting to `hsk2`, with no UI yet.

### 3. Sync with Firebase (replaces the claude db)
- Use the Firebase JS SDK v10.14.1, loaded as ES modules from `https://www.gstatic.com/firebasejs/10.14.1/` (`firebase-app.js`, `firebase-auth.js`, `firebase-firestore.js`).
- **Lazy-load it**: the app must boot and be fully usable offline and with no Firebase at all.
- `js/firebase-config.js` exports `firebaseConfig = null` for now, with a comment showing the shape to paste in. While it is `null`:
  - Hide the sign-in UI.
  - Show the sync status "Chỉ lưu trên máy này".
- Sign-in:
  - Use Google sign-in, with a "Đăng nhập Google" button in the header sync area and sign-out in Settings.
  - Use `signInWithPopup`. If the popup is blocked or fails on mobile, fall back to `signInWithRedirect`.
  - Show the signed-in name or email in Settings.
- Data layout: `users/{uid}/srs/meta` and `users/{uid}/srs/L1` … `L6`. Keep exactly the same document shapes, and the same merge, pull and flush logic, as the artifact's `pull()`, `flush()`, `mergeCards()` and `mergeMeta()`.
- Write the Firestore wrapper so that it exposes the same `doc(path).get()/.set()` interface the existing logic expects. This keeps the merge code unchanged.
- Keep these behaviours:
  - localStorage stays the first store.
  - Writes are debounced.
  - Pull on visibility change.
  - Retry on failure.
  - On first sign-in on a device that already has local progress, merge (do not overwrite).
- Add `firestore.rules`: a user may read and write only `users/{uid}/**` where `request.auth.uid == uid`, and everything else is denied.

### 4. Audio
- Use browser `speechSynthesis` only, and remove the claude tts fallback.
- Keep the voice picking and the Windows hint.
- Add hints for other platforms:
  - Android: Google TTS, Chinese language pack.
  - iOS: Settings → Accessibility → Spoken Content → Voices → Chinese.
- Pick the hint text from the user agent.

### 5. New feature: "Khôi phục nhanh" (quick restore)
The learner once knew HSK 1–4 and has forgotten part of it. They need a fast way to mark words they still know, so those words don't sit in the "new words" queue.

- **Entry point:** a button on the learn tab, under the level progress bars: "Khôi phục nhanh: đánh dấu từ còn nhớ". It opens a restore view for one level, picked from a select.
- **Layout:** words that have no SRS card yet, shown in pages of 40.
  - Each word is a tile showing only the hanzi, large, in the `.hz` font.
  - Tapping a tile cycles through three states: unmarked, then "nhớ" (jade), then "không chắc" (amber), then back to unmarked.
  - A "Xem nghĩa" toggle reveals pinyin and the meaning under every tile, for checking.
- **Page actions:**
  - "Lưu trang này": write the marks for this page, then show the next page.
  - "Bỏ qua trang".
- **What a mark does:**
  - "nhớ" creates a card with `due = today + random integer 4..21`, `ivl = 7`, `ease = 250`, `reps = 1`, `lap = 0`, `ts = Date.now()`. These words come back for review spread over the next weeks, as a check.
  - "không chắc" creates a card with `due = today`, `ivl = 1`, `ease = 230`, `reps = 1`, `lap = 0`.
  - Unmarked words stay new.
- Marking must not count toward the daily "new words" counter.
- Show a running total, for example "Đã đánh dấu 120 từ nhớ · 30 từ không chắc".

### 6. PWA
- `manifest.webmanifest`:
  - name "Ôn chữ Hán HSK", short_name "Ôn chữ Hán"
  - theme colour `#c8321f`, background `#ffffff`
  - `display: standalone`, `start_url: "./"`, `scope: "./"`
  - icons: a red square with a white 学 seal. Generate the PNGs with a small Node script using only built-in modules, or simply hand-write SVG and rasterise it some other dependency-free way. If you can't rasterise without dependencies, ship an SVG icon plus a note in the README.
- `sw.js`:
  - Precache the app shell.
  - Runtime cache-first for `data/` and Google Fonts.
  - Network-first for `index.html`.
  - Never cache Firebase or Google auth requests.
  - Use a versioned cache name and clean up old caches on activate.
- Register the service worker from `main.js`.
- Add an "Cài vào màn hình chính" hint in Settings: use the `beforeinstallprompt` button where available, and show the iOS instruction text otherwise.

### 7. Polish
- Keep the attribution footer. Add hsk-sentences-audio only later, not now.
- Keep `light-dark()` theming, and add a fallback for browsers that lack it.
- Keep the mobile layout at 360px width with no horizontal scroll.

## Verification you must do before finishing
- Run `node --check` on every JS file.
- Serve the folder locally, for example `npx --yes http-server -p 5173 -c-1` or `python -m http.server`, and check at least:
  - The boot sequence: there should be no console errors with `firebaseConfig = null`.
  - Data files load.
  - The service worker registers.
  - Headless checks with Playwright, if one is available. Otherwise report what you could not check.
- `README.md`, in Vietnamese:
  - What the app is.
  - How to run it locally.
  - How to fill in `firebase-config.js`.
  - How to deploy the rules.
  - How to enable GitHub Pages.
  - Data sources and their licences: complete-hsk-vocabulary MIT; CVDICT CC BY-SA; Hán Việt open dictionary.

## Rules
- Do not commit or push. Leave the changes in the working tree for review.
- Do not invent Firebase project values.
- No analytics, trackers or external scripts beyond Google Fonts and the Firebase SDK.
- At the end, print a short summary covering the files created, anything not done, and anything you are unsure about.
