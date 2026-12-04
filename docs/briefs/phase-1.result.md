Implemented Phase 1 and left all changes uncommitted.

- Ported the four study modes, dictionary, settings, and backups to a static Vietnamese PWA. Added quick restore, browser speech, Firebase sync, and Firestore rules.
- Split all 4,991 vocabulary entries into six level files, verified their contents and order, and removed `_from-artifact/`. Added the manifest, service worker, icons, and Vietnamese [README](/D:/Claude%20Workspace/hsk-web/README.md).
- All 16 JavaScript files passed `node --check`. Headless Playwright passed the `/hsk-web/` subpath, 360 px layout, study shortcuts, lazy loading, quick restore, and offline reload. Mocked Firebase checks passed for progress merging and failed-write retry.

`firebaseConfig` remains `null` as requested. Live Google sign-in, mobile redirects, and deployment remain unverified. The original artifact did not identify the specific Hán Việt dictionary or its license.