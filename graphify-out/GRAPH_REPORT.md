# Graph Report - EasyHanyu  (2026-12-05)

## Corpus Check
- 83 files · ~51,762 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 14 file(s) not represented in the graph (top: .css 9, (none) 3, .rules 1)

## Summary
- 549 nodes · 1333 edges · 34 communities (24 shown, 10 thin omitted)
- Extraction: 96% EXTRACTED · 4% INFERRED · 0% AMBIGUOUS · INFERRED: 48 edges (avg confidence: 0.89)
- Token cost: 320,048 input · 0 output

## Community Hubs (Navigation)
- Lưu trữ & đồng bộ (store, sync)
- Khung app, chuyển tab, menu tài khoản
- Ngữ pháp: dữ liệu & SRS
- SRS từ vựng (srs.js)
- Brief UI-1..9: Tổng quan & bố cục điện thoại
- Tải dữ liệu, cache, kính lỏng
- Câu ví dụ, âm thanh, sắp xếp câu
- Build gloss từ CVDICT
- Thành phần giao diện & markup view
- Script check-themes
- Script check-liquid-glass
- Script check-split-views
- Phase 2c/2d: chạm từ, sổ từ, Tổng quan
- R2/R3: liquid glass & theme
- Build câu ví dụ
- Build ngữ pháp
- Tổng quan dự án & người học
- Nguồn dữ liệu & giấy phép
- Phase 1 & R1: PWA, tách view
- Tách từ theo cấp (split-words)
- Phase 3: ngữ pháp HSK 3.0
- Phase 2/2b: câu & bản dịch
- Token theme & khởi động theme
- Script kiểm độ tương phản
- Script check-account-menu
- UI-6: điều hướng điểm ngữ pháp
- Quy tắc tách tệp CSS
- Tính năng đã bỏ: đánh dấu đã biết
- Đăng nhập Firebase tên miền riêng
- Chạy bản xem thử
- Phase 3 (kế hoạch)
- Phase 4: hội thoại (kế hoạch)
- Phase 5: thi thử (kế hoạch)
- README

## God Nodes (most connected - your core abstractions)
1. `$` - 45 edges
2. `esc()` - 33 edges
3. `today()` - 30 edges
4. `renderHome()` - 21 edges
5. `initSettings()` - 21 edges
6. `levelOf()` - 19 edges
7. `markDirty()` - 19 edges
8. `initGrammar()` - 19 edges
9. `render()` - 19 edges
10. `renderDict()` - 15 edges

## Surprising Connections (you probably didn't know these)
- `Bump CACHE_NAME in js/cache.js on every app change; DATA_VERSION on data change` --semantically_similar_to--> `Adding a tab procedure (view files, shell section, main.js, app.js, sw.js, CACHE_NAME)`  [INFERRED] [semantically similar]
  CLAUDE.md → docs/design-system.md
- `Data sources and licenses attribution section` --semantically_similar_to--> `Data license table`  [INFERRED] [semantically similar]
  views/settings/settings.html → PLAN.md
- `initSettings()` --indirect_call--> `levelOf()`  [INFERRED]
  views/settings/settings.js → js/data.js
- `Tab bar (home, learn, grammar, practice, dict)` --references--> `Dictionary view markup (search, level/status filters, word-book toggle, dict-table)`  [INFERRED]
  index.html → views/dict/dict.html
- `Tab bar (home, learn, grammar, practice, dict)` --references--> `Practice view markup (#practice-card)`  [INFERRED]
  index.html → views/practice/practice.html

## Import Cycles
- None detected.

