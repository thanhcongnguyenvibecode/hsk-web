# Graph Report - hsk-web  (2026-12-10)

## Corpus Check
- 156 files · ~155,567 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 903 nodes · 2055 edges · 54 communities (42 shown, 12 thin omitted)
- Extraction: 95% EXTRACTED · 5% INFERRED · 0% AMBIGUOUS · INFERRED: 105 edges (avg confidence: 0.89)
- Token cost: 482,406 input · 0 output

## Community Hubs (Navigation)
- App Shell & Views
- SRS & Store Core
- Audio & Sentences
- Dialogue Lessons P4-4/5
- Dialogue Tab Logic
- Project Context & Plan
- Early UI Briefs
- Practice Distractors
- HSK 3.0 Course Notes
- Vocab Index Tool
- Design System Tokens
- Gloss Builder (CVDICT)
- Dialogue Audio Tools
- Vocab Merge Tool
- Theme Check Script
- Split Views Check
- Sync & Early Phases
- Liquid Glass Check
- Liquid Glass Design
- Firebase Config & Auth
- Sentence Builder
- Island Integration Doc
- Glass Refraction JS
- Grammar Builder
- Service Worker Cache
- Home Today & Streak
- Dialogue Index Merge
- Dialogue & Home Cards UI
- Island Panel & Auth
- Phase 1 PWA
- Home Level Bar
- Island Web Sign-in
- Island Settings & Page
- Sentence Audio & Grammar
- Cache Versioning
- Word Split Tool
- Sentence Translation
- Home Stat Boxes UI-10
- Theme Contrast Check
- Home Hero Number UI-11
- Distractors Result
- Grammar Next Point
- Island Protocol
- UI-11 Result
- UI-12 Result
- README Build Tools
- README Firebase Setup
- README Grammar Catalogue
- README Deploy
- README
- Dictionary Markup
- Personal Wordbook
- Practice Markup

## God Nodes (most connected - your core abstractions)
1. `$` - 52 edges
2. `esc()` - 50 edges
3. `today()` - 36 edges
4. `markDirty()` - 24 edges
5. `levelOf()` - 23 edges
6. `initSettings()` - 21 edges
7. `initGrammar()` - 19 edges
8. `render()` - 19 edges
9. `renderHome()` - 18 edges
10. `speak()` - 17 edges

## Surprising Connections (you probably didn't know these)
- `Trang → đảo` --references--> `signedIn()`  [INFERRED]
  docs/island-integration.md → views/home/home.js
- `The problem` --references--> `renderList()`  [INFERRED]
  docs/briefs/ui-12-grammar-collapse-levels.md → views/grammar/grammar.js
- `Data you have` --references--> `loadLevels()`  [INFERRED]
  docs/briefs/ui-13-practice-distractors.md → js/data.js
- `Data you have` --references--> `loadSentences()`  [INFERRED]
  docs/briefs/ui-13-practice-distractors.md → js/sentences.js
- `Best streak computed from meta.days` --references--> `streak()`  [EXTRACTED]
  docs/briefs/ui-18-home-streak-week.md → js/srs.js

## Import Cycles
- None detected.

