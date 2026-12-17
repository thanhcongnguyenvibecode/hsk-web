# CLAUDE.md: bối cảnh để Claude làm tiếp dự án ở bất kỳ máy nào

Tệp này chép lại những gì Claude ghi nhớ trong các phiên trước, để một phiên Claude mới, kể cả trên máy khác, làm tiếp được ngay. Đọc hết tệp này trước khi sửa code.

## Dự án
- **Easy Hanyu** (tên cũ "Ôn chữ Hán · HSK"): web học tiếng Trung cá nhân của chủ repo. Sau này có thể mở cho nhiều người dùng.
- **Web thật:** https://easyhanyu.io.vn, chạy trên GitHub Pages với tên miền riêng mua ở iNET. Địa chỉ cũ `thanhcongnguyenvibecode.github.io/hsk-web/` tự chuyển về đây.
- **Repo:** `thanhcongnguyenvibecode/hsk-web`, nhánh `main`. Đẩy lên `main` là GitHub Pages tự deploy trong khoảng 1 phút.
- **Kế hoạch tổng và các giai đoạn:** [PLAN.md](PLAN.md).
- **Quy tắc giao diện:** [docs/design-system.md](docs/design-system.md). Đọc tệp này trước khi sửa CSS hoặc HTML.
- **Lịch sử từng phần việc:** [docs/briefs/](docs/briefs/). Mỗi phần có `*.md` là đề bài và `*.result.md` là kết quả.

## Người dùng chính
- Hồ sơ người học nằm ở `CLAUDE.local.md` (không commit, chỉ có trên máy của chủ repo).
- Web **không** làm kiểu lộ trình có huy hiệu; tập trung nhớ lâu và nghe hiểu.
- Ưu tiên theo thứ tự:
  1. Không quên từ (ôn lặp lại ngắt quãng, SRS).
  2. Ngữ pháp, học dần.
  3. Câu giao tiếp đời sống.
  4. Nghe hiểu.
  5. Thi HSK, để sau.

## Cách làm việc với chủ repo
- **Ngôn ngữ:** trả lời bằng **tiếng Việt**. Mọi chữ trên giao diện đều là tiếng Việt.
- **Kiểm tra trước:** sửa xong phải xem thử trên trình duyệt (bản localhost). Lưu bằng commit, rồi **hỏi trước khi deploy**, tức là trước khi `git push`. Khi chủ repo nói "deploy" thì push, đợi web thật cập nhật và kiểm tra lại trên https://easyhanyu.io.vn.
- **Luôn cập nhật tài liệu, không đợi nhắc:** sau mỗi lần sửa code, deploy, hoặc khi chốt một kế hoạch hay phát hiện việc còn tồn, cập nhật trong cùng commit (hoặc commit ngay sau):
  - CLAUDE.md: `CACHE_NAME`/`DATA_VERSION`, mục "Trạng thái hiện tại" (ghi ngày và bản deploy), mục "Việc còn tồn".
  - PLAN.md: trạng thái của giai đoạn liên quan.
  - `docs/briefs/<tên>.result.md` nếu việc đó có brief.
- **Đăng nhập và tài khoản:** chủ repo tự đăng nhập Google, GitHub và Firebase. Claude không nhập mật khẩu, thông tin thanh toán hay giấy tờ cá nhân.
- **Quy trình Claude + Codex (mặc định từ 2026-12-05):**
  - Claude điều phối: rà soát yêu cầu, chia việc, viết brief vào `docs/briefs/<tên>.md`, rồi duyệt kết quả. Claude là người kiểm tra chính (localhost, khung Mobile 375×812, thêm máy tính nếu cần).
  - Codex làm các phần ít phức tạp; nhiều việc độc lập (không đụng chung tệp) thì chạy song song. Các brief đụng chung tệp phải chạy lần lượt.
  - Claude tự code phần phức tạp, hoặc làm đỡ Codex vài việc nhỏ khi nhanh hơn.
  - Codex chỉ code, không cần tự kiểm tra. Claude không duyệt thì gửi Codex sửa lại; **tối đa 2 lần Codex cho mỗi brief**, sau đó Claude tự sửa nốt.
  - Lệnh: `codex exec -m gpt-6.1-sol -c model_reasoning_effort="high" -s workspace-write "Read docs/briefs/<tên>.md and implement it exactly. Only code; Claude reviews. Do not commit."`
  - Brief yêu cầu Codex chỉ sửa trong phạm vi được giao và không tăng `CACHE_NAME`; Claude tăng cache, commit, và chỉ push khi chủ repo đồng ý.

## Bản đồ dự án (graphify)
- `graphify-out/` chứa graph liên kết code ↔ tài liệu (903 node, 54 cụm, cập nhật 2026-12-10). Đọc `graphify-out/GRAPH_REPORT.md` để nắm nhanh các cụm; mở `graphify-out/graph.html` để xem trực quan.
- Tra cứu: `graphify query "<câu hỏi>"`, `graphify path "A" "B"`, `graphify explain "<node>"`.
- Đã loại khỏi graph: `data/`, `__/` (trang đăng nhập Firebase sao chép), `icons/` (cấu hình ở `graphify-out/.graphify_build.json`).
- Sau khi sửa nhiều tệp, chạy `/graphify . --update` để cập nhật.