## Hyperedges (group relationships)
- **Theme selection, persistence and boot** — index_theme_boot_script, views_settings_settings_theme_picker, docs_design_system_theme_persistence, docs_design_system_theme_tokens [EXTRACTED 1.00]
- **Product roadmap phases 1-5** — plan_phase1_port, plan_phase2_sentences, plan_phase3_grammar, plan_phase4_dialogues, plan_phase5_mock_exam [EXTRACTED 1.00]
- **CC BY-SA attribution obligation across docs and Settings** — plan_data_licenses, plan_cvdict, plan_hsk_sentences_audio, views_settings_settings_license_attribution [INFERRED 0.85]
- **Synced Firestore SRS documents (meta/L1-L6, G, X, cfg.theme)** — docs_briefs_phase_1_firebase_sync, docs_briefs_phase_3_grammar_srs, docs_briefs_phase_2c_tap_word_so_tu, docs_briefs_r3_themes_theme_persistence [INFERRED 0.95]
- **Sentence data pipeline (dataset, build-sentences, vi translations, gloss)** — docs_briefs_phase_2_hsk_sentences_audio, docs_briefs_phase_2_build_sentences, docs_briefs_phase_2_vi_translations, tools_build_gloss, docs_briefs_phase_2c_tap_word_cvdict [INFERRED 0.85]
- **UI redesign series R1 split, R2 glass, R3 themes** — docs_briefs_r1_split_views_brief, docs_briefs_r2_liquid_glass_brief, docs_briefs_r3_themes_brief, docs_briefs_r1_split_views_design_system [EXTRACTED 1.00]
- **Tong quan home layout evolution (UI-1, UI-4, UI-8, UI-9)** — docs_briefs_ui_1_home_align, docs_briefs_ui_4_home_phone_grid, docs_briefs_ui_8_home_progress, docs_briefs_ui_9_level_stepper [INFERRED 0.85]
- **Keep primary actions reachable above the phone tab bar without scrolling** — docs_briefs_ui_5_learn_grade_first_actions_before_examples, docs_briefs_ui_7_practice_stable_stable_button, docs_briefs_phone_bottom_tabbar_clearance, docs_briefs_ui_2_credits_result_main_bottom_padding [INFERRED 0.75]

## Communities (34 total, 10 thin omitted)

### Community 0 - "Lưu trữ & đồng bộ (store, sync)"
Cohesion: 0.09
Nodes (59): updateAccountMenu(), MODES, cfg, dayTotal(), defaults(), dirty, G, grammarDay (+51 more)

### Community 1 - "Khung app, chuyển tab, menu tài khoản"
Cohesion: 0.08
Nodes (54): initAccountMenu(), HASH, PARENT, showTab(), TAB_OF, VIEWS, canSpeak(), initAudio() (+46 more)

### Community 2 - "Ngữ pháp: dữ liệu & SRS"
Cohesion: 0.10
Nodes (52): data, gradeGrammar(), grammarDue(), grammarFill(), grammarNew(), grammarQueue(), grammarState(), load() (+44 more)

### Community 3 - "SRS từ vựng (srs.js)"
Cohesion: 0.13
Nodes (38): levelOf(), levelSize(), counts(), deleteWord(), grade(), gradedCard(), restoreCards(), reviewToday() (+30 more)

### Community 4 - "Brief UI-1..9: Tổng quan & bố cục điện thoại"
Cohesion: 0.06
Nodes (33): Floating bottom tab bar clearance (~90px), Brief UI-1: align home cards, UI-1 result: home card alignment, tools/check-practice-meta.mjs regression script, meta.days[day].p practice counter, Brief UI-2: data credits only in Cai dat, Nguon du lieu va giay phep (CC BY-SA 4.0, MIT attributions), UI-2 result: credits in Cai dat (+25 more)

### Community 5 - "Tải dữ liệu, cache, kính lỏng"
Cohesion: 0.08
Nodes (27): CACHE_NAME, DATA_VERSION, fetchLevel(), index, LEVELS, loaded, loadLevel(), pending (+19 more)

### Community 6 - "Câu ví dụ, âm thanh, sắp xếp câu"
Cohesion: 0.15
Nodes (30): playSentence(), stopAudio(), fetchData(), makeOrder(), moveChip(), orderChips(), orderMatches(), plain() (+22 more)

### Community 7 - "Build gloss từ CVDICT"
Cohesion: 0.12
Nodes (17): CVDICT Chinese-Vietnamese dictionary (Phong Phan, CC BY-SA 4.0), all, cut(), dictionary, grammarFiles, grammarGloss, grammarSentences, hsk (+9 more)

