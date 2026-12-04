# Brief: Phase 3: grammar points with Vietnamese explanations and spaced review

You are working in `D:\Claude Workspace\hsk-web` (git repo, branch `main`, deployed to `https://thanhcongnguyenvibecode.github.io/hsk-web/`).
- Read `PLAN.md`, `docs/briefs/phase-1.md` and `docs/briefs/phase-2.md` for context.
- All UI text is Vietnamese. Keep the code style: plain ES modules, no build step, no npm runtime dependencies.

**Another job is running in this working tree at the same time.** It only adds `data/sentences/vi-src/*.json` and regenerates `data/sentences/hsk2/*.json`.
- Do not touch, revert or reformat those files.
- Ignore them in `git status`.
- Do not run `tools/build-sentences.mjs`.

## Learner context
The learner once reached old-HSK 4, then forgot a lot. They want to get grammar back **gradually**, through example sentences, with spaced review like the words. The content should cover everyday Chinese, not academic linguistics.

## Source data (already downloaded, gitignored; do not fetch it again)
- `tools/.cache/grammar_points.json`: an array of the 413 official grammar points of GF0025-2021 (HSK 3.0), levels 1–6.
  - Fields: `id` (for example `"1-09"`), `level`, `cat`, `sub`, `label`, `label_full`, `pattern` (a JS-compatible regex or null), `exclude`, and `examples` (official Chinese sentences, without pinyin).
- `tools/.cache/grammar_i18n_en.json`: `{note, categories, points: {id: {label, full}}}`, English teaching labels for the points.
- `tools/.cache/sentences-v1.2.2.json`: the sentence dataset from Phase 2. Records have `grammar_tags` (point ids) for the 70 points that have detection rules, plus `chinese`, `pinyin`, `tokens`, `translation.en`, `hsk_level` and audio.
- Existing Vietnamese translations are in `data/sentences/vi-src/*.json` (`{id: vi}`). Read them, but do not modify them.

Licence: the dataset is CC BY-SA 4.0. Check `tools/.cache/ATTRIBUTION.md` for how `data/grammar_points.json` is licensed, and state it in the README. The Vietnamese grammar content you write is ours, but derived from the official list, so ship it under CC BY-SA 4.0 as well.

## Scope
Cover the official points of **levels 1–4**: 276 points. Leave levels 5–6 for later, and keep the format ready for them.

## Deliverables

### 1. Grammar content: `data/grammar/hsk3/{level}.json`, levels 1–4
You write this content yourself, in Vietnamese. For each point, include:
- `id` and `level` (from the source)
- `cat`, a Vietnamese category name. Map the Chinese categories to short Vietnamese terms, for example:
  - 词类 → Từ loại
  - 短语 → Cụm từ
  - 句子成分 → Thành phần câu
  - 句子的类型 → Loại câu
  - 特殊表达 → Cách diễn đạt đặc biệt
  - Use similar short terms for the rest.
- `title`: a short Vietnamese name the learner can scan, for example "Phó từ chỉ mức độ: 很, 非常, 太, 真, 最". Keep the Chinese forms inside.
- `formula`: the structure, for example "Chủ ngữ + 很/非常 + tính từ". Use Vietnamese slot names. Write "—" if a formula makes no sense for the point.
- `explain`: 1–3 short sentences in plain Vietnamese. Say what it does, when to use it, and the common mistake or contrast if there is a well-known one (for example 不 vs 没, 二 vs 两, 的/得/地).
  - No jargon beyond basic terms like chủ ngữ, động từ, tính từ, bổ ngữ.
  - Where it really helps, compare with Vietnamese (for example, the Chinese adverb comes before the verb, and so does Vietnamese "rất").
- `examples`: 2–4 examples, each `{zh, py, vi, sid?, hl}`.
  - **Prefer real dataset sentences** (`sid` = the dataset id; you get audio for free). Use them when:
    - they carry the point's tag, or
    - they match the point's `pattern`, minus `exclude`, and you have checked that the sentence really uses the grammar point and not just the characters.
  - Prefer level ≤ the point's level, short sentences, and sentences that already have a Vietnamese translation; reuse that translation.
  - Otherwise use the official `examples`. Write the pinyin yourself (tone marks, spaces between words, as in the dataset) and translate them. Leave out `sid` (these play through browser TTS).
  - `hl` is the exact substring (or substrings, as an array) of `zh` to highlight as the grammar marker.
- `marker` (optional): a short Chinese string that is the "answer" for a fill-in exercise, for example `了`, `把`, `比`. Only set it when blanking it out leaves a clear, single-answer exercise.

Also:
- Write `data/grammar/hsk3/index.json` with level → `[{id, title, cat}]`, so the list loads without fetching every level.
- Write `tools/build-grammar.mjs` (Node, built-ins only) if it helps you assemble or validate the files. At minimum it must be a **validator**. It checks that:
  - every point id from the source for levels 1–4 is present exactly once
  - every `hl` occurs in its `zh`
  - every `sid` exists in the dataset and its `zh` equals the dataset `chinese`
  - no `vi` or `explain` contains "(EN)"
  - pinyin is non-empty
- Run the validator.

**Quality matters more than speed.** The learner will trust these explanations. If you are unsure about a point, write the safe, common explanation and list the id in your final report.