## Hyperedges (group relationships)
- **UI redesign series R1 split, R2 glass, R3 themes** — docs_briefs_r1_split_views_brief, docs_briefs_r2_liquid_glass_brief, docs_briefs_r3_themes_brief, docs_briefs_r1_split_views_design_system [EXTRACTED 1.00]
- **Keep primary actions reachable above the phone tab bar without scrolling** — docs_briefs_ui_5_learn_grade_first_actions_before_examples, docs_briefs_ui_7_practice_stable_stable_button, docs_briefs_phone_bottom_tabbar_clearance, docs_briefs_ui_2_credits_result_main_bottom_padding [INFERRED 0.75]
- **Tong quan home layout evolution (UI-1, UI-4, UI-8, UI-9)** — docs_briefs_ui_1_home_align, docs_briefs_ui_4_home_phone_grid, docs_briefs_ui_8_home_progress, docs_briefs_ui_9_level_stepper [INFERRED 0.85]
- **Sentence data pipeline (dataset, build-sentences, vi translations, gloss)** — docs_briefs_phase_2_hsk_sentences_audio, docs_briefs_phase_2_build_sentences, docs_briefs_phase_2_vi_translations, tools_build_gloss, docs_briefs_phase_2c_tap_word_cvdict [INFERRED 0.85]
- **Synced Firestore SRS documents (meta/L1-L6, G, X, cfg.theme)** — docs_briefs_phase_1_firebase_sync, docs_briefs_phase_3_grammar_srs, docs_briefs_phase_2c_tap_word_so_tu, docs_briefs_r3_themes_theme_persistence [INFERRED 0.95]
- **Chuỗi brief tích hợp Easy Hanyu vào My Island (A panel, B auth, C invite, D settings, E page, web)** — docs_briefs_island_a_panel_hanyupanel, docs_briefs_island_b_auth_loopback_token_flow, docs_briefs_island_c_invite_study_invite_pill, docs_briefs_island_d_settings_settings_window, docs_briefs_island_e_hanyu_page_activity_hanyu, docs_briefs_island_web_island_auth_page [INFERRED 0.95]
- **Phase 4: đọc giáo trình → từ vựng → soạn hội thoại → view + SRS mẫu câu** — docs_briefs_p4_0_doc_quyen_1, docs_briefs_p4_1_doc_quyen_2_4b, docs_briefs_p4_2_hoi_thoai_ban_thu, docs_briefs_p4_2bc_tab_hoi_thoai, docs_briefs_p4_3_dong_bo_mau_cau, docs_briefs_p4_4_hoi_thoai_theo_quyen [INFERRED 0.95]
- **Luồng đăng nhập Google cho đảo qua trình duyệt và loopback** — docs_briefs_island_b_auth_loopback_token_flow, docs_briefs_island_web_island_auth_page, docs_briefs_island_web_result_shared_sdk_loader, docs_briefs_island_a_panel_page_host_messages [INFERRED 0.85]
- **Các lượt soạn bài hội thoại P4-4 theo quyển Q1–Q4B** — docs_briefs_p4_4_q1_a_result, docs_briefs_p4_4_q1_b_result, docs_briefs_p4_4_q2_a_result, docs_briefs_p4_4_q2_b_result, docs_briefs_p4_4_q3_a_result, docs_briefs_p4_4_q3_b_result, docs_briefs_p4_4_q4a_a_result, docs_briefs_p4_4_q4a_b_result, docs_briefs_p4_4_q4b_a_result, docs_briefs_p4_4_q4b_b_result [EXTRACTED 1.00]
- **Rà soát P4-5 theo 6 nhóm bài** — docs_briefs_p4_5_ra_soat_hoi_thoai, docs_briefs_p4_5_g1_result, docs_briefs_p4_5_g2_result, docs_briefs_p4_5_g3_result, docs_briefs_p4_5_g4_result, docs_briefs_p4_5_g5_result, docs_briefs_p4_5_g6_result [EXTRACTED 1.00]
- **Home level-bar redesign UI-16 -> UI-17** — docs_briefs_ui_16_home_level_bar, docs_briefs_ui_17_home_level_axis, views_home_home_levelbar, docs_briefs_ui_16_home_level_bar_home_bar_seg, docs_briefs_ui_17_home_level_axis_home_axis [EXTRACTED 1.00]
- **My Island browser sign-in flow** — island_quiz_page, island_auth_page, js_island_auth, js_sync_signinwithgoogleidtoken, docs_island_integration_browser_signin_flow [EXTRACTED 1.00]
- **新HSK教程 1–4B course summaries for Phase 4** — docs_hsk30_course_readme, docs_hsk30_course_book1_summary, docs_hsk30_course_book2_summary, docs_hsk30_course_book3_summary, docs_hsk30_course_book4a_p1_summary, docs_hsk30_course_book4a_p2_summary, docs_hsk30_course_book4b_summary [EXTRACTED 1.00]

