# UI-17: Thanh tiến độ theo cấp: trục số, mốc hiện tại, cấp chưa tới hiện mờ

Chỉ sửa `levelBar()` / `wordLevels()` trong `views/home/home.js` và CSS tương ứng trong `views/home/home.css`. Không tăng `CACHE_NAME`, không commit. Chạy `node --check views/home/home.js`. Ghi kết quả ngắn vào `docs/briefs/ui-17-home-level-axis.result.md`.

Hiện tại (sau UI-16): dòng tiêu đề "Từ vựng · HSK 2.0 … learned / size", thanh viên thuốc chia ô `.home-bar`/`.home-seg`, rồi dòng ghi chú "Đang ở HSK n: x / y · cấp tắt hiện mờ".

## Thay đổi
1. **Cấp tắt không hiện:** bỏ hẳn các cấp `off` (chỉ Từ vựng có, theo `cfg.levels`) khỏi thanh. Số ô, `pos`, tổng `size` và `learned` ở tiêu đề chỉ tính các cấp đang bật. Nếu mọi cấp đều tắt thì không vẽ thanh Từ vựng.
2. **Cấp chưa tới hiện mờ:** ô của cấp nằm sau cấp đang học (chưa hoàn thành, không phải cấp hiện tại) có chữ mờ `opacity:.45` (thay cho class `off` cũ). Cấp đã xong và cấp hiện tại hiện rõ.
3. **Bỏ dòng ghi chú** "Đang ở HSK n: … · …" (`home-levelbar-note`), kể cả phần `note` truyền vào (bỏ tham số nếu không còn dùng).
4. **Trục số dưới thanh** (`.home-axis`, `aria-hidden`, cao vừa một dòng chữ `var(--text-xs)`, màu `var(--mut)`):
   - Trái: `0`. Phải: tổng `size` của các cấp đang bật (ví dụ `4991` hoặc `276`).
   - Một **mốc hiện tại** đặt ở `left: pos`: mũi tên tam giác nhỏ chỉ lên thanh (SVG hoặc border CSS, màu `var(--fill)` của thanh) và ngay dưới là số đã học hiện tại (`learned`, đậm, màu `var(--ink)`).
   - Nhãn mốc không được tràn khỏi thẻ và không đè lên số `0`/tổng: kẹp vị trí nhãn trong khoảng an toàn (ví dụ `clamp()` theo nửa bề rộng nhãn) và khi nhãn mốc chạm số hai đầu thì ẩn số đầu đó (hoặc chỉ hiện nhãn mốc). Khi `learned` = 0, mốc ở sát trái và chỉ hiện một số `0`.
   - Tiêu đề vẫn giữ "learned / size" bên phải như hiện tại.
5. `aria-label` của thanh vẫn đọc đủ: "Từ vựng · HSK 2.0: 120 trên 4991, đang ở HSK 2 (…)".

Kiểu: chỉ dùng token, không ghi mã màu. Kiểm tra bằng mắt ở 375px với `pos` 0, khoảng 3%, 50%, 97%, 100% (giả lập trong console được).
