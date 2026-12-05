# Brief UI-3: account area with a dropdown in the header

You are working in `D:\Claude Workspace\hsk-web`, a git repo on branch `main`. Do not commit.
- Plain ES modules, no build step, no npm runtime dependencies. All UI text is Vietnamese.
- Briefs UI-1 and UI-2 may have just changed `index.html` and `css/app.css`. Build on the current files.

## The user's request
They want an account area in the header that shows their name and avatar. Clicking it opens a dropdown with:
- the sync status;
- buttons such as "update profile". That feature is not built yet: show it disabled with a "Sắp có" tag;
- a Cài đặt button.

The sync line ("Đã đồng bộ"…) and the gear button must no longer sit loose in the header.

## Current code
- **`index.html` header `.top .row`:**
  - the brand;
  - `div.sync#sync`, which holds a status dot, `#syncTx` and the `#sign-in` button;
  - the gear button `#open-settings`.
- **`#v-set`:** contains `#account`, hidden when signed out, with `#account-name` and `#sign-out`.
- **`js/sync.js` `initSync`:**
  - sets `#sign-in`.hidden, `#account`.hidden and `#account-name`;
  - calls `setSync(state, text)`, which writes the `#sync` class (`ok`/`busy`) and `#syncTx`;
  - the Firebase `user` object has `displayName`, `email` and `photoURL`.
- **`js/main.js`:**
  - the gear toggles between `set` and `home`;
  - `showTab` sets `aria-pressed` on `#open-settings`.
- **`js/views/home.js`:**
  - detects sign-in with `!$('#account').hidden`;
  - uses a MutationObserver on `#account`'s `hidden` attribute to re-render its sign-in nudge.
- **Firebase off:** when `firebaseConfig` is null, sync never loads. The header must still give a way into Cài đặt.

## What to build
1. **Header:** brand on the left. On the right, a single account button `#account-button` with `aria-haspopup="menu"`, `aria-expanded` and `aria-controls`.
   - **Signed in:** the Google avatar (`photoURL`) as a 32px circle, plus the name.
     - The name is hidden under 600px, leaving only the avatar.
     - If there is no photo, or it fails to load, show a circle with the first letter of the name.
     - Add `referrerpolicy="no-referrer"` on the img; Google avatars often fail without it.
   - **Signed out:** a generic person icon with "Khách". Under 600px, show the icon only.
   - A small sync dot on the avatar shows the state: ok, busy, or local only.
2. **Dropdown `#account-menu`:** a popover panel anchored to the button.
   - Closes on outside click, on Esc (which returns focus to the button), and after choosing an item.
   - Keyboard: Tab works through it; arrow keys are nice to have.
   - It must stay fully on screen at 360px width.

   Contents, top to bottom:
   - **Signed in:** avatar, name and email.
   - **Signed out:** "Chưa đăng nhập".
   - **Sync status line:** the same text `setSync` produces now, with the dot.
   - **Signed out:** a primary "Đăng nhập Google" button that keeps the current sign-in logic, including the popup-blocked or mobile fall back to redirect.
   - **"Cập nhật hồ sơ":** disabled, with a "Sắp có" tag.
   - **"Cài đặt":** opens the `set` view.
   - **Signed in:** "Đăng xuất", which keeps the current sign-out logic.
   - **Firebase off:** keep only the "Chỉ lưu trên máy này" status line and Cài đặt.
3. **Remove the old controls.**
   - Remove the loose header sync line, the gear button and the `#account` block in Cài đặt.
   - In `main.js`, replace the gear and `aria-pressed` handling: opening Cài đặt comes from the menu. In `showTab`, give the account button a visible "active" state while the `set` view is shown.
   - Back and forward navigation and the `#cai-dat` hash must still work.
4. **Signed-in signal for `home.js`.**
   - Keep a reliable signed-in signal: either a `data-signed-in` attribute on the account button, or a small exported getter or event from `sync.js`.
   - Update `home.js` to use it, including the re-render when it flips.
   - The home sign-in nudge button must still start sign-in. It currently clicks `#sign-in`, so keep that id on the menu's sign-in button or expose a function.
5. **Mobile:**
   - The header row stays one line under 600px: brand and avatar.
   - The bottom tab bar is unchanged.
6. **Style:** match the current look. The header is red; the dropdown is a card in the app's colours (`var(--card)`, `var(--line)`, light and dark themes) with a shadow.

## Check before finishing
- `node --check` passes on touched JS.
- Grep for any remaining reference to `open-settings`, `#account`, `#sync` or `syncTx` and make sure each is intended.
- Write `docs/briefs/ui-3-account-menu.result.md` covering:
  - what changed;
  - what Claude must check in a browser for each state: signed out, signed in, and the busy sync state.