## Communities (54 total, 12 thin omitted)

### Community 0 - "App Shell & Views"
Cohesion: 0.05
Nodes (93): Brief UI-12: Ngữ pháp — collapse the levels you are not studying, Done when, The problem, What to build, initAccountMenu(), updateAccountMenu(), HASH, PARENT (+85 more)

### Community 1 - "SRS & Store Core"
Cohesion: 0.07
Nodes (83): levelOf(), loadLevels(), deleteWord(), grade(), gradedCard(), MODES, restoreCards(), reviewToday() (+75 more)

### Community 2 - "Audio & Sentences"
Cohesion: 0.06
Nodes (81): canSpeak(), fetchSentence(), initAudio(), pickVoice(), playSentence(), sentenceBases, showToast(), speak() (+73 more)

### Community 3 - "Dialogue Lessons P4-4/5"
Cohesion: 0.06
Nodes (48): data/dialogues/index.json, P4-4: Hội thoại theo từng bài giáo trình (4B → 1), Bảng độ dài và mức theo quyển (de/vua/kho), P4-4 Q1 bài 1–8 (kết quả), Bài hội thoại q1-1..q1-8 (HSK 1, Dễ), P4-4 Q1 bài 9–15 (kết quả), Bài hội thoại q1-9..q1-15 (HSK 1, Dễ), P4-4 Q2 bài 1–8 (kết quả) (+40 more)

### Community 4 - "Dialogue Tab Logic"
Cohesion: 0.09
Nodes (46): addPatternCards(), audioControls(), audioStatus(), backfillPatternCards(), canContinue(), chips, completed(), content (+38 more)

### Community 5 - "Project Context & Plan"
Cohesion: 0.08
Nodes (36): CLAUDE.md (project context), Easy Hanyu (web học tiếng Trung), Firestore users/{uid}/srs/{meta,L1..L6,G,X,D}, Bản đồ dự án graphify-out, Phase 5 thi thử HSK 3.0 (tạm gác), Âm thanh câu: jsDelivr → raw.githubusercontent → tốc độ khác → giọng máy, Thẻ SRS [due, ivl, ease, reps, lap, ts], P4-0: Đọc giáo trình HSK 3.0 quyển 1 (+28 more)

### Community 6 - "Early UI Briefs"
Cohesion: 0.06
Nodes (33): Floating bottom tab bar clearance (~90px), Brief UI-1: align home cards, UI-1 result: home card alignment, tools/check-practice-meta.mjs regression script, meta.days[day].p practice counter, Brief UI-2: data credits only in Cai dat, Nguon du lieu va giay phep (CC BY-SA 4.0, MIT attributions), UI-2 result: credits in Cai dat (+25 more)

### Community 7 - "Practice Distractors"
Cohesion: 0.11
Nodes (35): Brief UI-13: Luyện câu — tricky wrong answers, harder as the learner's level rises, Data you have, Done when, The problem, What to build — new module `views/practice/distractors.js` (pure functions, no DOM, importable in Node), makeOrder(), moveChip(), orderChips() (+27 more)

### Community 8 - "HSK 3.0 Course Notes"
Cohesion: 0.11
Nodes (20): 新HSK教程1 summary (15 lessons, 40 grammar points), book1-vocab.json (343 rows), Book 1 lesson structure (目标, 3 课文, 小语讲堂, 综合练习, 课堂活动), Track convention n-1/n-3/n-5 dialogues, even numbers vocab, 新HSK教程2 summary (15 lessons, 45 grammar points), book2-vocab.json (214 rows), C4 narrative text (message/diary) per lesson, 比较句 (1)–(8) comparison sentence series (+12 more)

### Community 9 - "Vocab Index Tool"
Cohesion: 0.11
Nodes (21): [book, first, starts, out], dir, DROP, EXTRA, firstIndexPage, firstTextLesson(), FIX, han() (+13 more)

