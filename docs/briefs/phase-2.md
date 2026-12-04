# Brief: Phase 2: example sentences, sentence audio and three listening/sentence exercises

You are working in `D:\Claude Workspace\hsk-web` (git repo, branch `main`, deployed to `https://thanhcongnguyenvibecode.github.io/hsk-web/`).
- Read `PLAN.md` for context. All UI text is Vietnamese.
- Phase 1 is live and working, including Firebase sync. Do not break it.
- Keep the existing code style: plain ES modules, no build step, no npm runtime dependencies.

## Learner context that drives the design
The learner once reached old-HSK 4, then forgot many characters and words. They cannot follow complex listening.
- The goal is **learning words in sentences with real audio**, and training the ear.
- Avoid gamification: no XP, no badges, no streak pressure beyond what exists.

## Source data (already downloaded, do not fetch it again)
`tools/.cache/sentences-v1.2.2.json` is release v1.2.2 of `no7z/hsk-sentences-audio`. It is gitignored, and you should add `tools/.cache/` to `.gitignore` if it is missing.
- It is an array of 9,931 records. Fields used:
  - `id`, `hsk_level` (HSK **3.0** level 1–6, with 7 meaning the 7–9 band)
  - `chinese`, `pinyin`, `translation.en`
  - `tokens[] {word, pinyin, gloss_en}`. For levels 1–6, the tokens concatenate exactly to the sentence minus punctuation; verify this for the records you use.
  - `audio.normal`, `audio.slow`
- Licence: dataset CC BY-SA 4.0. The audio is synthetic (CosyVoice2, single female voice).
- **Audio is not copied into this repo.** Play it from jsDelivr pinned to the tag:
  `https://cdn.jsdelivr.net/gh/no7z/hsk-sentences-audio@v1.2.2/dist/` + `audio.normal` or `audio.slow`.
  This was verified: 200, `audio/mpeg`, about 15 KB, CORS-enabled.

Our word list is HSK **2.0**: `data/hsk2/{1..6}.json`, with tuples `[hanzi, pinyin, level, vietnamese, hanViet]`. The levels do not map 1:1 to HSK 3.0, so match on the word itself.

Measured coverage, where a word appears as a token in some sentence:

| HSK 2.0 level | Words with an example |
|---|---|
| L1–L4 | about 98% |
| L5 | about 97% (includes the 7–9 band) |
| L6 | about 85%, mostly from the 7–9 band |

## Deliverables

### 1. Build script `tools/build-sentences.mjs` (Node, built-ins only)
For each of our words, pick **up to 2** example sentences:
- **Exact token match** (`tokens[].word === hanzi`) beats a substring match. Use a substring match only if no token match exists.
- Prefer records with `hsk_level` 1–6 over 7.
- Then prefer a lower `hsk_level`, then fewer characters.
- Prefer 2 distinct sentences, and spread them so the same sentence is not the example for too many words. A sentence may be reused, but rank sentences already used 3+ times lower.

Output one file per HSK 2.0 level, `data/sentences/hsk2/{level}.json`, containing only the sentences that level's words need.
- Use a compact format you design, documented in a comment at the top of the script. It must contain, per sentence:
  - id, chinese, pinyin, token words and token pinyin (no English glosses)
  - en, vi (or null), and `hsk_level`
- Also include a word → [sentence ids] map.
- The audio path is derivable from the id; check that holds for every record, otherwise store it.

Vietnamese translations live in source files `data/sentences/vi-src/*.json` (`{ "<id>": "<vietnamese>" }`) and are merged in by the script. Make the script idempotent and deterministic (stable output for unchanged input), then run it and commit nothing.

### 2. Vietnamese translations (you write them)
Translate into natural, everyday Vietnamese the sentences used by **HSK 2.0 levels 1–4**, deduplicated.
- First count them and report the number.
- Work in batches of about 150–200, writing `data/sentences/vi-src/hsk2-L{level}-{nn}.json`.
- Translate from the **Chinese**, using the English only as a check.
- Keep it short and colloquial, the way a Vietnamese person would really say it. Use "tôi/bạn" by default, and match the tone of the Chinese.
- No pinyin or Chinese in the output.
- Levels 5–6 are NOT required in this run. The app falls back to English, labelled "(EN)", when `vi` is null. If you have capacity left after everything else is done and verified, continue with L5, but never leave a batch file half-written or invalid.

### 3. Sentence audio module
Extend `js/audio.js`, or add `js/sentence-audio.js`.
- `playSentence(id, {slow})`: fetch the MP3 with `fetch(url, {mode:'cors'})`, turn it into a blob object URL, and play it via one shared `Audio` element. Stop any playback (speech or audio) before starting.
- Handle failure gracefully: show a small toast "Không tải được âm thanh". Never throw into the UI.
- In `sw.js`, add a separate cache for audio (for example `hsk-audio-v1`).
  - Make it cache-first for `cdn.jsdelivr.net/gh/no7z/hsk-sentences-audio@v1.2.2/` and only store `response.ok` (CORS) responses.
  - Cap it at about 400 entries by deleting the oldest when exceeded.
  - Make sure the activate cleanup does not delete this cache.

