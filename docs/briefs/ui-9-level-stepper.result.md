# UI-9: kết quả

- Thay hàng đoạn tiến độ bằng đường liên tục, n mốc HSK ở cuối mỗi khoảng bằng nhau, chấm bắt đầu và con trỏ tam giác theo vị trí trong cấp hiện tại.
- Giữ nguyên tiêu đề, tổng số, ghi chú, ngăn chi tiết, các ID và điều hướng. Mốc hoàn thành dùng jade, cấp hiện tại dùng red, cấp tắt hiện mờ; màu và bo góc dùng token.
- Thêm `role="img"`, nhãn đọc tiến độ và cấp hiện tại, cùng tooltip số lượng trên từng chấm. Chừa khoảng cho nhãn cuối và giới hạn con trỏ ở hai đầu.
- Đã chạy `node --check views/home/home.js`: đạt. `git diff --check`: đạt.
- Claude kiểm tra giao diện ở 360 px và desktop, các theme, vị trí 0%/100%, giữa cấp, hoàn thành tất cả, cấp tắt và ngữ pháp 4 cấp. Chưa kiểm tra trình duyệt theo brief.
- Không tăng `CACHE_NAME`, không commit.