### 2. SRS for grammar points
- Treat each point as a card, with the same card tuple and SRS maths as the words: `[due, ivl, ease, reps, lap, ts]`.
- Keep grammar cards in a separate map from the word cards, keyed by point id. Persist it in the same localStorage blob, per account, under a new field.
- Sync it as a new Firestore document `users/{uid}/srs/G` with shape `{ cards: {...} }`.
  - Use the same merge rules as the word shards: newer `ts` wins per card.
  - Extend `KEYS`, `pull`, `flush` and the dirty tracking to handle `G`.
  - The existing `firestore.rules` already allow `users/{uid}/**`, so do not edit the rules.
  - Old clients that do not know `G` must keep working; they simply ignore it.
- Daily limits:
  - Add a setting "Điểm ngữ pháp mới mỗi ngày", default 3, range 0–10.
  - Due grammar reviews have no separate cap.
  - These counts are separate from the word counters.

### 3. New tab "Ngữ pháp"
**Top of the tab:**
- Show the counts "N điểm cần ôn · M điểm mới hôm nay".
- Add a primary button "Bắt đầu ôn".

**List view:**
- Show points grouped by level, then category. Each row shows the title and a status dot (new / learning / known), using the same visual language as words.
- Add a filter by level (1–4) and a search box that matches the title, Chinese forms and the formula, accent-insensitive.
- Tapping a row opens the detail view.

**Detail view:**
- Show the title, formula, explanation, and examples, with the highlight, pinyin, Vietnamese, and play buttons:
  - With `sid`: the existing ▶ / 🐢 sentence audio.
  - Without `sid`: a ▶ that uses the existing browser speech `speak()`.
- Add a button "Học điểm này", which creates a card now (`due = today`, the normal new-card start), and a button "Đã biết" (`due = today + random 7..21`, `ivl = 10`, `ease = 250`, `reps = 1`). Neither counts toward the daily new limit, because the learner chose them.
- If a card exists, show its next due date instead.

**Quick restore for grammar:**
- In the list, add a "Đánh dấu nhanh" mode for one level. Tapping a row cycles through unmarked → "Đã biết" → "Chưa chắc", and then you save the marks.
- Use the same semantics as the word quick restore. "Chưa chắc" means `due = today`, `ivl = 1`, `ease = 230`, `reps = 1`.

**Review session:**
- Build the queue as due cards first, then up to the daily number of new points, taken in official order (level, then id).
- The exercise is chosen per card from what the point supports:
  1. **Nhận diện** (always available):
     - Front: one example sentence (rotate through the examples across reviews), with the `hl` highlighted, plus its Vietnamese meaning hidden. Ask "Cấu trúc này dùng để làm gì?"
     - Flip: show the title, formula, explanation and the Vietnamese meaning, then the 4 grade buttons (same labels, keys and maths as words).
     - Audio follows the same rules as the detail view.
  2. **Điền vào chỗ trống** (only if `marker` is set and the chosen example contains it):
     - Show the sentence with the marker blanked, plus the Vietnamese meaning.
     - Offer 4 options: the marker plus 3 markers from other points of the same or a lower level. Avoid options that would also be grammatical, as best you can.
     - Grade automatically: correct = "Nhớ", wrong = "Chưa biết". Then show the explanation and a "Tiếp" button.
  3. **Sắp xếp câu** (only for examples with `sid` and 3–9 tokens):
     - Same mechanics as the Phase 2 ordering exercise, with the same grading rule as fill-in.
- Use exercise type 2 or 3 for about half of the reviews of cards with `reps >= 2`, and type 1 otherwise.
- Keyboard: Space flips, 1–4 grades or picks, Enter means next, E plays the audio.
- Keep it usable at 360 px.

**Learn tab:** add a small line under the word stats, "Ngữ pháp: N cần ôn", which links to the grammar tab.

### 4. Plumbing
- Bump `DATA_VERSION` to `'3'` and bump `CACHE_NAME`.
- Add the new JS files to the SW shell list.
- Lazy-load the grammar level files, and only load them when the grammar tab or the counts need them.
  - The counts on boot must not fetch all levels: grammar cards hold ids, so you can count due cards without content.
  - For "new today", you need the index only.
- Backup and import in Settings must include the grammar cards, and stay backwards compatible with old backup files.
- In the footer and the README, add the grammar source attribution (GF0025-2021 grammar list via hsk-sentences-audio) and the licence.

## Verification you must do before finishing
- Run `node --check` on all JS, and run the grammar validator.
- Serve with `python -m http.server 5173 --bind 127.0.0.1 --directory "D:\Claude Workspace"` and test `http://localhost:5173/hsk-web/` headless if available:
  - No console errors.
  - List, filter and search work, and the detail view plays audio. Live CDN may be blocked; if so, say so.
  - "Học điểm này", "Đã biết" and quick marks create the right cards.
  - A review session runs all three exercise types.
  - Grading updates the cards and marks `G` dirty.
  - Backup and import round-trip the grammar cards.
  - 360 px, with no horizontal scroll.
  - Offline reload.
  - **Sync with a mocked Firestore:** `G` is pulled and merged, and a local-only grammar card gets flushed.
- Print 6 complete points as a sample for review, chosen at random from different levels and categories (title, formula, explain, examples).

## Rules
- Do not commit or push.
- Do not touch `js/firebase-config.js`, `firestore.rules`, or the files owned by the other job (see the top).
- Do not change the shape of the existing synced documents (`meta`, `L1`–`L6`).
- At the end, print a short summary covering:
  - files created or changed
  - the per-level point counts
  - how many examples have `sid` versus self-written pinyin
  - point ids you were unsure about
  - anything not done
