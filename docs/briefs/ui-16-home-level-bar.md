# UI-16: Tổng quan bỏ dòng gợi ý, thanh tiến độ theo cấp kiểu thanh bài hội thoại

Chỉ sửa `views/home/home.js` và `views/home/home.css`. Không tăng `CACHE_NAME`, không commit. Chạy `node --check views/home/home.js`. Ghi kết quả ngắn vào `docs/briefs/ui-16-home-level-bar.result.md`.

## 1. Bỏ dòng phụ kiểu gợi ý trong thẻ "Hôm nay"
- Hàng Luyện câu: bỏ dòng phụ "10 câu mỗi lượt".
- Hàng Sổ từ: bỏ dòng phụ "Chạm vào từ trong câu để lưu".
- Giữ các dòng phụ là số liệu (ví dụ "0 đã học", "N từ mới", "N / T bài đã xong").

## 2. Thanh "Tiến độ theo cấp" đổi sang kiểu thanh hoàn thành bài của tab Hội thoại
Hiện `levelBar()` vẽ một stepper (đường kẻ, chấm tròn đánh số, mũi tên đỏ). Đổi thành thanh viên thuốc chia ô giống `.dialogue-bar` / `.dialogue-seg` trong `views/dialogue/dialogue.css` (đọc để chép kiểu, **không** import hay sửa tệp đó; tạo class riêng `home-bar`/`home-seg` trong home.css):
- Một thanh bo `var(--radius-pill)`, nền `var(--seg-track)`, chia đều thành N ô (Từ vựng: 6 ô HSK 1–6; Ngữ pháp: 4 ô HSK 1–4). Chữ trong mỗi ô là "HSK n", cỡ `var(--text-2xs)`, đậm 600, căn giữa; ô đã phủ màu chữ `var(--seg-ink)`, chưa phủ `var(--mut)`.
- **Phần tô** là một dải liên tục từ trái, rộng = vị trí tiến độ đang tính (`pos` hiện có trong `levelBar`, 0–1) × 100%, gradient giống dialogue-bar: `linear-gradient(90deg,var(--fill),color-mix(in srgb,var(--fill) 78%,var(--seg-shade)))`. Màu `--fill` theo tỉ lệ tổng: `pos` ≤ 25% → `--seg-1`, ≤ 50% → `--seg-2`, ≤ 75% → `--seg-3`, còn lại `--seg-4`. Khi `pos` = 0 không tô gì.
- Một ô được coi là "đã phủ" (chữ `--seg-ink`) khi phần tô phủ quá nửa ô.
- Cấp đang tắt (`off`, chỉ có ở Từ vựng): chữ trong ô mờ (`opacity:.45`), không gạch, không đổi màu nền.
- Giữ nguyên dòng đầu (tên + "learned / size") và dòng ghi chú dưới thanh ("Đang ở **HSK n**: x / y · …"). Giữ `role="img"` và `aria-label` đầy đủ như hiện tại trên thanh; các ô `aria-hidden`.
- Thanh cao khoảng như dialogue-bar (padding ô `2px 0`), có `margin-top` nhỏ. Trên điện thoại (≤600px) ô 6 cấp vẫn đọc được chữ "HSK n"; nếu chật thì cho phép chỉ hiện số "n" bằng CSS trong khối `@media` cuối tệp (không đổi HTML theo kích thước).
- Xoá toàn bộ CSS `.home-stepper*` không còn dùng. Không ghi mã màu, chỉ token.
