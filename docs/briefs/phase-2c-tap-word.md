# Brief: Phase 2c: tap any word in a sentence to see it and save it for study

You are working in `D:\Claude Workspace\hsk-web` (git repo, branch `main`).
- Read `PLAN.md` and the briefs in `docs/briefs/` (phase-1, phase-2, phase-3) for context.
- Phase 3 (the grammar tab) has just landed. Build on the current code.
- All UI text is Vietnamese. Keep the code style: plain ES modules, no build step, no npm runtime dependencies.

## The learner's problem (their words, paraphrased)
In "Luyện câu" they often pick the right answer by guessing, because some words in the sentence they did not hear clearly or do not know.

Example: 球队奏响凯歌，以三比零战胜了对手。 The words 奏响 and 凯歌 are not in our HSK 2.0 list.

They want to **tap a word in the sentence, see what it is, and save it to study**.

## Data
- Sentence files `data/sentences/hsk2/{level}.json` already contain the token words and token pinyin for every sentence. Read `tools/build-sentences.mjs` for the format.
- Our word list is `data/hsk2/{1..6}.json`, tuples `[hanzi, pinyin, level, vietnamese, hanViet]`.
- `tools/.cache/CVDICT.u8` is the CVDICT Chinese–Vietnamese dictionary (CC BY-SA 4.0, by Phong Phan, `https://github.com/ph0ngp/CVDICT`). It is in CC-CEDICT format, `Trad Simp [pin1 yin1] /nghĩa 1/nghĩa 2/`, gitignored and already downloaded.
- `tools/.cache/sentences-v1.2.2.json` has an English `gloss_en` per token.
- Measured: the sentence files use 8,550 distinct Han tokens, of which 3,995 are not in our HSK list. CVDICT covers 3,936 of those.

### 1. `tools/build-gloss.mjs` (Node, built-ins only, deterministic)
Output `data/gloss/hsk2/{level}.json`, one per sentence file. Each maps every Han token that appears in that level's sentences **and is not in our HSK word list** to `[pinyin, vi, en]`.
- `pinyin`: the token pinyin from the sentence data (tone marks).
- `vi`: from CVDICT.
  - Match on simplified form. If there are several entries, prefer the one whose numbered pinyin matches the token's reading, ignoring case and neutral-tone differences.
  - Drop entries that are only surnames, variant forms or classifier notes when a real sense exists.
  - Join at most 3 senses with "; " and cut the result to at most about 90 characters.
  - Use `null` if there is no entry.
- `en`: the dataset `gloss_en`, cut to at most about 70 characters. It is only shown when `vi` is null.

Run it twice and confirm identical output. Report the counts and the file sizes.

## Behaviour

### 2. Tappable words
Wherever a dataset sentence is shown **with its text revealed**, render it as tappable token spans while keeping the punctuation:
- the learn card examples
- the dictionary examples
- the practice view, **only after the item is answered**; before answering, nothing may leak
- the grammar examples that have `sid`

Keep the existing target-word / grammar highlight on top of the token spans. Tapped tokens get a subtle underline on hover or focus. Make them accessible: `button` or `role=button`, keyboard focusable, Enter to open.

Tapping a token opens a small popover anchored to it. On narrow screens, use a bottom sheet instead. It shows:
- The large hanzi, the pinyin, and a ▶ that speaks the word with the existing `speak()`.
- **If the word is in our HSK list:** the Vietnamese meaning, the Hán Việt, and an "HSK n" badge.
- **Otherwise:** the CVDICT meaning, or the English one labelled "(EN)", plus a "Ngoài HSK 2.0" badge.
- One action button, depending on state:
  - HSK word, no card → **"Lưu để học"**: create a card due today with the quick-restore "không chắc" values (`ivl 1`, `ease 230`, `reps 1`, `lap 0`). It does not count toward the daily new limit.
  - HSK word with a card that is not due today → **"Ôn lại hôm nay"**: set `due = today` and update `ts`, with no lapse (reuse `reviewToday` from Phase 2).
  - HSK word already due today → a disabled "Đã có trong lượt ôn hôm nay".
  - Out-of-list word → **"Lưu vào sổ từ"**, or "Đã lưu trong sổ từ" when it is already saved.
- Close the popover on outside tap or Esc. Only one popover can be open at a time.

Keyboard shortcuts of the underlying view must not fire while the popover is open, except Esc.

### 3. "Sổ từ" (personal word book) for out-of-list words
- **Storage:**
  - Keep a separate map of custom words: `hanzi → { p, v, src, ts }`. `v` is the Vietnamese meaning, or the English one with "(EN)". `src` is the sentence id it was saved from.
  - Give them SRS cards with the same tuple and maths as the word cards, kept in their own card map.
  - Persist both per account in the local blob.
- **Sync:**
  - Add a new Firestore document `users/{uid}/srs/X` with shape `{ words: {...}, cards: {...} }`.
  - Merge per entry by newer `ts` (cards use `card[5]`, words use `ts`).
  - Deleting a word must sync: use a tombstone `{ del: true, ts }` and hide tombstoned entries.
  - Extend `KEYS`, `pull`, `flush` and the dirty tracking the same way Phase 3 did for `G`. Old clients must keep working.
  - Do not change the shape of the existing documents.
- **Studying them:**
  - Custom words with due cards join the normal learn-tab review queue and use the same study modes.
  - They appear with level label "Sổ từ" and have no Hán Việt line unless one is known.
  - Saving a word does not count toward the daily new limit.
  - Make sure every place that assumes `level 1..6` (progress bars, counts, `levelOf`, shards) ignores or handles them correctly. Custom words never appear in the HSK level progress bars.
- **Viewing them:**
  - In the dictionary, add a filter chip "Sổ từ của tôi" that lists the saved words. Show the meaning, the source sentence with ▶ when known, and a delete button (with a confirm step).
  - Show the count on the chip.

### 4. Practice view: one extra nudge
After a practice item is answered, under the revealed sentence, add the small hint line "Chạm vào từ để xem nghĩa và lưu lại". Hide it after the user has used the feature 3 times; store that locally.

### 5. Plumbing
- Bump `DATA_VERSION` and `CACHE_NAME`, and add new JS files to the SW shell list.
- Lazy-load gloss files together with the sentence file of the same level.
- Backup and import must include the custom words and their cards, and stay backwards compatible.
- In the footer and the README, credit CVDICT (CC BY-SA 4.0, Phong Phan, with a link) for meanings of words outside the HSK list.
- Update the licence table in `PLAN.md`.

## Verification you must do before finishing
- Run `node --check` on all JS, and parse all JSON you wrote.
- Serve with `python -m http.server 5173 --bind 127.0.0.1 --directory "D:\Claude Workspace"` and test headless:
  - Tapping tokens shows the right popover in each place listed in section 2.
  - The practice view leaks nothing before an item is answered.
  - All four button states work.
  - Saved custom words appear in "Sổ từ của tôi" and in the review queue when due, and can be studied in every mode.
  - Delete works and syncs as a tombstone.
  - Backup and import round-trip.
  - 360 px: the bottom sheet works with no horizontal scroll.
  - No console errors.
  - With a mocked Firestore, `X` is pulled, merged and flushed, and old documents are unaffected.
- Print the popover data for 球队, 奏响 and 凯歌, and for 3 random HSK words.

## Rules
- Do not commit or push.
- Do not touch `js/firebase-config.js` or `firestore.rules`.
- At the end, print a short summary covering:
  - files created or changed
  - gloss counts
  - anything not done
  - anything you are unsure about
