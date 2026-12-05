# UI-6 — Kết quả

## Đã thay đổi

- Chỉ sửa mã trong `views/grammar/grammar.js` và `views/grammar/grammar.css`.
- Cuối chi tiết có nút điểm trước/tiếp, kèm tên điểm đích. Thứ tự được chụp từ các hàng thực tế khi mở danh sách, giữ đúng nhóm, cấp và tìm kiếm; ẩn nút ở hai đầu. Chuyển điểm cuộn đầu bảng chi tiết vào màn hình và đặt focus vào tiêu đề.
- Học/đã biết giữ nguyên điểm đang xem, cập nhật trạng thái, lịch ôn và số đếm. Điểm đã có trong SRS có nút “Luyện điểm này”.
- Luyện một điểm dùng lại `advance()` và các dạng bài hiện có, chấm bằng `gradeGrammar` như lượt ôn thường. Kết thúc có điểm tiếp theo trong danh sách gốc và nút quay lại; điểm cuối chỉ có quay lại.
- Kết thúc lượt ôn thường có “Ôn tiếp” khi còn điểm đến hạn.
- Nút mới dùng thành phần chung, CSS giới hạn trong `:where(#v-grammar)`, xuống hàng trên điện thoại và cao tối thiểu 44px. Không đổi mã chấm điểm, phím tắt hay luồng đánh dấu nhanh.

## Đã kiểm tra

- `node --check views/grammar/grammar.js`: đạt.
- `git diff --check`: đạt.
- Playwright trên localhost: thứ tự danh sách 276 điểm, hai đầu danh sách, chuyển qua cấp, bộ lọc cấp và tìm kiếm, tên điểm tiếp, cuộn/focus, học/đã biết và số đếm.
- Luyện một điểm: nhận diện, điền chỗ trống, sắp xếp câu; chấm đúng như SRS hiện có; Space, phím số và Enter; refresh không thay bài luyện bằng chi tiết.
- Màn hình kết thúc lượt ôn thường: còn hạn có “Ôn tiếp”, bấm bắt đầu lượt mới, hết hạn không còn nút này. Đánh dấu nhanh vẫn lưu và ở danh sách.
- Khung 320, 375, 600 và 1280px với bốn bảng màu son/tối/hồng/bạc hà: nút chi tiết không tràn ngang, cao ít nhất 44px.

## Chưa làm và Claude cần kiểm tra

- Không có yêu cầu chức năng nào còn thiếu. Chưa thử trên điện thoại thật hoặc xác nhận âm thanh thực tế.
- Claude kiểm tra cảm giác cuộn/focus và bố cục nút có tên dài ở 375×812; đi từ kết quả tìm kiếm qua luyện một điểm rồi sang điểm tiếp; thử nghe câu và mở từ trong ví dụ.
- Không sửa cache/service worker, không commit. Claude tăng cache khi duyệt/phát hành theo brief.
