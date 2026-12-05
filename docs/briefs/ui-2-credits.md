# Brief UI-2: show data credits only in Cài đặt

You are working in `D:\Claude Workspace\hsk-web`, a git repo on branch `main`. Do not commit.
- Plain ES modules, no build step. All UI text is Vietnamese.
- Brief UI-1 may have just changed `index.html` and `css/app.css`. Build on the current files.

## The user's request
The footer explains where the data comes from: the word list, the meanings, the example sentences and audio, and the grammar list. It currently shows under every screen. It only needs to appear in Cài đặt.

## What to build
- Remove `<footer class="note">` from the end of `<main>` in `index.html`.
- Add its content as the last block of `#v-set`, under the heading `<h3>Nguồn dữ liệu và giấy phép</h3>`. Use the same block style as the other settings sections.
- Keep every sentence and link exactly. These are licence attributions (CC BY-SA 4.0, MIT) and must stay complete and reachable.
- Remove any CSS that only the footer used, for example `footer a{color:inherit}`, and keep the link styling readable inside the settings block.
- Mobile: the fixed bottom tab bar must not cover the last settings block. Check the existing padding-bottom on `main`.

## Check before finishing
Write `docs/briefs/ui-2-credits.result.md` with the changes.