### 4. Examples on the learn card
After the answer is revealed in any learn mode, show up to 2 example sentences under the word. For each:
- the hanzi with the target word highlighted
- the pinyin
- vi, or en with "(EN)"
- two buttons: ▶ (normal) and 🐢 (slow)

Controls:
- Add a keyboard shortcut: `E` plays the first example (normal), `Shift+E` plays it slow. Add them to any shortcut help that exists.
- Add a setting "Tự phát câu ví dụ khi lật thẻ" (default off).

Behaviour:
- Lazy-load `data/sentences/hsk2/{level}.json` for a level the first time it is needed.
- If a word has no example, show nothing. Do not show an error.
- The dictionary entry, when expanded or opened, also shows the examples, with the same play buttons.

### 5. New tab "Luyện câu" (sentence practice)
A session is 10 items, with the three types mixed.

**Item pool:**
- Use words the learner already has an SRS card for, within the enabled levels, preferring cards with lower ease or recent lapses.
- If fewer than 10 such words have examples, fill the rest from enabled-level words.
- Never repeat a sentence within a session.

**The three types:**

1. **Nghe chọn nghĩa** (listen and choose the meaning)
   - Auto-play the normal audio and show no text.
   - Offer 4 Vietnamese meanings: the correct one plus 3 distractors from other sentences of similar `hsk_level`. Use en when vi is null, and only mix vi with vi and en with en.
   - Provide replay buttons (normal and slow).
   - After the answer, reveal hanzi, pinyin and meaning.
2. **Sắp xếp câu** (put the sentence in order)
   - Show the meaning (vi or en) and the tokens shuffled as chips (not the original order). Tap to append, and tap a placed chip to return it.
   - Correct when the joined tokens equal the sentence without punctuation.
   - Only use sentences with 3–9 tokens.
   - Afterwards, play the audio.
3. **Điền từ** (fill in the word)
   - Show the sentence with the target word replaced by a blank, plus the meaning.
   - Offer 4 options: the target plus 3 words of the same HSK 2.0 level and the same character length that do not appear in the sentence.
   - Afterwards, show the full sentence and play the audio.

**Controls:**
- Keys `1`–`4` pick an option.
- `Space` replays the audio.
- `Enter` means check or next.
- Make it usable at 360 px width.

**End of session:**
- Show the score and the list of missed sentences, each with play buttons.
- Add a button "Đưa các từ sai vào ôn hôm nay":
  - For each missed word that has a card, set `due = today` and update `ts`, without counting a lapse.
  - Without a card, create one like "không chắc" in quick restore, and do not count it toward the daily new limit.
  - Mark the shards dirty so it syncs.

Practice must **not otherwise change SRS state**. Do not change the shape of synced documents. If you want a practice counter, keep it local only (a separate localStorage key, per account).

### 6. Caching and versioning
`data/` is cache-first in the SW, so updated data files would be served stale forever. Fix this:
- Add a `DATA_VERSION` constant, for example in `js/cache.js`, and append `?v=DATA_VERSION` to every data fetch (words and sentences).
- Bump `CACHE_NAME`.
- Add the new JS files to the SW shell list.

### 7. Docs and attribution
- In the footer and the README, add hsk-sentences-audio (CC BY-SA 4.0, with a link). Note that the audio is a synthetic voice ("giọng đọc tổng hợp"), and that the Vietnamese translations are derived from it under CC BY-SA 4.0.
- Update the PLAN.md licence table if needed. Do not change anything else in PLAN.md.

## Verification you must do before finishing
- Run `node --check` on all JS.
- Validate every JSON file you wrote by parsing it.
- Run the build script twice and confirm the output is identical.
- Serve `D:\Claude Workspace` with `python -m http.server 5173 --bind 127.0.0.1 --directory "D:\Claude Workspace"` and open `http://localhost:5173/hsk-web/` headless (Playwright, if available). Check:
  - No console errors on boot.
  - The learn card shows examples after reveal, and the play buttons fetch from jsDelivr. If you have no network, say so.
  - All three practice types can be completed with mouse and keys.
  - "Đưa các từ sai vào ôn hôm nay" sets due today.
  - 360 px width with no horizontal scroll.
  - An offline reload still boots.
- Print a translation sample: 15 random vi lines next to their Chinese, so the reviewer can spot-check.

## Rules
- Do not commit or push.
- No new external scripts or trackers.
- Do not touch `js/firebase-config.js` or `firestore.rules`.
- At the end, print a short summary covering:
  - files created or changed
  - sentence and translation counts per level
  - anything not done
  - anything you are unsure about