## Công nghệ
- **Web tĩnh, không bước build:** HTML, CSS và JavaScript ES modules viết tay, không có package runtime. Cài được như app (PWA), dùng offline nhờ `sw.js`.
- **Cấu trúc thư mục:**

  ```
  index.html            khung chung: header, menu tài khoản, thanh tab, các <section id="v-…"> rỗng
  css/tokens.css        màu theo theme, bo góc, bóng, chuyển động (mọi giá trị thiết kế)
  css/base.css          nền, chữ, bố cục main
  css/components.css    thẻ, nút, ô nhập, chip, thanh tab, menu… dùng chung
  css/phone.css         mọi quy tắc ≤600px của phần dùng chung (thanh tab dưới đáy, toast, hộp thoại từ…)
  views/<tab>/          mỗi tab có <tab>.html, <tab>.css, <tab>.js riêng
                        home, learn, grammar, practice, dialogue, dict, settings
  js/main.js            tải HTML của các view rồi import app.js
  js/app.js             chuyển tab, hash (#tong-quan, #hoc, #ngu-phap, #luyen-cau, #hoi-thoai, #tu-dien, #cai-dat)
  js/*.js               dùng chung: srs, store, sync (Firebase), audio, data, theme, glass, tab-indicator, account-menu…
  data/                 dữ liệu tĩnh: hsk3/1..7.json (từ HSK 3.0, 7 = cấp 7–9), câu ví dụ, ngữ pháp, gloss
  __/auth/              bản sao trang đăng nhập của Firebase (xem mục Đăng nhập Google)
  tools/                script tạo dữ liệu và script kiểm tra (Node)
  ```
- **Quy tắc tách tệp:**
  - Sửa một tab thì chỉ đụng thư mục `views/<tab>/` của tab đó.
  - CSS của một view không được ghi mã màu trực tiếp; cần màu mới thì thêm token vào `tokens.css`.
  - Chi tiết trong design-system.md.
- **Giao diện điện thoại:** chủ repo dùng chủ yếu trên điện thoại (PWA Android), bản máy tính đã ổn. Sửa giao diện thì xem thử ở khung Mobile 375×812.
  - Quy tắc điện thoại dùng chung chỉ nằm trong `css/phone.css`; không thêm `@media(max-width:600px)` vào `base.css`/`components.css`.
  - Quy tắc điện thoại của một tab nằm trong `views/<tab>/<tab>.css`; quy tắc mới để ở khối `@media` cuối tệp.
- **Giao diện:**
  - Phong cách liquid glass.
  - 5 theme: `son` (mặc định), `toi`, `hong`, `bac-ha`, `tu-dong`. Theme lưu ở `localStorage['hsk-theme']` và đồng bộ trong `cfg.theme`.
  - Trên thanh tab có viên kính trượt theo tab đang chọn (`js/tab-indicator.js`).
- **Phát hành:** **mỗi lần sửa tệp app phải tăng `CACHE_NAME` trong `js/cache.js`**, hiện là `hsk-web-v59`. Nếu không, service worker sẽ giữ bản cũ.
  - Thêm tệp mới thì phải thêm vào danh sách shell trong `sw.js`.
  - Sửa dữ liệu trong `data/` thì tăng `DATA_VERSION` (hiện là `'12'`).
- **Lưu tiến độ:** lưu trên máy trước, rồi đồng bộ lên Firebase.
  - Project `hsk-web-99383`, gói Spark miễn phí.
  - Firestore lưu ở `users/{uid}/srs/{meta, L1..L7, G, X, D}` (`L<cấp>` = thẻ từ theo cấp HSK 3.0, `L7` = cấp 7–9) (`D` = tiến độ Hội thoại `lessons` + thẻ mẫu câu `cards`, khoá thẻ `<bài>#<chỉ số mẫu>`). Quy tắc trong `firestore.rules`: mỗi người chỉ đọc và ghi được dữ liệu của chính mình.
  - Mỗi thẻ SRS là `[due, ivl, ease, reps, lap, ts]`. Khi gộp dữ liệu giữa hai máy, bản có `ts` mới hơn được giữ.
- **Âm thanh câu:** `no7z/hsk-sentences-audio` bản v1.2.2. jsDelivr từ chối gói này vì quá 50MB (403 "Package size exceeded") với file chưa nằm sẵn trong cache của nó, nên `playSentence` (js/audio.js) thử lần lượt: jsDelivr → `raw.githubusercontent.com/no7z/hsk-sentences-audio/v1.2.2/` → tốc độ còn lại (thường/chậm) → giọng đọc của máy. `sw.js` cache âm thanh từ cả hai nguồn.
- **Âm từ vựng:** chỉ có giọng đọc của máy (speechSynthesis). Máy không có giọng tiếng Trung thì lật thẻ phát câu ví dụ đầu tiên thay thế (`sayWord` trong learn.js); `speak()` báo toast thay vì im lặng.

