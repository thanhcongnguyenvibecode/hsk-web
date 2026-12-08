# P4-3: đồng bộ tiến độ Hội thoại và ôn mẫu câu bằng SRS (giao Codex)

Bản thử P4-2 đã chạy tốt ([p4-2-hoi-thoai-ban-thu.md](p4-2-hoi-thoai-ban-thu.md), [p4-2bc kết quả](p4-2bc-tab-hoi-thoai.result.md)). Giờ làm hai việc còn để lại. Đọc `docs/design-system.md` trước khi sửa CSS/HTML; mọi chữ trên giao diện là tiếng Việt.

## Phạm vi tệp được sửa
`js/store.js`, `js/sync.js`, `views/dialogue/dialogue.{html,css,js}`, `views/home/home.{html,js,css}` (chỉ phần mục 3). **Không** sửa `data/dialogues/**` (Claude đang soạn thêm bài song song; số bài sẽ tăng, code không được giả định 6 bài), không tăng `CACHE_NAME`/`DATA_VERSION`, không commit.

## 1. Dữ liệu Hội thoại nằm trong store và đồng bộ Firebase
- `js/store.js`: thêm `export let D = { lessons: {}, cards: {} }` (dùng `Object.create(null)` như `G`/`X`).
  - `D.lessons[lessonId] = { step: 0..4, ts }` (thay cho `localStorage['hsk-dialogue']`).
  - `D.cards['<lessonId>#<patternIndex>'] = [due, ivl, ease, reps, lap, ts]` (định dạng thẻ SRS chung, xem CLAUDE.md).
  - Lưu `D` trong cùng bản ghi local như `S/G/X` (`saveLocal`/`readLocal`); khi khách đăng nhập (`useAccount`) gộp `D` của khách vào như `G`.
  - Hàm gộp `mergeDialogue(remote, target = D)`: `lessons` giữ bản có `ts` lớn hơn (bằng nhau thì `step` lớn hơn); `cards` dùng `mergeCards`. Trả về đã đổi hay chưa.
  - **Chuyển dữ liệu cũ:** nếu `localStorage['hsk-dialogue']` còn, gộp vào `D.lessons` một lần (bỏ mục sai dạng), đánh dấu bẩn `'D'`, rồi xoá khoá cũ. `hsk-dialogue-display` (công tắc pinyin/nghĩa) giữ nguyên, chỉ lưu máy.
- `js/sync.js`: thêm `'D'` vào `KEYS`, tài liệu Firestore `users/{uid}/srs/D` = `{ lessons, cards }`. Pull: gộp, đánh dấu bẩn nếu máy này có bản mới hơn (như `G`). Flush: ghi bằng transaction gộp lại như `saveWordBook` (hai máy cùng học). Báo `onUpdate({ dialogueChanged })` khi pull làm đổi dữ liệu.
- `js/app.js` **không** thuộc phạm vi; nếu cần gọi làm mới view Hội thoại khi `dialogueChanged`, export một hàm `refreshDialogue()` trong dialogue.js và ghi trong tệp kết quả để Claude nối vào app.js.
- `firestore.rules` đã cho phép mọi tài liệu dưới `users/{uid}`, không cần sửa.

## 2. Mẫu câu vào SRS
- Khi người học bấm **Hoàn thành bài** (bước 4 xong lần đầu), tạo thẻ cho mọi `patterns[i]` của bài chưa có thẻ: `[today(), 0, 250, 0, 0, Date.now()]` (đến hạn hôm nay, coi như thẻ mới). Dùng `today()` và `gradedCard()` từ `js/srs.js`. Đánh dấu bẩn `'D'` qua `markDirty('D')`.
- Ở màn danh sách Hội thoại, trên cùng có thẻ **Ôn mẫu câu**: số thẻ đến hạn; nút "Ôn N mẫu câu" (ẩn/disabled khi 0, kèm dòng "Hôm nay không có mẫu câu đến hạn").
- Phiên ôn (trong view Hội thoại, không phải tab mới): lần lượt các thẻ đến hạn, sắp theo `due`.
  - **Mặt trước:** câu tiếng Việt của dòng gốc (`lines[pattern.line].vi`) và gợi ý mẫu `pattern.vi`. Nút "Xem đáp án" và nút phát âm thanh dòng gốc (người học có thể nghe trước nếu muốn — để nút "Nghe" ở mặt sau là đủ, mặt trước chỉ có chữ).
  - **Mặt sau:** `pattern.zh`, rồi dòng gốc đầy đủ (chữ Hán dạng token bấm được như bước Lời thoại, pinyin, nghĩa), tên bài, nút phát thường/chậm. Tự phát dòng gốc một lần khi lật (lỗi autoplay thì im lặng).
  - **Chấm:** 4 nút như tab Học từ (xem `views/learn/learn.js` dùng lớp `.grade` và nhãn nào; dùng y nhãn đó), chấm bằng `gradedCard(card, g)`; `g === 0` thì đưa thẻ về cuối phiên một lần nữa như Học từ làm.
  - Hết phiên: dòng tổng kết ngắn + nút về danh sách.
  - Dữ liệu bài: tải `data/dialogues/<id>.json` khi cần, nhớ trong bộ nhớ (một `Map`), thẻ trỏ tới bài/mẫu không còn thì bỏ qua (không xoá).
- Ở danh sách bài, dòng trạng thái mỗi bài thêm "· N mẫu câu" khi bài đã có thẻ mẫu câu.

## 3. Tổng quan
Trong `views/home`, thêm số mẫu câu đến hạn vào thẻ phù hợp nhất (đọc `home.html`/`home.js` để chọn; nếu có thẻ Ngữ pháp/Luyện câu thì thêm một thẻ nhỏ "Hội thoại" cùng kiểu: số chính = mẫu câu đến hạn, dòng phụ = số bài đã xong / tổng số bài nếu đã tải index, bấm vào mở `#hoi-thoai`). Giữ quy tắc "mỗi thẻ một số chính", `.hot` khi có việc đến hạn. Nếu thêm thẻ phá bố cục lưới ở 375px, báo lại trong tệp kết quả thay vì ép.

## Xong thì
Ghi `docs/briefs/p4-3-dong-bo-mau-cau.result.md`: đã làm gì, tệp đã sửa, việc Claude cần nối (app.js), điểm băn khoăn. Chạy `node --check` cho các tệp JS đã sửa.
