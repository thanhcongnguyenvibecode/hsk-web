# UI-4: Kết quả

## Đã thay đổi

- Chỉ sửa mã ứng dụng trong `views/home/home.css`, ở khối điện thoại ≤600px. Không sửa HTML, JavaScript, CSS dùng chung hay phiên bản cache; không commit.
- Tổng quan có hai cột bằng nhau: Từ vựng / Ngữ pháp, Sổ từ / Luyện câu; hoạt động 30 ngày vẫn chiếm cả hàng phía dưới.
- Thu gọn padding, biểu tượng và tiêu đề. Mỗi ô thống kê đặt số 20px cạnh nhãn 12px, cho phép xuống dòng.
- Ẩn gợi ý bằng kỹ thuật visually hidden; giữ nguyên nội dung, ID và liên kết `aria-describedby`.
- Nút rộng hết phần nội dung thẻ, cao tối thiểu 44px, cho phép nhãn xuống dòng và giữ kiểu nút chính.
- Dùng subgrid để hai thẻ cùng hàng cao bằng nhau và nhóm nút thẳng hàng. Drawer mở chỉ làm hàng cuối cao thêm, không đẩy nhóm nút của thẻ bên cạnh xuống.
- Tiến độ mỗi cấp đặt tên và số lượng trên hàng đầu, thanh tiến độ ở hàng dưới; summary cao tối thiểu 44px.

## Kiểm tra

- Playwright trên Chrome localhost ở 360px, 375px và 600px: không cuộn ngang, phần tử không tràn ngang, tiêu đề một dòng, nút đủ rộng/cao, hai thẻ cùng hàng cao bằng nhau và nhóm nút thẳng hàng. Kiểm tra drawer đóng, mở từng drawer và mở cả hai.
- Xem ảnh chụp trang 360px và 375px, gồm trạng thái drawer mở. Ảnh nằm trong `tools/.cache/ui4-*.png` (gitignored).
- So sánh hình học và các thuộc tính bố cục/chữ của mọi phần tử trong home với bản trước khi sửa ở 601px và 1280px: giống hệt.
- Kiểm tra cả bốn bảng màu ở 360px/375px với số năm chữ số và nhãn nút thay thế: không tràn; giữ đúng cỡ số/nhãn và các mô tả truy cập.
- Bấm Mở sổ từ và Đánh dấu từ đã biết rồi quay lại Tổng quan: hoạt động.
- `git diff --check`: đạt. Không sửa JS nên không có JS cần `node --check` riêng.
- `tools/check-split-views.mjs`: phần kiểm tra cú pháp 38 tệp, imports, shell và queried IDs đạt. Phần so sánh trình duyệt thất bại ngay tại shared header vì script dùng baseline R1 cũ (`bf1598862832e6c0d1bb5c5255525d71fcf06378`), khác giao diện hiện tại. Không sửa script hay tệp chung để xử lý việc này. Chạy bằng Playwright có sẵn trong bản cài toàn cục của CLI vì repo không có package Playwright.

## Chưa kiểm tra và Claude cần xem

- Chưa thử điện thoại thật, Safari/WebKit hoặc trình duyệt cũ không hỗ trợ subgrid.
- Claude kiểm tra cảm giác đọc/chạm ở 360×812 và 375×812, nhất là nhãn nút hai dòng và drawer Ngữ pháp; kiểm tra màn hình ≥601px và điều hướng các nút còn lại với dữ liệu thực.
- Claude tăng cache khi phát hành theo brief. Các thay đổi ở view khác thuộc công việc đang chạy song song, không nằm trong UI-4.
