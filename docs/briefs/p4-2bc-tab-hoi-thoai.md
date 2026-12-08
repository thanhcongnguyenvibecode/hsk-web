# P4-2b + P4-2c: thanh tab mới và view Hội thoại (giao Codex)

Đọc đầy đủ đặc tả trong [p4-2-hoi-thoai-ban-thu.md](p4-2-hoi-thoai-ban-thu.md), mục **2b** và **2c**, cùng định dạng dữ liệu ở mục **2a** (`data/dialogues/index.json`, `data/dialogues/<lesson-id>.json`, âm thanh `data/dialogues/audio/<lesson-id>/<n>.mp3` và `<n>-slow.mp3`, `n` tính từ 0 theo chỉ số dòng). Đọc thêm `docs/design-system.md` trước khi viết CSS/HTML.

Làm 2b trước rồi 2c, trong cùng một lượt.

## Phạm vi tệp được sửa
- 2b: `index.html`, `js/app.js`, `js/main.js`, `css/components.css`, `css/phone.css`, `views/dict/*` (chỉ nếu thật cần).
- 2c: `views/dialogue/dialogue.html`, `views/dialogue/dialogue.css`, `views/dialogue/dialogue.js` (tạo mới), `sw.js` (chỉ thêm 3 tệp view vào `shell`, và cache âm thanh `data/dialogues/audio/` khi phát — xem dưới).
- **Không** sửa/tạo gì trong `data/dialogues/` (Claude đang soạn song song; có thể chưa có tệp khi bạn làm — code theo đặc tả, xử lý lỗi tải bằng thông báo tiếng Việt).
- **Không** tăng `CACHE_NAME` hay `DATA_VERSION`. Không commit.

## Ghi chú thêm so với đặc tả
- 2b: nút Từ điển trong header là `button#dict-button` (icon kính lúp hiện có ở tab, `aria-label="Từ điển"`), đặt ngay trước `.account-area` trong `.top .row`; dùng lớp `.active` khi đang ở view dict giống `#account-button` khi ở Cài đặt. Đặt `PARENT.dict = null`. Thêm `<link rel="stylesheet" href="./views/dialogue/dialogue.css">`. Mọi nơi đang gọi `showTab('dict')` (initHome → wordbook) vẫn chạy.
- 2c, token trong bong bóng: `button.sentence-token` với `data-word`, `data-pinyin`, `data-meaning`, `data-source=""` (để trống: sổ từ chỉ tra nguồn với id câu ví dụ). Popover dùng sẵn trong `js/word-popover.js`, không cần import gì thêm. Dấu câu render là chữ thường, không phải nút. Xử lý phím Enter/Space trên token như `views/practice/practice.js:220`.
- 2c, âm thanh: tự quản lý một `Audio` trong dialogue.js (đường dẫn tương đối `data/dialogues/audio/...`, dùng `new URL('../../data/dialogues/...', import.meta.url)`), có hàm dừng và đăng ký dừng khi `stopAudio()` của app được gọi — cách đơn giản: export thêm `stopDialogue()` và gọi nó trong `showTab` của app.js khi đổi tab (cạnh `stopAudio()`). Tốc độ chậm dùng tệp `-slow.mp3`. Chế độ nhắc lại cần thời lượng: lấy `audio.duration` sau `loadedmetadata`.
- 2c, dữ liệu: tải bằng `fetch` với `?v=` lấy `DATA_VERSION` từ `js/data.js` nếu có export, nếu không thì dùng `CACHE_NAME` từ `js/cache.js`.
- `sw.js`: âm thanh hội thoại nằm dưới `data/`; kiểm tra cách `sw.js` đang xử lý `dataPath` và bảo đảm mp3 trong `data/dialogues/audio/` được cache sau lần phát đầu (dùng `audioCache` hoặc cache dữ liệu hiện có, chọn cách ít sửa nhất). Chú ý trình duyệt gửi request `Range` cho `<audio>`: nếu cache, trả về toàn bộ tệp (200) là chấp nhận được; hoặc fetch blob rồi phát bằng object URL như `js/audio.js`.
- Giao diện: không ghi mã màu, dùng token trong `css/tokens.css`; cần màu mới thì báo lại trong phần tóm tắt thay vì sửa tokens.css. Quy tắc điện thoại ở khối `@media(max-width:600px)` cuối `dialogue.css`. Bong bóng vai A trái, vai B (và C) phải. Chữ Hán dùng lớp `hz` và `lang="zh-CN"`.
- Mọi chữ trên giao diện là tiếng Việt.

## Xong thì
Ghi tóm tắt ngắn những gì đã làm, các tệp đã sửa và điểm còn băn khoăn vào `docs/briefs/p4-2bc-tab-hoi-thoai.result.md`.
