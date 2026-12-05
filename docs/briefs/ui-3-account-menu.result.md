# UI-3 result: account menu

Implemented without committing. Existing UI-1/UI-2 and practice changes were preserved.

## What changed

- Replaced the loose header sync controls and gear with one account button and an anchored dropdown. Removed the old account block from Cài đặt.
- Signed-in users see their name and 32px avatar; missing or failed photos use the first letter of the name, with email/name fallbacks. Images use `referrerpolicy="no-referrer"`. Signed-out users see the person icon and “Khách”. Names hide below 600px.
- The dropdown contains identity/email, the existing sync status, Google sign-in, disabled “Cập nhật hồ sơ” with “Sắp có”, Cài đặt, and sign-out as appropriate. With Firebase disabled, it contains only local storage status and Cài đặt.
- Both sync dots follow `setSync`: local, busy, or ok. Authentication and popup/mobile redirect fallback remain in `sync.js`.
- Menu interaction lives in `js/account-menu.js`: outside click, Escape with focus return, close after selection, normal Tab traversal, and Arrow/Home/End navigation. Choosing Cài đặt opens the settings view; the account button stays visibly active there, including direct hashes and history navigation.
- Home uses and observes `#account-button[data-signed-in]`. Its sign-in nudge still clicks `#sign-in`.
- Added the module to the service worker shell and bumped the app cache to v7. No build step or app runtime dependencies were added. Bottom navigation was preserved.

## Validation performed

- `node --check` passed for `js/account-menu.js`, `js/main.js`, `js/sync.js`, `js/views/home.js`, `js/cache.js`, `sw.js`, and `tools/check-account-menu.mjs`.
- `git diff --check` passed.
- Reference audit: no `open-settings`, old `id="account"`, or exact `$('#account')` references remain in app code. `#account-*` selectors intentionally refer to the new menu. `#sync` and `syncTx` intentionally remain inside it and are updated by `setSync`.
- Headless Chrome regression checks passed with mocked Firebase modules: signed-out/signed-in rendering, loaded/broken/missing avatar, email fallback, home nudge removal/restoration, sign-in/sign-out, blocked-popup and mobile redirect fallback, busy-to-ok sync, keyboard/outside dismissal, item selection, settings active state, back/forward/direct hash, 360px layout, dark theme, and Firebase-off settings access. No page errors occurred.
- Visually reviewed screenshots for the light 360px guest menu, light 360px busy signed-in menu, and dark desktop menu. Screenshots are regenerated under ignored `tools/.cache/ui-3-account-menu/`.

Regression runner (requires Playwright and Chrome as test tools):

```powershell
node tools/check-account-menu.mjs "D:/Codex Workspace/tools/playwright-cli/node_modules/@playwright/cli/node_modules/playwright/index.mjs"
```

If Playwright is installed in the normal Node resolution path, `node tools/check-account-menu.mjs` also works.

## What Claude must check in a browser

Use both light and dark themes, desktop and a 360px phone viewport. The automated auth checks use mocks; the checks below cover the real Google/Firebase integration.

| State | Browser checks |
| --- | --- |
| Signed out | Header shows the person icon and “Khách”; phone shows only the icon beside the brand on one row. Open the menu: “Chưa đăng nhập”, local status, primary Google sign-in, disabled profile action with “Sắp có”, and Cài đặt. Sign-in works from both the menu and the home nudge; verify a blocked popup and a real phone redirect. Confirm Escape returns focus, outside click dismisses, Tab skips the disabled action, and arrow keys move through actions. |
| Signed in | Real Google photo, name and email appear; check an account without a photo and block its photo URL to confirm initial fallback. Long names/emails wrap or truncate without overflowing. Home sign-in nudge disappears. “Đã đồng bộ” appears with both green dots after sync. Sign-out closes the menu, restores the guest icon/actions, and restores the home nudge. Verify account-scoped progress still switches as before. |
| Busy sync | Throttle the network, sign in or make a learning change, and open the menu. “Đang đồng bộ…” or “Đang lưu…” and both amber pulsing dots should agree. Wait for completion: both turn green with “Đã đồng bộ”. Going offline should show the existing local/error text and local dots. Check reduced-motion mode suppresses pulsing. |
| Firebase off | In a disposable test copy, set `firebaseConfig` to null. Menu contains only “Chỉ lưu trên máy này” and Cài đặt. Settings must still open. |
| Navigation / installed app | Choosing Cài đặt closes the menu and highlights the account button. Back/forward and direct `#cai-dat` work. Bottom tabs remain usable and unchanged. After the service worker updates, reload the installed app offline and confirm the new menu module is available. |

Real Google OAuth, actual Firebase writes, physical-phone redirect, and installed-PWA offline behavior were not exercised by the mocked browser runner.
