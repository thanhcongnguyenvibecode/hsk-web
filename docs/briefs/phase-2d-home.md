# Brief: Phase 2d: a "Tổng quan" (home / overview) tab as the landing page

You are working in `D:\Claude Workspace\hsk-web` (git repo, branch `main`).
- Read `PLAN.md` and the briefs in `docs/briefs/` for context. Phases 1, 2, 2c (tap a word, Sổ từ) and 3 (grammar) have landed. Build on the current code.
- All UI text is Vietnamese. Keep the code style: plain ES modules, no build step, no npm runtime dependencies.

## Why
Today the app opens on "Học hôm nay". The learner wants to open the app and see at a glance what is waiting for them today and how they are doing, and then start with one tap. This is a calm overview. No gamification beyond the existing streak: no XP, badges or confetti.

## Deliverables

### 1. Navigation
- Add a new first tab, **"Tổng quan"**. The app always opens on it, including after reload and PWA launch.
- Keep deep links working if any exist. Support `#tong-quan`, `#hoc`, `#ngu-phap`, `#luyen-cau` and `#tu-dien` hashes, so a tab can be bookmarked and the browser back button moves between tabs.
- Settings move out of the tab bar into a gear button in the header, which opens the same settings view. This keeps the tab bar to 5 entries: Tổng quan · Học từ · Ngữ pháp · Luyện câu · Từ điển.
- On widths below 600px, the tabs become a fixed bottom navigation bar.
  - Each entry has a small inline SVG icon and a short label.
  - Respect `env(safe-area-inset-bottom)`.
  - Make sure no content is hidden behind the bar.
  - Keep the 360px layout free of horizontal scroll.

### 2. The overview content (top to bottom)
1. **Greeting line:**
   - The date in Vietnamese, for example "Thứ Năm, 4/12".
   - The streak, for example "🔥 12 ngày liên tiếp", or "Bắt đầu chuỗi mới hôm nay" when it is 0.
   - Reuse the existing streak logic. Do not invent a new one.
2. **"Hôm nay" card**, the main block. Show these numbers:

   | Area | Numbers |
   |---|---|
   | Từ vựng | cần ôn, từ mới còn lại hôm nay, đã làm hôm nay |
   | Ngữ pháp | cần ôn, điểm mới còn lại hôm nay |
   | Sổ từ | cần ôn |

   - Each row is clickable and jumps to the matching tab or session.
   - Add one primary button **"Bắt đầu học"**. It goes to the learn tab and starts the session, but goes to the grammar review instead when only grammar is due.
   - When everything is done, show "Xong hết việc hôm nay 🎉" with a secondary "Luyện câu thêm" button.
   - Reuse the exact same counting functions as the learn and grammar tabs, so the numbers always match. Refactor them into shared functions if needed.
3. **Last 30 days**:
   - A compact activity strip or heatmap with one square per day, intensity by items done that day, today on the right.
   - Use the existing per-day data in `meta.days`. Read how it is recorded.
   - Below it, show the totals for the last 7 days ("7 ngày qua: 214 lượt ôn · 18 từ mới"), using only what the data really contains.
   - Add a tooltip or `title` on each square with the date and count.
4. **Tiến độ HSK**:
   - Move the level progress bars and the "Khôi phục nhanh" button here from the learn tab.
   - The learn tab keeps only a one-line summary with a link.
   - Add a grammar progress line per level ("Ngữ pháp HSK 1: 12/49 điểm"), using the same definition of learned as the grammar tab.
5. **Account and sync nudge**:
   - If the user is not signed in, show a small card: "Đăng nhập Google để lưu tiến độ và học trên nhiều máy", with the sign-in button.
   - If they are signed in, show nothing extra; the header already shows the sync state.
6. **Install nudge**:
   - If the app is not installed (not `display-mode: standalone`) and an install prompt or iOS hint is available, show a dismissible small card "Cài lên màn hình chính".
   - Remember the dismissal locally.

### 3. Behaviour details
- **Updating:** the overview re-renders when shown, and on sync updates (`onUpdate`) and account change. A card graded in another tab must be reflected when you come back.
- **Loading:**
  - The overview must not force-load all word levels.
  - The counts already work from cards plus the enabled levels.
  - If a count really needs level data that is not loaded, show a small skeleton and load it lazily. Never block the first paint.
- **Accessibility:** use real headings, buttons rather than divs for clickable rows, and visible focus.
- **Keyboard:** number keys must not trigger study actions while on the overview.

### 4. Plumbing
- Bump `CACHE_NAME` and add new JS files to the SW shell list.
- Update the README feature list.

## Verification you must do before finishing
- Run `node --check` on all JS.
- Serve with `python -m http.server 5173 --bind 127.0.0.1 --directory "D:\Claude Workspace"` and test headless:
  - The app opens on Tổng quan.
  - The numbers match the learn and grammar tabs before and after grading a few cards.
  - The rows and the primary button navigate correctly.
  - Hash navigation and the back button work.
  - The settings gear works.
  - The bottom nav at 360px and 390px has no horizontal scroll and hides no content.
  - Desktop width is unchanged in feel.
  - Offline reload works.
  - No console errors.
- Take screenshots at 390px and 1280px and save them in `docs/screenshots/` for review.

## Rules
- Do not commit or push.
- Do not touch `js/firebase-config.js` or `firestore.rules`.
- Do not change the shape of the synced documents.
- At the end, print a short summary covering:
  - files created or changed
  - anything not done
  - anything you are unsure about
