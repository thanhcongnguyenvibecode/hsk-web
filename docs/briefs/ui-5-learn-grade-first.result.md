# UI-5: Kết quả

- `views/learn/learn.js`: truyền hàng thao tác vào `answer()`, ngay sau nghĩa và nút Nghe. Chế độ nhìn chữ có hàng chấm điểm và gợi ý phím; các chế độ gõ, nghe, chọn nghĩa có Tiếp và nút sửa lỗi gõ khi có. Hanzii và `#learn-examples` nằm tiếp bên dưới tiêu đề “Câu ví dụ”.
- `views/learn/learn.css`: thêm định dạng khu ví dụ; ở ≤600px làm gọn thống kê, khoảng cách và padding, giữ nguyên kích thước ô chữ Hán. Nút chấm điểm vẫn dùng lưới chung: 2×2 trên điện thoại, 4 cột trên desktop. Màu dùng token, selector nằm trong `:where(#v-learn)`.
- Không sửa xử lý sự kiện, thuộc tính `data-*`, focus, autoplay hay SRS. Không thêm tự cuộn. Không sửa cache và không commit.

## Đã kiểm tra

- `node --check views/learn/learn.js` và `git diff --check -- views/learn` đạt.
- Chromium localhost, 375×812: lật bằng Space với 的 / 我们 / 打电话 / 公共汽车 (1–4 chữ). Cả bốn nút nằm trên mốc 722px, dành 90px dưới đáy; `scrollY` vẫn bằng 0. Trường hợp nghĩa dài của 的 kết thúc hàng nút khoảng 714px.
- 360×812: các mẫu trên và đáp án ở cả bốn chế độ không tràn ngang. Lưới chấm điểm có 2 cột ở 360/375px, 4 cột ở 1280px.
- Kiểm tra thứ tự Nghe → thao tác → khu ví dụ, ô gõ nhận focus, đáp án gõ đúng/sai, nút sửa lỗi gõ, Enter sang thẻ kế và Enter lật thẻ; phím 4 ghi đúng lịch ôn. Đã gọi E, Shift+E và R; không đánh giá âm thanh bằng tai.
- Đã xem ảnh trang ở 375×812 với từ 4 chữ.

## Chưa kiểm tra / Claude cần kiểm tra

- Chưa thử điện thoại/PWA thật, bàn phím ảo, cỡ chữ hệ thống lớn hoặc toàn bộ ngân hàng từ; cần xem thêm các nghĩa đặc biệt dài.
- Kiểm tra các theme, autoplay bật/tắt và nghe thực tế E / Shift+E / R; thao tác bằng cảm ứng và phím 1–4.
- Claude tăng cache khi phát hành theo quy trình của repo.
