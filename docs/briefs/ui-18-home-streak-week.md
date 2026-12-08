# UI-18: Tổng quan: khối đầu trang gồm ngày, chuỗi và tuần này

Chủ repo chọn hướng A. Web **không** làm huy hiệu/thành tích; khối này chỉ cho thấy học đều và khích lệ giữ nhịp.

Chỉ sửa `views/home/home.html`, `views/home/home.css`, `views/home/home.js`. Không tăng `CACHE_NAME`, không commit. Chạy `node --check views/home/home.js`. Ghi kết quả ngắn vào `docs/briefs/ui-18-home-streak-week.result.md`.

## Khối đầu trang (thay `#home-greeting` hiện có, nằm trên thẻ "Hôm nay")
```
┌───────────────────────────────────┐
│ Thứ Ba, 8/12            🔥 5 ngày │
│ T2  T3  T4  T5  T6  T7  CN        │
│ ●   ◉   ○   ○   ○   ○   ○         │
│ Học hôm nay để giữ chuỗi 5 ngày   │
└───────────────────────────────────┘
```
- Là một thẻ `article.card` (`#home-streak-card`), rộng hết lưới như `home-wide`, đặt đầu `.home-grid` (hoặc ngay trên nó). Bỏ hẳn dòng "Bắt đầu chuỗi mới hôm nay" cũ.
- **Hàng 1:** trái là ngày ("Thứ Ba, 8/12", giữ kiểu `home-date`); phải là chuỗi: 🔥 + số ngày đậm lớn màu `var(--red)` + chữ "ngày". Chuỗi = 0 thì hiện "🔥 0" mờ (`var(--mut)`).
- **Hàng 2: tuần này** (Thứ Hai → Chủ Nhật của tuần chứa hôm nay, dùng cùng cách tính ngày của file: `today()`, `dayDate()` theo UTC). 7 cột đều nhau, mỗi cột: nhãn T2…T7, CN (`var(--text-xs)`, `var(--mut)`) trên, chấm tròn dưới:
  - ngày đã học (`total(meta.days[day]) > 0`): chấm đặc `var(--red)`;
  - hôm nay: vòng viền `var(--red)` dày 2px (đặc nếu đã học), nhãn ngày đậm `var(--ink)`;
  - ngày đã qua chưa học: vòng viền `var(--line)` rỗng;
  - ngày tương lai: chấm rất mờ (`var(--seg-track)` hoặc `--line` với opacity), không viền.
  - Cả hàng `role="img"` với `aria-label` kiểu "Tuần này: đã học 2/7 ngày (T2, T3)".
- **Hàng 3: lời nhắc** (`var(--text-sm)`), chọn theo tình huống:
  - đã học hôm nay: "Đã giữ chuỗi hôm nay ✓" + (nếu kỷ lục > chuỗi hiện tại) " · kỷ lục {best} ngày", nếu chuỗi = kỷ lục và ≥ 2: " · kỷ lục mới!";
  - chưa học hôm nay, chuỗi (tính tới hôm qua) ≥ 1: "Học hôm nay để giữ chuỗi {n} ngày";
  - chưa học, chuỗi = 0, đã từng có kỷ lục ≥ 2: "Bắt đầu lại hôm nay — kỷ lục của bạn là {best} ngày";
  - chưa từng học: "Học ngày đầu tiên để bắt đầu chuỗi".
- **Kỷ lục chuỗi** (`best`): chuỗi dài nhất các ngày liên tiếp có `total(meta.days[day]) > 0` trong toàn bộ `meta.days` (khoá là số ngày). Viết hàm nhỏ trong home.js, không lưu thêm dữ liệu. `streak()` từ `js/srs.js` giữ nguyên.

## Thẻ "30 ngày gần nhất" (giữ ở cuối)
- Giữ lưới 30 ô. Thay dòng "7 ngày qua: …" bằng dòng tổng 30 ngày: "30 ngày qua: **{x}** ngày học · **{r}** lượt ôn · **{n}** từ mới" (tính trên cùng 30 ngày của lưới).

## Kiểu
- Chỉ dùng token, không mã màu (docs/design-system.md). Quy tắc ≤600px ở khối `@media` cuối `home.css`: thẻ gọn (padding như `#home-today`), 7 cột vẫn vừa 375px, chấm ~14–16px, vùng chạm không cần (không bấm được).
- Xoá CSS cũ không còn dùng (`.home-greeting`, `.home-streak`… nếu bỏ).