## Đăng nhập Google trên tên miền riêng (đừng phá)
- **Trang đăng nhập tự host:** trang đăng nhập của Firebase được chép vào `__/auth/handler/index.html` và `__/auth/iframe/index.html`.
  - Phải để dạng `index.html` trong thư mục. GitHub Pages gửi tệp không có đuôi dưới dạng tải về, khi đó bấm đăng nhập sẽ hiện hộp thoại lưu tệp.
  - `.nojekyll` phải còn, để GitHub Pages phục vụ thư mục bắt đầu bằng `_`.
- **`authDomain`:** trong `js/firebase-config.js`, `authDomain` là `easyhanyu.io.vn` khi chạy trên tên miền đó, ở nơi khác thì là `hsk-web-99383.firebaseapp.com`.
- **Google Cloud:** OAuth client trong Google Cloud có các redirect URI sau. Bản có dấu `/` ở cuối là bản đang được dùng.
  - `https://easyhanyu.io.vn/__/auth/handler`
  - `https://easyhanyu.io.vn/__/auth/handler/`
  - `https://hsk-web-99383.firebaseapp.com/__/auth/handler`
- **Firebase Auth:** danh sách tên miền được phép có `localhost`, `easyhanyu.io.vn` và `thanhcongnguyenvibecode.github.io`.
- **Thông báo "SSL sắp hết hạn" trên iNET:** đó là chứng chỉ dùng thử kèm gói Email, web không dùng nên bỏ qua. HTTPS của web do GitHub (Let's Encrypt) tự cấp và tự gia hạn.

## Chạy bản xem thử trên máy
Đứng ở thư mục gốc của repo:
```bash
python -m http.server 5173 --bind 127.0.0.1
```
Mở http://localhost:5173/. Web dùng đường dẫn tương đối nên chạy được ở thư mục gốc.
- **Thấy bản cũ:** service worker có thể giữ code cũ. Trong console chạy:

  ```js
  for (const r of await navigator.serviceWorker.getRegistrations()) await r.unregister();
  for (const k of await caches.keys()) await caches.delete(k);
  ```

  rồi mở lại trang với query mới, ví dụ `?r=2`.
- **Kiểm tra cú pháp:** chạy `node --check` cho mỗi tệp JS đã sửa.
- **Kiểm tra giao diện:** xem trực tiếp trên localhost bằng trình duyệt (khung Mobile 375×812). Các script Playwright cũ đã xoá ngày 2026-12-17 vì lỗi thời.
- **Script còn lại trong `tools/` (đều chạy bằng Node, không cần cài gì):**
  - `check-dialogues.mjs`: kiểm tra dữ liệu hội thoại và âm thanh.
  - `check-practice-meta.mjs`, `check-theme-store.mjs`: kiểm tra phần lưu bộ đếm luyện câu và theme.
  - `check-theme-contrast.mjs`: kiểm tra độ tương phản màu trong `tokens.css`.
  - `dialogue-from-text.mjs`, `build-dialogue-audio.mjs`, `stale-dialogue-audio.mjs`: soạn bài hội thoại và tạo âm thanh.
  - `build-sentences.mjs`, `build-gloss.mjs`, `build-grammar.mjs`: tạo lại dữ liệu, cần `tools/.cache/` (xem mục Dữ liệu nguồn).

## Dữ liệu nguồn (chỉ cần khi tạo lại dữ liệu)
- **Thư mục cache:** `tools/.cache/` được gitignore nên không có trên máy mới. Các script `tools/build-*.mjs` cần:
  - `CVDICT.u8`, từ điển Trung–Việt của Phong Phan: https://github.com/ph0ngp/CVDICT, giấy phép CC BY-SA 4.0;
  - `sentences-v1.2.2.json` và `grammar_points.json` từ https://github.com/no7z/hsk-sentences-audio (bản v1.2.2), CC BY-SA 4.0;
  - `hsk30.csv` từ https://github.com/ivankra/hsk30 (MIT) và `complete-hsk.json` (tệp `complete.json`) từ https://github.com/drkameleon/complete-hsk-vocabulary (MIT), cho `build-hsk3.mjs`.
- **Sửa giao diện hoặc tính năng:** không cần các tệp này.
- **Giấy phép:** phần "Nguồn dữ liệu và giấy phép" trong Cài đặt phải giữ đủ. Đó là điều kiện của giấy phép CC BY-SA.

## Bàn giao cho phiên sau (cập nhật 2026-12-17)
- **Bản đang chạy:** `hsk-web-v59`, `DATA_VERSION` `'12'`, nhánh `main` đã push, web thật đã kiểm tra.
- **Phiên 2026-12-17 đã làm** (chi tiết ở mục Trạng thái bên dưới): Luyện câu xoay vòng câu (v49); xoá script Playwright cũ; chuyển hẳn từ vựng sang HSK 3.0 cấp 1–9, giữ tiến độ (v50–52, xoá dữ liệu HSK 2.0); rà 137 điểm ngữ pháp HSK 5–6 và đáp án nhiễu bài điền từ (v53); sửa 81 cách đọc sai theo danh sách HSK 3.0 (v54); câu ví dụ có âm thanh và bản dịch cho mọi từ cấp 1–9 trừ 〇 và 自杀 (v55, v57, v58, tổng khoảng 3.800 câu Claude dịch); khớp 10 từ đổi dạng 儿 (v56); sửa lỗi đảo hỏi lặp một từ (v59).
- **Gợi ý việc tiếp theo** (chủ repo chọn): nghe chép từ câu kể lại của hội thoại; thêm bài hội thoại HSK 5 (hiện 4 bài); đề tự sinh phần đọc/viết cấp 3–4 (Phase 5b); thử kỹ trên điện thoại thật.
- **Nên làm khi rảnh:** chạy `/graphify . --update` vì graph còn từ 2026-12-10 (chưa có HSK 3.0, `build-hsk3.mjs`, các thay đổi trong `srs.js`).
- **Lưu ý khi thử trên localhost:** service worker và bộ nhớ đệm trình duyệt hay giữ bản JS cũ. Gỡ SW, xoá caches, `fetch(<tệp>, {cache:'reload'})` các tệp vừa sửa rồi mới tải lại; nếu vẫn cũ thì kiểm tra hàm bằng `await import('/js/<tệp>.js?t=' + Date.now())`.

## Trạng thái hiện tại (cập nhật 2026-12-17)
- **Đã xong:**
  - Phase 1–3: SRS từ vựng; câu ví dụ có âm thanh và 3 dạng luyện câu; ngữ pháp.
  - **Luyện câu xoay vòng (2026-12-17, đã deploy ở v49):** trước đây mỗi lượt luôn lấy 10 từ có ease thấp nhất và không ghi lại gì, nên lặp mãi khoảng 20 câu. Giờ mỗi câu trả lời được ghi `meta.seen[<id câu>] = thời điểm` (đồng bộ cùng `meta`; gộp hai máy lấy thời điểm mới hơn; `pruneMeta` bỏ mục quá 120 ngày). Một lượt (`makeSession` trong `views/practice/practice.js`): tối đa 3 từ khó (`WEAK_SLOTS`, chọn ngẫu nhiên trong 15 từ yếu nhất: ease thấp hoặc vừa quên trong 14 ngày), rồi các từ đã học có câu chưa gặp/lâu chưa gặp nhất; bỏ qua 30 câu gần nhất (`RECENT`) khi còn câu khác; hết mới lấy câu gần đây hoặc từ chưa học. Kho câu (HSK 3.0, v55): cấp 1–4 có 3.427 câu khác nhau, mọi từ cấp 1–4 trừ 〇 đều có câu; cấp 5–9 cũng đã đủ (v57–58), chỉ còn 〇 và 自杀 không có câu.
  - **Ngữ pháp HSK 5–6 (2026-12-10, đã deploy ở v45):** đủ 413 điểm của GF0025-2021 (cấp 5: 71, cấp 6: 66; cấp 6 không có id `6-47` trong nguồn). Claude tự soạn, không qua Codex. Nguồn cấp 5–6 không có `grammar_tags`/`pattern`, nên câu có âm thanh (`sid`) được chọn tay; `tools/build-grammar.mjs` bỏ kiểm tra tag cho cấp ≥ 5. Đáp án nhiễu của bài điền từ: thêm nhóm trong `markerGroups` (`js/grammar.js`). Ghi chép: [p5a-ngu-phap-5-6.result.md](docs/briefs/p5a-ngu-phap-5-6.result.md).
    - **Đã rà soát (2026-12-17, đã deploy ở v53–54):** Claude đọc lại cả 137 điểm. Sửa pinyin 大都 (dàdōu), giải thích 5-32, 5-58, 6-38, 6-54 (thay ví dụ đầu bằng hai câu ghép nối bằng dấu chấm phẩy), bản dịch 5-15, 5-57, 5-58, 6-52. Bài điền từ: `markerGroups` (`js/grammar.js`) giờ gộp mọi nhóm chứa chữ đánh dấu, thêm các cặp loại trừ để đáp án nhiễu không điền vừa câu (ví dụ 将 cho 偷偷, 就 cho 因而, 啊/喂 cho 算了); vẫn đủ 185 câu điền từ dùng được. Chi tiết: [p5a-ngu-phap-5-6.result.md](docs/briefs/p5a-ngu-phap-5-6.result.md).
  - Chạm vào một từ trong câu để xem và lưu vào sổ từ.
  - Tab Tổng quan (làm lại 2026-12-08, brief UI-15..18): thẻ đầu có ngày, chuỗi học, 7 ngày trong tuần, lời nhắc giữ chuỗi và kỷ lục; thẻ "Hôm nay" có nút bắt đầu theo mức ưu tiên và 5 hàng bấm được (thay cho 5 thẻ cũ); tiến độ mỗi cấp là thanh chia đoạn có trục 0→tổng và vạch hiện tại, ẩn cấp đã tắt, làm mờ cấp chưa tới. Đã bỏ thẻ 30 ngày và số đếm cạnh tên cấp.
  - Menu tài khoản (avatar và tên).
  - Cài đặt (2026-12-10, đã deploy ở v48): các thẻ "Giao diện và âm thanh" (các ô chọn dùng menu kính tự vẽ trong settings.js vì menu gốc của hệ điều hành không theo theme; `<select>` ẩn vẫn giữ giá trị và sự kiện change), "Mục tiêu mỗi ngày" (từ mới, ngữ pháp, hội thoại, luyện câu; mỗi mục một hàng), "Học từ", cài app; "Nguồn dữ liệu và giấy phép" là `<details>` thu gọn (vẫn đủ nội dung theo CC BY-SA). Đã bỏ sao lưu/nhập tay vì đã có đồng bộ Google.
  - Tách view, liquid glass, 5 theme, viên kính trượt trên thanh tab. Hiệu ứng khúc xạ (`js/glass.js`) chỉ còn ở header và thanh tab, vì trên thẻ Tổng quan nó in bóng chữ phía trên.
  - Tên miền riêng.
- **Đã bỏ (2026-12-05):** tính năng "Đánh dấu từ/điểm đã biết" (view `restore`, chế độ đánh dấu nhanh ở Ngữ pháp). Chủ repo không cần. `restoreCards` trong `srs.js` vẫn giữ vì Luyện câu dùng.
- **Tối ưu trước Phase 4 (2026-12-07, brief UI-11..13):**
  - Tổng quan: mỗi thẻ một số chính (việc cần làm ngay) + dòng phụ; ô số đổi màu theo theme (`--stat-*` trong tokens.css, `.hot` chỉ khi có việc đến hạn).
  - Ngữ pháp: chỉ mở cấp đang học (cấp đầu còn điểm chưa học), các cấp khác thu gọn; tìm kiếm/lọc thì mở hết.
  - Luyện câu: đáp án nhiễu trong `views/practice/distractors.js`; số đáp án "gần" theo cấp người học (≤HSK2: 1, HSK3: 2, ≥HSK4: 3).
  - Âm thanh có nguồn dự phòng (xem mục Công nghệ).
- **Kết nối My Island (2026-12-07):** app đảo của chủ repo (Rust + WebView2, repo MyTask `windows/island`, nhánh `feature/my-island`). Easy Hanyu là một trang trên đảo (viên `学 N từ cần ôn`, trang "Ôn tiếng Trung", `Ctrl + Alt + H`); bấm Ôn ngay mới mở bảng WebView chứa `island.html` (nền đen theo đảo qua `[data-host=island]` trong tokens.css). Đăng nhập qua `island-auth.html` trên trình duyệt, token về đảo qua 127.0.0.1. Cài đặt đảo là cửa sổ Rust (bấm icon khay), không còn menu chuột phải, cài lần đầu không bắt đăng nhập. Chi tiết: [docs/island-integration.md](docs/island-integration.md).
- **Phase 4 (hội thoại), phần chính đã xong và đã deploy:**
  - Chủ repo đã có bộ giáo trình 新HSK教程 1, 2, 3, 4A, 4B (HSK 3.0, FLTRP). PDF và chữ OCR để ngoài repo vì có bản quyền (máy nhà: `D:\Claude Workspace\Content\Tài liệu HSK\`); sách bài tập và audio ở baulchino.com/new-hsk-books-2026 (trang cá nhân, không phải NXB).
  - Đã đọc hết và ghi chép: [docs/hsk30-course/](docs/hsk30-course/README.md) có tóm tắt từng quyển và `vocab-hsk30-course.json` (1.726 từ, pinyin, nghĩa Việt). Chốt hướng: theo khung giáo trình (chủ đề, từ, ngữ pháp từng bài) nhưng **tự soạn lời thoại và nhân vật**, âm thanh `edge-tts`; không đưa câu chữ/audio của sách vào repo.
  - **P4-2 (2026-12-08):** tab Hội thoại (`#hoi-thoai`), Từ điển là nút kính lúp trên header.
  - **P4-3 (2026-12-08):** 18 bài trong `data/dialogues/` (6 chủ đề: Đi lại, Ăn uống, Mua sắm, Sức khoẻ, Chỗ ở, Xã giao × Dễ/Vừa/Khó). Mỗi bài có cấp HSK 3.0 (`hsk` trong `index.json`, theo quyển giáo trình bám theo: Q3 → 3, Q4A/Q4B → 4); danh sách gom theo cấp, chỉ mở sẵn cấp đang học như tab Ngữ pháp. Tiến độ và thẻ mẫu câu nằm trong store (`D`) và đồng bộ Firebase; hoàn thành bài thì mẫu câu vào SRS, ôn ở đầu tab Hội thoại; Tổng quan có thẻ Hội thoại. Thêm/sửa bài: xem [p4-2a-noi-dung.result.md](docs/briefs/p4-2a-noi-dung.result.md); kiểm tra bằng `node tools/check-dialogues.mjs`.
  - **P4-4 + P4-5 (2026-12-08, đã deploy):** mỗi bài giáo trình một hội thoại tự soạn, làm từ 4B ngược về 1. Brief chung: [p4-4-hoi-thoai-theo-quyen.md](docs/briefs/p4-4-hoi-thoai-theo-quyen.md). Tệp `data/dialogues/q<quyển>-<bài>.json`, chủ đề "Giáo trình <quyển>" trong index (script gộp index một lần `merge-dialogue-index.mjs` đã xoá 2026-12-17; bài mới thêm index bằng `dialogue-from-text.mjs`). Đã xong cả 5 quyển (68 bài; tổng 86 bài hội thoại). Rà soát lời thoại (P4-5): Codex đọc lại 56 bài, Claude đọc 12. `check-dialogues.mjs` sạch, đủ âm thanh cho cả 86 bài. Danh sách bài dùng thẻ bo góc (UI-14), mỗi cấp HSK một thẻ, chủ đề là mục bên trong, thanh tiến độ 4 bước liền một dải. Sửa chữ Hán của một dòng thì chạy `node tools/stale-dialogue-audio.mjs` (xoá âm thanh các dòng khác HEAD) rồi `build-dialogue-audio.mjs`.
  - **P4-6 (2026-12-10, đã deploy ở v43):** thêm 14 bài HSK 3–5 do Claude soạn, 4 chủ đề mới: Sân bay và đi xa, Ngân hàng và giấy tờ, Công sở, Dịch vụ và khiếu nại. Tổng **100 bài** (HSK 1: 15, 2: 15, 3: 31, 4: 36, 5: 3). Soạn bài mới nhanh bằng `tools/dialogue-from-text.mjs` (dạng chữ gọn → JSON, pinyin câu ghép từ token); bài `hsk ≥ 5` được tính thêm từ `data/hsk2/5.json`. Kết quả: [p4-6-them-hoi-thoai.result.md](docs/briefs/p4-6-them-hoi-thoai.result.md).
  - **P4-7 (2026-12-10, đã deploy ở v43):** chủ đề "Du lịch và danh thắng", 9 bài HSK 3–5 do Claude soạn, đặt ở địa danh thật: Cố Cung, trà Long Tỉnh ở Tây Hồ, Bến Thượng Hải, lên kế hoạch đi Tây An, Trường Thành Bát Đạt Lĩnh, Binh mã dũng, chùa Linh Ẩn, phố Hồi Dân, mất hộ chiếu. Tổng **109 bài** (HSK 1: 15, 2: 15, 3: 34, 4: 41, 5: 4). Kết quả: [p4-7-du-lich.result.md](docs/briefs/p4-7-du-lich.result.md).
  - **Mục tiêu luyện câu mỗi ngày (2026-12-10, đã deploy ở v48):** `cfg.practicePerDay` (mặc định 1, chọn 0–5 trong Cài đặt). Một bài là một lượt 10 câu làm hết; số bài xong trong ngày lưu ở `meta.days[d].ps` (đồng bộ cùng `meta`, gộp giữa hai máy lấy số lớn hơn như `p`). Tổng quan tính bài còn lại vào "Hôm nay: N việc", hàng Luyện câu nổi bật khi chưa đạt, bấm vào bắt đầu luôn (`practice-start`); tab Luyện câu hiện "Hôm nay: x / y bài".
  - **Mục tiêu hội thoại mỗi ngày (2026-12-10, đã deploy ở v43):** `cfg.dialogueNewPerDay` (mặc định 1, chọn 0–5 trong Cài đặt, 0 là tắt, đồng bộ cùng `cfg`). Một bài tính khi xong cả 4 bước; đếm theo `ts` của bài có `step 4` rơi vào hôm nay (bài đã xong không cập nhật `ts` nữa khi học lại). Tổng quan thêm "N bài mới" vào hàng Hội thoại và nút bắt đầu; bấm vào mở thẳng bài tiếp theo (bài đang dở, rồi bài chưa học đầu tiên ở cấp thấp nhất). Tab Hội thoại hiện "Hôm nay: x / y bài mới".
  - Codex trên máy nhà báo hết hạn giấy phép (`403 license_expired`, 2026-12-08); máy khác có thể dùng tài khoản Codex khác, kiểm tra `codex exec` chạy được trước khi giao. Khi giao Codex đọc tài liệu lớn: chia nhỏ (khoảng 5 bài một lượt), tối đa 2 lượt song song, yêu cầu ghi tệp UTF-8.
- **Phase 5a, từ vựng HSK 3.0 (2026-12-17, đã deploy ở v50, kiểm tra trên web thật):** thay hẳn danh sách HSK 2.0 bằng HSK 3.0 cấp 1–9 (10.954 từ; cấp 7–9 gộp thành cấp 7, hiện "7–9" qua `levelName` trong `js/data.js`). Chi tiết ở mục 5a trong [PLAN.md](PLAN.md).
  - **Dữ liệu:** `node tools/build-hsk3.mjs` tạo `data/hsk3/1..7.json`, `js/word-levels.js` và `data/hsk3/dropped.json` (491 từ HSK 2.0 bị bỏ) và `renamed.json` (10 từ đổi dạng). Cần `tools/.cache/hsk30.csv` (ivankra/hsk30) và `complete-hsk.json` (complete-hsk-vocabulary, để lấy pinyin có dấu cách và thứ tự tần suất); chạy lại thì giữ nguyên pinyin, nghĩa, Hán Việt và thứ tự của lần tạo trước (đọc chính `data/hsk3/` và `dropped.json`), chỉ điền từ mới. Lần tạo đầu lấy nghĩa và Hán Việt từ dữ liệu HSK 2.0 cũ. Nghĩa 27 cụm từ và Hán Việt ~400 chữ CVDICT/dữ liệu cũ không có do Claude viết trong `tools/hsk3-extra.json`. Câu ví dụ: `build-sentences.mjs` và `build-gloss.mjs` giờ ghi vào `data/sentences/hsk3/`, `data/gloss/hsk3/`, chỉ dùng câu đã có bản dịch tiếng Việt (cấp 1–4: ~92% từ có câu; cấp 6: 60%; cấp 7–9: 54%).
  - **Sửa cách đọc (2026-12-17, đã deploy ở v54):** nguồn đôi khi chọn cách đọc hiếm (说 shuì, 跑 páo, 令 líng, 查 zhā…), kéo theo nghĩa sai; một số lỗi có từ dữ liệu HSK 2.0 cũ. `build-hsk3.mjs` giờ đối chiếu với cách đọc trong `hsk30.csv` (bỏ qua khác biệt thanh nhẹ và biến điệu 一/不): lệch thì lấy cách đọc của danh sách, tách âm tiết theo CVDICT và chọn lại nghĩa theo cách đọc đó. Đã sửa 81 từ; `tools/hsk3-extra.json` có thêm mục `pinyin` cho vài từ phải tách âm tiết bằng tay. Đổi `lu:è` thành `lüè`.
  - **Giữ tiến độ:** thẻ khoá theo chữ Hán nên từ đã học vẫn là đã học dù đổi cấp. `reviewLevels()` (srs.js) = cấp đang bật + mọi cấp có từ đã học: từ đã học luôn được ôn, từ mới chỉ lấy ở cấp đang bật. `moveDroppedWords()` chuyển thẻ của từ bị bỏ sang Sổ từ (chạy lúc mở app, sau mỗi lần kéo dữ liệu, và ở đảo). Đồng bộ tự ghi lại shard theo cấp mới (vòng lặp "shard thiếu thẻ" trong `pull`), thêm `L7`.
  - **Sửa lỗi lặp thẻ (2026-12-17, v59):** từ đã lưu vào Sổ từ thời HSK 2.0 mà nay có trong HSK 3.0 (ví dụ 鸟巢) có hai thẻ; chấm điểm luôn ghi vào thẻ cấp HSK nên thẻ Sổ từ mãi đến hạn, đảo hỏi lại không dứt. `moveDroppedWords` giờ gộp các từ này vào thẻ HSK (giữ thẻ mới hơn) và xoá khỏi Sổ từ; `savedWord`/`savedWords` bỏ qua mọi từ đã có cấp HSK.
  - **Đảo My Island:** không cần sửa phía Rust. `island.html` tải từ web nên tự lên bản mới; `js/island.js` dùng `reviewLevels`, `moveDroppedWords`, nhãn "7–9"; tin nhắn gửi đảo giữ nguyên (đã thử trên localhost 2026-12-17).
  - **Tổng quan (đã deploy ở v51–52):** bỏ chữ "· HSK 3.0" ở tiêu đề tiến độ Từ vựng và Ngữ pháp vì cả hai đã cùng chương trình.
  - **Đã xoá dữ liệu HSK 2.0 (2026-12-17, đã deploy ở v52):** `data/hsk2/`, `data/sentences/hsk2/`, `data/gloss/hsk2/` (khoảng 3,7 MB; vẫn còn trong lịch sử git). Bỏ luôn `cfg.program` và tham số `program` của `loadLevels`. `check-dialogues.mjs` giờ đối chiếu với danh sách HSK 3.0. Máy còn mở bản cũ sẽ lỗi tải từ/câu cho tới khi mở lại app để lên bản mới.
  - **Giai đoạn chuyển tiếp:** máy còn chạy bản cũ mà nhận `cfg.levels` có 7 sẽ lỗi tải từ cho tới khi tự cập nhật bản mới; bản cũ ghi đè shard theo cách chia cũ, bản mới tự ghi lại ở lần kéo sau (không mất thẻ).
- **Câu ví dụ và từ đổi dạng (đợt chốt 2026-12-17, đã xong):**
  1. **Câu ví dụ cho từ còn thiếu:** cấp 1–4 **đã xong (2026-12-17, đã deploy ở v55–56)**: 285 câu no7z có sẵn âm thanh, Claude dịch vào `data/sentences/vi-src/hsk3-L1-4-0{1,2,3}.json`; giờ cấp 1–4 chỉ còn 〇 không có câu. `build-sentences.mjs` giữ nguyên câu đã chọn trước đó của mỗi từ (lịch sử Luyện câu theo id câu vẫn đúng), chỉ bổ sung cho từ thiếu hoặc mới có 1 câu. Cấp 5–6 **đã xong (2026-12-17, đã deploy ở v57)**: 913 câu Claude dịch trong `hsk3-L5-6-0{1..6}.json`; giờ cấp 5 chỉ còn 自杀, cấp 6 đủ, cấp 7–9 có câu cho 3.257/5.602 từ (tăng nhờ câu mới). 272 từ có thêm câu thứ hai, không từ nào mất câu cũ.
  2. **Khớp từ đổi dạng: đã xong (2026-12-17, đã deploy ở v56).** Chỉ khớp cặp thật sự cùng từ, khác ở 儿 (10 từ: 玩→玩儿, 聊天→聊天儿, 面条→面条儿, 小偷→小偷儿, 名牌→名牌儿, 胡同→胡同儿, 使劲儿→使劲, 墨水儿→墨水, 摊儿→摊, 纽扣儿→纽扣), ghi ở `data/hsk3/renamed.json` (cũ → [mới, pinyin, nghĩa, Hán Việt]) do `build-hsk3.mjs` tạo. Cặp khác từ như 夏→夏天, 第一→第 vẫn để ở Sổ từ. `moveDroppedWords` chuyển thẻ sang từ mới (giữ thẻ mới hơn), kể cả bản đã nằm trong Sổ từ từ v50 (xoá khỏi Sổ từ). Kèm sửa: 4 mục HSK 3.0 trước bị bỏ sót vì nguồn ghi 称1/面1/…极了/…分之… nay đã có (面, 称 cấp 2; 极了 cấp 3; 分之 cấp 4); tổng 10.954 từ, 491 từ HSK 2.0 bị bỏ.
- **Câu ví dụ cấp 7–9 (chốt 2026-12-17, đã xong và đã deploy ở v58):** Claude dịch 2.594 câu no7z có âm thanh trong `data/sentences/vi-src/hsk3-L7-01..20.json` (mỗi đợt 130 câu, từ thông dụng trước). Giờ cấp 7–9 có câu cho đủ 5.602 từ; toàn bộ HSK 3.0 chỉ còn 〇 và 自杀 không có câu. 454 từ có thêm câu thứ hai, không từ nào mất câu cũ. `data/sentences/hsk3/7.json` nặng khoảng 3 MB (chỉ tải khi xem câu ví dụ của từ cấp 7–9 hoặc bật cấp 7–9 trong Luyện câu).
- **Việc còn tồn (rà 2026-12-17; làm xong việc nào thì xoá dòng đó và ghi vào "Đã xong"):**
  - **Chưa thử trên điện thoại thật:** thanh tab dưới đáy, hiệu ứng viên kính, đăng nhập kiểu chuyển trang, bàn phím ảo, cảm ứng và câu dài ở Luyện câu, Safari/WebKit.
  - **Hội thoại:** thêm bài HSK 5 (hiện 4 bài); đưa câu kể lại thành bài nghe chép.
  - **Giáo trình:** chưa đối chiếu số track trong sách với tên tệp audio trên baulchino.com.
- **Tạm gác:**
  - Phase 5 (thi thử HSK 3.0, thi chính thức từ 13/12/2026): không có đề mẫu nào dùng hợp pháp được (đề CTI/HSK Mock và đề thương mại có bản quyền; lưu ở Firebase thay vì git cũng không đổi được điều đó). Đã xong: 5a từ vựng HSK 3.0 (v50) và ngữ pháp cấp 5–6. Còn lại: 5b đề tự sinh phần đọc/viết cấp 3–4; 5c nghe; 5d viết câu/nói; có thể thêm "Đề của tôi" (người dùng tự nhập đề riêng, lưu trong `users/{uid}`).
  - Nút "Cập nhật hồ sơ" trong menu tài khoản, hiện đang gắn nhãn "Sắp có".
