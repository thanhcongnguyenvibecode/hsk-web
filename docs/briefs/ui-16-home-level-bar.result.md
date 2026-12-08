# UI-16 — Kết quả

- Đã bỏ hai dòng gợi ý ở Luyện câu và Sổ từ, giữ các số liệu.
- Đã thay stepper bằng `home-bar` / `home-seg`: chia đều ô HSK, tô liên tục theo `pos`, dùng gradient và token màu theo bốn ngưỡng; chữ đổi màu khi phủ quá nửa ô, cấp tắt mờ `.45`.
- Giữ cách tính tiến độ, dòng đầu, ghi chú và nhãn ARIA; đã xoá CSS stepper.
- `node --check views/home/home.js`: đạt. `git diff --check`: đạt. Chưa kiểm tra giao diện bằng trình duyệt; để Claude review.
- Không đổi `CACHE_NAME`, không commit.
