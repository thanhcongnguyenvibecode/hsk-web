# Brief: Phase 2b: Vietnamese translations for the HSK 2.0 level 5–6 example sentences

You are working in `D:\Claude Workspace\hsk-web` (git repo, branch `main`). Phase 2 is done and live; read `docs/briefs/phase-2.md` for background.
- `tools/build-sentences.mjs` builds `data/sentences/hsk2/{level}.json` from `tools/.cache/sentences-v1.2.2.json` and merges Vietnamese from `data/sentences/vi-src/*.json` (`{ "<id>": "<vietnamese>" }`).
- Every sentence used by HSK 2.0 levels 1–4 is translated, plus one level 5 batch. The rest of levels 5–6 still fall back to English.

## Task
Translate **every remaining sentence used by HSK 2.0 levels 5 and 6** that has no Vietnamese yet, deduplicated by id.
1. Count the untranslated ids first and report the number.
2. Work in batches of about 150–200 ids. Write them to new files that follow the existing naming, `data/sentences/vi-src/hsk2-L{level}-{nn}.json`, continuing the numbering. Do not rewrite existing batch files.
3. Translate from the **Chinese**, using the English only as a check. Many of these sentences come from the HSK 7–9 band and are long or formal, so read them carefully.
4. Style, same as the existing batches (read two of them first to match the tone):
   - Natural, everyday Vietnamese that a native speaker would actually say, concise rather than word-for-word.
   - Use "tôi/bạn" by default, and match the tone of the Chinese.
   - Keep the register: formal or literary Chinese gets neutral, written Vietnamese; it should never become slang.
   - Keep idioms (成语) natural. Prefer a Vietnamese equivalent idiom when there is a close one, otherwise translate the meaning plainly.
   - No pinyin or Chinese characters in the output.
   - Keep proper names in their usual Vietnamese form (北京 → Bắc Kinh).
5. Every batch file must be valid JSON when you finish writing it. Never leave a batch half-written.
6. After all batches are done, re-run `node tools/build-sentences.mjs` twice and confirm the output is byte-identical.

If you cannot finish everything in one run, stop at a clean batch boundary. Report exactly which levels and how many ids remain.

## Verification
- Parse every file in `data/sentences/vi-src/` and `data/sentences/hsk2/`.
- Report the per-level counts: sentences, and how many of them have `vi`, for levels 1–6.
- Check for leftovers. No `vi` value may contain Han characters (`/\p{Script=Han}/u`), the substring "(EN)", or an empty string. Fix any you find.
- Print 20 random new translations next to their Chinese for spot-checking. Include at least 8 drawn from `hsk_level` 7.

## Rules
- Only add files in `data/sentences/vi-src/` and regenerate `data/sentences/hsk2/*.json`.
- Do not touch any JS, CSS, HTML or the SW.
- Do not bump `DATA_VERSION`; the reviewer will do it.
- Do not commit or push.
- End with a short summary: counts, files added, anything left, and any sentences whose meaning you were unsure about (list their ids).