### Community 8 - "Thành phần giao diện & markup view"
Cohesion: 0.15
Nodes (15): Adding a tab procedure (view files, shell section, main.js, app.js, sw.js, CACHE_NAME), Shared component catalogue, Account button and menu (sign-in, profile 'Sắp có', settings, sign-out, sync status), #audio-toast, Tab bar (home, learn, grammar, practice, dict), Shared word dialog #word-popover, GitHub Pages deploy with custom domain easyhanyu.io.vn, Dictionary view markup (search, level/status filters, word-book toggle, dict-table) (+7 more)

### Community 9 - "Script check-themes"
Cohesion: 0.13
Nodes (8): { chromium }, errors, output, require, root, scripts(), server, sources

### Community 10 - "Script check-liquid-glass"
Cohesion: 0.13
Nodes (8): { chromium }, errors, output, require, root, scripts(), server, sources

### Community 11 - "Script check-split-views"
Cohesion: 0.14
Nodes (12): baselineFiles, compare(), errors, generated, hashes, ids, names, root (+4 more)

### Community 12 - "Phase 2c/2d: chạm từ, sổ từ, Tổng quan"
Cohesion: 0.19
Nodes (9): firestore.rules (per-user access), Luyen cau tab (listen-choose, order, fill-in), Brief Phase 2c: tap a word to see and save, Phase 2c result: 3,995 out-of-list tokens, 3,936 with vi, Tappable token word popover / bottom sheet, Brief Phase 2d: Tong quan home tab, Hash navigation (#tong-quan, #hoc, #ngu-phap, #luyen-cau, #tu-dien), Tong quan overview (Hom nay card, 30-day strip, Tien do HSK) (+1 more)

### Community 13 - "R2/R3: liquid glass & theme"
Cohesion: 0.21
Nodes (12): Phone bottom navigation bar (<600px), docs/design-system.md (file ownership, catalogue, naming), Brief R2: liquid-glass design system, js/glass.js SVG feDisplacementMap refraction, Glass levels (--glass-chrome/card/control/popover), R2 result: reconciled liquid glass, Brief R3: switchable themes like mytask, Theme palette and AA contrast ratios (+4 more)

### Community 14 - "Build câu ví dụ"
Cohesion: 0.17
Nodes (11): compare(), needed, reused(), root, seen, seenIds, target, tokenIndex (+3 more)

### Community 15 - "Build ngữ pháp"
Cohesion: 0.18
Nodes (7): expected, levels, markers, points, seen, sentences, tokens

### Community 16 - "Tổng quan dự án & người học"
Cohesion: 0.20
Nodes (8): Easy Hanyu (project), Firestore users/{uid}/srs/{meta, L1..L6, G, X}, Learner profile (ex-HSK4, priorities SRS > grammar > daily phrases > listening > exam), SRS card [due, ivl, ease, reps, lap, ts], newest ts wins on merge, Design system and view ownership, HSK web learning plan, Static no-build PWA on GitHub Pages, per-level data, local-first + Firebase sync, Backup copy/import (bCopy, bImp, tImp)

### Community 17 - "Nguồn dữ liệu & giấy phép"
Cohesion: 0.31
Nodes (8): complete-hsk-vocabulary (MIT), CVDICT (Phong Phan, CC BY-SA 4.0), Data license table, hsk-sentences-audio v1.2.2 (no7z, CC BY-SA 4.0), Phase 2: example sentences and listening exercises, Data build tools (split-words, build-sentences, build-grammar, build-gloss), HSK 3.0 grammar catalogue GF0025-2021, Data sources and licenses attribution section

### Community 18 - "Phase 1 & R1: PWA, tách view"
Cohesion: 0.25
Nodes (6): Brief Phase 1: static PWA with Firebase sync, PWA manifest and sw.js caching, Phase 1 result, Browser speechSynthesis audio with platform hints, Brief R1: split views into per-tab files, R1 result: split views, cache hsk-web-v8

### Community 19 - "Tách từ theo cấp (split-words)"
Cohesion: 0.25
Nodes (6): hanziByLevel, levels, output, root, seen, words

### Community 20 - "Phase 3: ngữ pháp HSK 3.0"
Cohesion: 0.33
Nodes (7): no7z/hsk-sentences-audio v1.2.2 dataset (CC BY-SA 4.0), playSentence via jsDelivr with audio cache, Brief Phase 3: grammar points with spaced review, tools/build-grammar.mjs validator, GF0025-2021 official grammar list (HSK 3.0, 413 points), Vietnamese grammar content data/grammar/hsk3/{level}.json, Phase 3 result: 276 grammar points L1-4

### Community 21 - "Phase 2/2b: câu & bản dịch"
Cohesion: 0.47
Nodes (6): Brief Phase 2: example sentences, audio, Luyen cau, tools/build-sentences.mjs, Phase 2 result, Vietnamese sentence translations (data/sentences/vi-src), Brief Phase 2b: translate L5-6 sentences, Phase 2b result: 3,630 L5-6 sentences translated

### Community 22 - "Token theme & khởi động theme"
Cohesion: 0.40
Nodes (5): Liquid glass R2 (card/chrome/control/popover levels, glass.js SVG filters), Theme persistence (localStorage hsk-theme, cfg.theme sync, head whitelist), Theme tokens R3 (son, toi, hong, bac-ha, tu-dong), Inline theme boot script (validates hsk-theme, sets data-theme, theme-color), Theme radio picker (name=hsk-theme)

### Community 25 - "UI-6: điều hướng điểm ngữ pháp"
Cohesion: 0.50
Nodes (5): Brief UI-6: grammar next point / practise, Diem truoc / Diem tiep detail navigation, gradeGrammar / markGrammar, Luyen diem nay one-point review session, UI-6 result

## Knowledge Gaps
- **37 isolated node(s):** `Learner profile (ex-HSK4, priorities SRS > grammar > daily phrases > listening > exam)`, `Self-hosted Firebase auth handler (__/auth/handler/index.html, .nojekyll, authDomain switch)`, `Local preview: python http.server 5173 + clear service worker`, `Phase 1: port artifact to web (modules, per-level words, Firebase, PWA)`, `Phase 3: grammar points HSK 1-4 with SRS` (+32 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 179 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **10 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `row()` connect `Ngữ pháp: dữ liệu & SRS` to `Build gloss từ CVDICT`?**
  _High betweenness centrality (0.068) - this node is a cross-community bridge._
- **What connects `Learner profile (ex-HSK4, priorities SRS > grammar > daily phrases > listening > exam)`, `Self-hosted Firebase auth handler (__/auth/handler/index.html, .nojekyll, authDomain switch)`, `Local preview: python http.server 5173 + clear service worker` to the rest of the system?**
  _37 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Lưu trữ & đồng bộ (store, sync)` be split into smaller, more focused modules?**
  _Cohesion score 0.08502939846223428 - nodes in this community are weakly interconnected._
- **Why does `Brief Phase 1: static PWA with Firebase sync` connect `Phase 1 & R1: PWA, tách view` to `Tách từ theo cấp (split-words)`, `Phase 2c/2d: chạm từ, sổ từ, Tổng quan`, `Phase 2/2b: câu & bản dịch`?**
  _High betweenness centrality (0.046) - this node is a cross-community bridge._
- **Should `Khung app, chuyển tab, menu tài khoản` be split into smaller, more focused modules?**
  _Cohesion score 0.08134920634920635 - nodes in this community are weakly interconnected._
- **Why does `esc()` connect `Ngữ pháp: dữ liệu & SRS` to `Khung app, chuyển tab, menu tài khoản`, `SRS từ vựng (srs.js)`, `Câu ví dụ, âm thanh, sắp xếp câu`?**
  _High betweenness centrality (0.034) - this node is a cross-community bridge._
- **Should `Ngữ pháp: dữ liệu & SRS` be split into smaller, more focused modules?**
  _Cohesion score 0.10202655485674354 - nodes in this community are weakly interconnected._