### Community 10 - "Design System Tokens"
Cohesion: 0.15
Nodes (15): css/phone.css, css/tokens.css, docs/design-system.md, Shared component catalogue, Liquid glass (R2) levels: card, chrome, control, popover, Theme tokens and persistence (R3): son, toi, hong, bac-ha, tu-dong, View class prefixes (home-, learn-, grammar-, dict-, set-, practice-), #account-menu account menu (+7 more)

### Community 11 - "Gloss Builder (CVDICT)"
Cohesion: 0.12
Nodes (17): CVDICT Chinese-Vietnamese dictionary (Phong Phan, CC BY-SA 4.0), all, cut(), dictionary, grammarFiles, grammarGloss, grammarSentences, hsk (+9 more)

### Community 12 - "Dialogue Audio Tools"
Cohesion: 0.14
Nodes (10): audioDir, dir, ids, index, root, wanted, root, server (+2 more)

### Community 13 - "Vocab Merge Tool"
Cohesion: 0.12
Nodes (13): appVi, books, cv, DROP, firstSeen, FIX, HAND, notes (+5 more)

### Community 14 - "Theme Check Script"
Cohesion: 0.13
Nodes (8): { chromium }, errors, output, require, root, scripts(), server, sources

### Community 15 - "Split Views Check"
Cohesion: 0.14
Nodes (12): baselineFiles, compare(), errors, generated, hashes, ids, names, root (+4 more)

