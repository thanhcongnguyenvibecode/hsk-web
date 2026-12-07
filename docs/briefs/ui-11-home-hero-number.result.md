# UI-11 — Kết quả

- Mỗi thẻ dùng một `.num-box` rộng toàn thẻ, ưu tiên số cần ôn; các số phụ nằm ở dòng nhỏ bên dưới, không lặp số chính. Ngữ pháp chưa tải hiển thị `…`, Luyện câu có dòng “hôm nay”.
- Số chính dùng chữ số cùng độ rộng, không xuống dòng; cỡ chữ 32px trên máy tính, tối đa 26px trên điện thoại và co theo chiều rộng thẻ. Giữ subgrid, nút, gợi ý và màu từ token dùng chung.
- Claude kiểm tra tại 320/360/375px và 1280px với 0, 128, 1250, 99999: không tràn ngang, số không ngắt dòng, các cặp thẻ và nút thẳng hàng; kiểm tra cả khi có/không có số cần ôn và khi ngữ pháp đang tải.
- `node --check views/home/home.js` và `git diff --check` đạt. Không commit, không tăng cache. Chưa kiểm tra bằng trình duyệt; Claude duyệt giao diện.
