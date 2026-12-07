# Kết quả island-web

- `js/island.js` và `js/srs.js` bổ sung `day` và `dueTomorrow` vào tin `ready` và `done`. Hai mốc ngày dùng chung bộ đếm cho các cấp HSK đang bật và các thẻ còn trong sổ từ.
- `js/island.js` gửi `sign-in` khi người dùng bấm nút đăng nhập trong WebView2. Nút chờ phản hồi từ đảo và được đặt lại khi đăng nhập thành công, thất bại hoặc bị hủy. Trình duyệt thường tiếp tục dùng nút Google.
- `island-auth.html`, `js/island-auth.js` và `css/island.css` tạo trang đăng nhập theo giao diện đã chọn. Trang xóa hash, kiểm tra cổng và state, rồi mở popup Google khi bấm nút. Phiên Firebase chỉ nằm trong bộ nhớ. Trang gửi Google ID token bằng POST tới loopback và dùng fragment khi phải chuyển trang.
- `js/sync.js` chia sẻ hàm nạp Firebase SDK với trang đăng nhập. `sw.js` thêm HTML và JavaScript mới vào shell.

Đã kiểm tra cú pháp JavaScript, hai mốc đếm SRS và luồng nhận liên kết, gửi POST, chuyển trang dự phòng, hủy popup bằng SDK mô phỏng. Luồng Google với ứng dụng My Island thật còn chờ Claude kiểm tra.

Điều chỉnh nhỏ ngoài danh sách thay đổi trong brief là thêm thẻ `theme-color` vào `island.html`. Hàm `applyTheme()` cần thẻ này khi mở quiz mà không truyền `?theme`.
