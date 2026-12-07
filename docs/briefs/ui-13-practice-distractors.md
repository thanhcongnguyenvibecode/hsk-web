# Brief UI-13: Luyện câu — tricky wrong answers, harder as the learner's level rises

Repo: Easy Hanyu, static PWA, no build step, at `D:\Claude Workspace\hsk-web`. Read `CLAUDE.md` and `docs/design-system.md` first.
**Only edit `views/practice/practice.js` and create `views/practice/distractors.js`.** Do not touch `css/*.css`, `index.html`, `sw.js` (Claude adds the new file to the shell), `js/cache.js`, shared `js/*.js` or another view. Do not commit, do not bump `CACHE_NAME`. Only code; Claude reviews.

## The problem
`views/practice/practice.js` builds 10 items of three types. Two of them have multiple choice, and the wrong options are unrelated, so they are trivially eliminated:
- `listen` ("Nghe chọn nghĩa"): hear a sentence, choose its Vietnamese meaning. `listeningOptions()` takes meanings of random sentences of a similar `hskLevel`.
- `fill` ("Điền từ"): choose the missing word. Decoys are random words of the same level and same character count (`peers`).

The learner wants distractors in the spirit of HSK listening/reading papers: at lower levels mostly easy with one tricky option; at higher levels most options share words or sound alike.

## Data you have
- Sentence objects in `pool` (from `loadSentences`): `id`, `chinese`, `tokens` = `[[token, pinyinWithToneMarks], …]`, `hskLevel`, `vi`, `en`; `meaning(s)` from `js/sentences.js` gives the shown text.
- Word objects from `loadLevels` (`words`): `w` hanzi, `p` pinyin with tone marks, `l` level, `v` Vietnamese meaning.
- `S` (word SRS cards, key = word), `cfg.levels` (enabled levels), `levelOf(word)`, `levelSize(level)` from `js/data.js`.

## What to build — new module `views/practice/distractors.js` (pure functions, no DOM, importable in Node)
1. `learnerLevel(S, enabledLevels, levelOf, levelSize)` → the first enabled level (ascending) where the number of words in `S` of that level is `< levelSize(level)`; else the last enabled level. (Same rule as the pointer on Tổng quan.)
2. `nearCount(level)` → `1` for level ≤ 2, `2` for level 3, `3` for level ≥ 4. Total wrong options stay 3; the rest are filled the old way (random, nearest `hskLevel`).
3. `toneless(pinyin)`: lowercase, strip diacritics (`normalize('NFD')`, remove `\u0300-\u036f`), `ü`/`u:`→`v`, drop spaces/apostrophes.
4. `listenOptions(sentence, pool, word, near, rng = Math.random)` → `{ answer, options }` or `null` (same contract as today's `listeningOptions`). Score every other sentence in the pool:
   - contains the practised `word` as a token: +3
   - has a token with the **same toneless pinyin but different hanzi** as a token of the answer sentence: +3 (same pinyin incl. tones: +4 instead)
   - shares another token that is not a stop word (`的 了 是 我 你 他 她 它 们 我们 你们 他们 在 不 吗 呢 吧 也 都 很 和 一 个 这 那 有`), +1 each, max +2
   - shares a hanzi with a multi-character token of the answer (not already counted): +1
   - character length within ±3 of the answer: +1
   - exclude: same `chinese`, a meaning equal to the answer's (case/space-insensitive), duplicates among options, sentences with score 0 when used as "near".
   Take `near` options from the top of the ranking with some randomness (e.g. shuffle the top 8 then take), then fill to 4 the old way. Shuffle the final options.
5. `fillDecoys(answerWord, sentence, words, near, rng)` → 3 decoy hanzi strings or `null`. Candidates must be real words from `words`, never the answer, never a token/substring of `sentence.chinese`. Near candidates, by priority:
   - confusable sets (only when the answer is in a set): `在/再`, `的/得/地`, `做/作`, `那/哪`, `二/两`, `次/遍`, `就/才`, `又/再/还`, `从/离`, `以后/后来`, `认识/知道`, `一点儿/有点儿`, `会/能`, `对/向/往`;
   - same toneless pinyin as the answer (homophones), same tones first;
   - same character count and sharing a hanzi with the answer (e.g. `认识` → `认真`);
   - fill the rest with today's rule (same level & length peers).
   Keep the answer and decoys the same character count when possible.
6. `practice.js` uses these: compute the level once per session in `makeSession`, pass `near` into `makeItem`, keep everything else (types, rendering, keys, audio, `used` logic) unchanged. Keep the existing function signatures for rendering; only option generation changes.

Make functions deterministic when given an `rng`, so Claude can test them in Node with a seeded random.

## Done when
- `node --check` passes for both files; `node tools/check-practice-meta.mjs` still passes.
- A short Node snippet in the result file showing, for 3 sentences each at levels 2, 3 and 4, the generated listen options and fill decoys (load the JSON from `data/` directly).
- Write `docs/briefs/ui-13-practice-distractors.result.md` (Vietnamese, short): what changed, samples, what Claude should check.
