# UI-8: kết quả

- Chỉ sửa mã giao diện trong `views/home/home.html` và `views/home/home.css`.
- Chuyển hai ngăn tiến độ thành một ngăn “Tiến độ theo cấp” rộng toàn hàng, sau bốn thẻ và trước thẻ hoạt động 30 ngày. Hai nhóm có tiêu đề đúng chuẩn HSK; giữ nguyên `#lvbars`, `#home-grammar-progress`, chú giải và nút mở danh sách ngữ pháp.
- Giảm subgrid từ 5 xuống 4 hàng trên máy tính, từ 4 xuống 3 hàng cho cặp thẻ đầu trên điện thoại. Hai nhóm tiến độ nằm cạnh nhau trên máy tính và xếp dọc ở ≤600px; mỗi dòng cấp dùng nhãn, thanh và số trên cùng một hàng.
- Đã kiểm tra bằng Chromium trên localhost ở 360, 375, 600, 601 và 1280px: không cuộn ngang, các cặp thẻ thẳng hàng, vị trí và chiều cao bốn thẻ không đổi khi mở tiến độ, đúng thứ tự các phần, đủ 6 cấp từ vựng và 4 cấp ngữ pháp. Đã kiểm tra đóng ngăn bằng Enter và nút danh sách chuyển tới `#ngu-phap`. `git diff --check` đạt; không sửa JavaScript nên không cần kiểm tra cú pháp JS.
- Không có yêu cầu triển khai nào còn thiếu. Chưa thử trên điện thoại thật hay các trình duyệt ngoài Chromium.
- Claude nên xem lại bố cục trên điện thoại thật, tiến độ với tài khoản có dữ liệu, và giao diện các theme. Claude tăng cache trước khi phát hành theo brief. Chưa commit.