### Community 16 - "Sync & Early Phases"
Cohesion: 0.19
Nodes (9): firestore.rules (per-user access), Luyen cau tab (listen-choose, order, fill-in), Brief Phase 2c: tap a word to see and save, Phase 2c result: 3,995 out-of-list tokens, 3,936 with vi, Tappable token word popover / bottom sheet, Brief Phase 2d: Tong quan home tab, Hash navigation (#tong-quan, #hoc, #ngu-phap, #luyen-cau, #tu-dien), Tong quan overview (Hom nay card, 30-day strip, Tien do HSK) (+1 more)

### Community 17 - "Liquid Glass Check"
Cohesion: 0.14
Nodes (8): { chromium }, errors, output, require, root, scripts(), server, sources

### Community 18 - "Liquid Glass Design"
Cohesion: 0.21
Nodes (12): Phone bottom navigation bar (<600px), docs/design-system.md (file ownership, catalogue, naming), Brief R2: liquid-glass design system, js/glass.js SVG feDisplacementMap refraction, Glass levels (--glass-chrome/card/control/popover), R2 result: reconciled liquid glass, Brief R3: switchable themes like mytask, Theme palette and AA contrast ratios (+4 more)

### Community 19 - "Firebase Config & Auth"
Cohesion: 0.21
Nodes (11): firebaseConfig, button, params, port, portText, prepareSignIn(), sendToken(), signIn() (+3 more)

### Community 20 - "Sentence Builder"
Cohesion: 0.17
Nodes (11): compare(), needed, reused(), root, seen, seenIds, target, tokenIndex (+3 more)

### Community 21 - "Island Integration Doc"
Cohesion: 0.18
Nodes (11): Easy Hanyu × My Island: tài liệu giao tiếp, Luồng đề xuất phía đảo, Những gì My Island đang có (đọc từ bản cài 0.4.6), Thử nhanh không cần đảo, Tin nhắn, Trang quiz, Trang → đảo, Tệp liên quan bên Easy Hanyu (+3 more)

### Community 22 - "Glass Refraction JS"
Cohesion: 0.25
Nodes (10): buildFilter(), desktop, edgeMap(), element(), forced, levels, motion, refresh() (+2 more)

### Community 23 - "Grammar Builder"
Cohesion: 0.18
Nodes (7): expected, levels, markers, points, seen, sentences, tokens

### Community 24 - "Service Worker Cache"
Cohesion: 0.24
Nodes (8): audioPaths, audioWrites, cacheFirst(), index, networkFirst(), remember(), root, shell

### Community 25 - "Home Today & Streak"
Cohesion: 0.22
Nodes (8): UI-15 Result: Home Today List, #home-today merged card (6 priority levels, 5 rows), UI-18 Brief: Home Streak and Week Card, UI-18 Result, #home-streak-card (date, streak, week dots, reminder), Grammar view markup (list, search, level filter, start review, panel), Home view markup (.home-grid), Learn view markup (stat strip, progress bar, flashcard)

### Community 26 - "Dialogue Index Merge"
Cohesion: 0.22
Nodes (6): BOOKS, briefs, found, index, indexFile, root

### Community 27 - "Dialogue & Home Cards UI"
Cohesion: 0.36
Nodes (7): css/components.css, UI-14: Thẻ bài Hội thoại bớt bo tròn (brief), UI-14 kết quả, UI-15: Tổng quan gộp 5 thẻ thành danh sách "Hôm nay" (brief), Thẻ #home-today với hàng button.home-row, Thứ tự ưu tiên nút chính Bắt đầu (từ đến hạn → ngữ pháp → mẫu câu → từ mới → điểm mới → luyện câu), Tổng việc N = wordDue+bookDue+newLeft+grammar.due+grammar.fresh+dialogue.due

### Community 28 - "Island Panel & Auth"
Cohesion: 0.29
Nodes (7): Brief island-A: bảng quiz Easy Hanyu trong My Island, HanyuPanel (src/hanyu_panel.rs, WebView2 popup), Brief island-B: nhận Google ID token qua localhost, hanyu_auth.rs (begin, AuthRequest, AuthOutcome), Luồng token loopback 127.0.0.1:<port>/token (POST + GET dự phòng), Brief island-C: lời mời ôn từ trên đảo, Viên mời 学 Ôn 1 từ (StudyInvite, mốc 30 phút)

### Community 29 - "Phase 1 PWA"
Cohesion: 0.25
Nodes (6): Brief Phase 1: static PWA with Firebase sync, PWA manifest and sw.js caching, Phase 1 result, Browser speechSynthesis audio with platform hints, Brief R1: split views into per-tab files, R1 result: split views, cache hsk-web-v8

### Community 30 - "Home Level Bar"
Cohesion: 0.32
Nodes (6): UI-16 Brief: Home Level Bar (dialogue-bar style), UI-16 Result, UI-17 Brief: Level Bar Axis and Current Marker, UI-17 Result, levelBar(), #home-progress level progress card

### Community 31 - "Island Web Sign-in"
Cohesion: 0.33
Nodes (7): Đăng nhập Google trên tên miền riêng (__/auth tự host, authDomain), Hợp đồng tin nhắn PageMessage / HostMessage (source easy-hanyu, version 1), Brief island-web: phía Easy Hanyu cho kết nối My Island, dueTomorrow + day trong tin ready/done, Trang island-auth.html + js/island-auth.js, Kết quả island-web, sync.js chia sẻ hàm nạp Firebase SDK với trang đăng nhập

### Community 32 - "Island Settings & Page"
Cohesion: 0.33
Nodes (7): Kết nối My Island (Rust + WebView2), hanyu.json trạng thái ôn (day, due, due_tomorrow, fresh, enabled), Brief island-D: cửa sổ Cài đặt My Island, Cửa sổ cài đặt Direct2D thay menu khay chuột phải, Brief island-E: Easy Hanyu thành một trang trên đảo, Activity::Hanyu (viên chính, chấm, trang Ôn tiếng Trung, Ctrl+Alt+H), DataEvent::Study(StudySummary)

### Community 33 - "Sentence Audio & Grammar"
Cohesion: 0.33
Nodes (7): no7z/hsk-sentences-audio v1.2.2 dataset (CC BY-SA 4.0), playSentence via jsDelivr with audio cache, Brief Phase 3: grammar points with spaced review, tools/build-grammar.mjs validator, GF0025-2021 official grammar list (HSK 3.0, 413 points), Vietnamese grammar content data/grammar/hsk3/{level}.json, Phase 3 result: 276 grammar points L1-4

### Community 34 - "Cache Versioning"
Cohesion: 0.38
Nodes (4): Adding a tab procedure, CACHE_NAME, DATA_VERSION, views

### Community 35 - "Word Split Tool"
Cohesion: 0.29
Nodes (6): hanziByLevel, levels, output, root, seen, words

### Community 36 - "Sentence Translation"
Cohesion: 0.47
Nodes (6): Brief Phase 2: example sentences, audio, Luyen cau, tools/build-sentences.mjs, Phase 2 result, Vietnamese sentence translations (data/sentences/vi-src), Brief Phase 2b: translate L5-6 sentences, Phase 2b result: 3,630 L5-6 sentences translated

### Community 37 - "Home Stat Boxes UI-10"
Cohesion: 0.33
Nodes (5): 1. Shorter labels (views/home/home.js, the `nums([...])` calls ~lines 162–174), 2. Boxes side by side, number above label (views/home/home.css), 3. Card icon without the exercise-book grid, Done when, UI-10: Tổng quan — ô số ngắn gọn, xếp ngang; icon chữ Hán không kẻ ô

### Community 39 - "Home Hero Number UI-11"
Cohesion: 0.40
Nodes (4): Brief UI-11: Tổng quan — one main number per card (phương án B), Done when, The problem, What to build

### Community 40 - "Distractors Result"
Cohesion: 0.40
Nodes (4): Claude cần duyệt, Mẫu đã chạy (seed 13), Tái tạo mẫu, UI-13 — Kết quả

### Community 41 - "Grammar Next Point"
Cohesion: 0.50
Nodes (5): Brief UI-6: grammar next point / practise, Diem truoc / Diem tiep detail navigation, gradeGrammar / markGrammar, Luyen diem nay one-point review session, UI-6 result

### Community 42 - "Island Protocol"
Cohesion: 0.50
Nodes (3): Browser sign-in flow via 127.0.0.1 token port, Island postMessage protocol (source easy-hanyu, version 1), island-auth.html sign-in page

## Knowledge Gaps
- **48 isolated node(s):** `firestore.rules (per-user access)`, `Hash navigation (#tong-quan, #hoc, #ngu-phap, #luyen-cau, #tu-dien)`, `js/glass.js SVG feDisplacementMap refraction`, `Giao dien theme picker (radio group in Cai dat)`, `Data build tools (split-words, build-sentences, build-grammar, build-gloss)` (+43 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 305 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **12 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `docs/design-system.md` connect `Design System Tokens` to `Cache Versioning`, `Project Context & Plan`, `Home Today & Streak`, `Dialogue & Home Cards UI`, `Island Web Sign-in`?**
  _High betweenness centrality (0.062) - this node is a cross-community bridge._
- **Are the 2 inferred relationships involving `levelOf()` (e.g. with `makeSession()` and `initSettings()`) actually correct?**
  _`levelOf()` has 2 INFERRED edges - model-reasoned connections that need verification._
- **What connects `firestore.rules (per-user access)`, `Hash navigation (#tong-quan, #hoc, #ngu-phap, #luyen-cau, #tu-dien)`, `js/glass.js SVG feDisplacementMap refraction` to the rest of the system?**
  _48 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `App Shell & Views` be split into smaller, more focused modules?**
  _Cohesion score 0.051589567865981345 - nodes in this community are weakly interconnected._
- **Why does `row()` connect `App Shell & Views` to `Audio & Sentences`, `Gloss Builder (CVDICT)`?**
  _High betweenness centrality (0.056) - this node is a cross-community bridge._
- **Should `SRS & Store Core` be split into smaller, more focused modules?**
  _Cohesion score 0.06520247083047358 - nodes in this community are weakly interconnected._
- **Why does `esc()` connect `Audio & Sentences` to `App Shell & Views`, `SRS & Store Core`, `Dialogue Tab Logic`, `Practice Distractors`, `Home Level Bar`?**
  _High betweenness centrality (0.050) - this node is a cross-community bridge._