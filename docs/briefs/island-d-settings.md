# Brief island-D: cửa sổ "Cài đặt My Island" thay cho menu chuột phải ở khay

Làm trong worktree `D:\Code\MyTask\.wt\settings` (nhánh `island/settings`, tách từ `feature/my-island`), thư mục `windows/island`. Tuân thủ `windows/AGENTS.md`. Không commit.

## Mục tiêu (chủ dự án đã duyệt ngày 07/12/2026)
- Chủ dự án không muốn dùng menu chuột phải ở khay để quản lý nữa. Thay bằng một cửa sổ cài đặt trực quan, viết bằng **Rust và Direct2D/DirectWrite** (không dùng WebView, không dùng framework UI).
- **Cài xong lần đầu thì không bắt đăng nhập gì.** Bỏ việc tự mở hộp thoại đăng nhập lúc khởi động (`app/mod.rs`, chỗ kiểm tra `session.bin` rồi gọi `open_sign_in`). Người dùng vào cửa sổ cài đặt rồi mới bấm kết nối từng app nhỏ.

## Mở cửa sổ
- Bấm chuột trái hoặc chuột phải vào icon khay đều mở cửa sổ cài đặt (bỏ menu popup). Nếu cửa sổ đang mở thì đưa nó lên trước.
- Lần chạy đầu (chưa có `%LOCALAPPDATA%\MyIsland\settings.json`), mở cửa sổ một lần với dòng chào. Sau đó ghi `{"welcomed":true}` vào tệp.
- Phím tắt `Ctrl + Alt + N` và cách mở đảo khác giữ nguyên.
- Mở lần thứ hai khi app đang chạy (second instance) thì giữ hành vi hiện tại.

## Cửa sổ
- Cửa sổ thường, có thanh tiêu đề chuẩn của Windows (kéo được, có nút đóng; nút thu nhỏ có hoặc không đều được). Tiêu đề "My Island". Kích thước khoảng 520 × 640 DIP, đặt giữa màn hình chính, theo DPI (xử lý `WM_DPICHANGED`). Hiện trên taskbar khi đang mở, dùng icon của app.
- Nền:
  - Thử Mica của Windows 11 (`DWMWA_SYSTEMBACKDROP_TYPE` = `DWMSBT_MAINWINDOW`) kèm `DWMWA_USE_IMMERSIVE_DARK_MODE` theo chế độ sáng/tối của Windows.
  - Nếu không vẽ Direct2D lên Mica cho ổn được, dùng nền đặc theo màu tối của đảo và ghi rõ trong result.
  - Màu chữ, nút và công tắc theo kiểu của đảo (lấy màu từ `ui/render.rs`): nút chính màu xanh như nút "Ôn", nút phụ màu xám tối.
- **Vẽ theo yêu cầu, không chạy timer khi đứng yên.** Cho phép hiệu ứng ngắn khi bật/tắt công tắc (≤ 200 ms).
- **Đóng cửa sổ là hủy hẳn mọi tài nguyên** (render target, factory nếu riêng), để RAM về như trước khi mở. Dùng lại factory hay tiện ích sẵn có trong `src/ui/` nếu tiện; không bắt buộc.
- Bàn phím:
  - `Tab` / `Shift+Tab` để chuyển giữa các nút và công tắc; ô đang được chọn có viền focus.
  - `Space` / `Enter` để bấm, `Esc` để đóng cửa sổ.
- Lăn chuột để cuộn khi nội dung cao hơn cửa sổ.
- Có test cho phần bố cục thuần, gồm vị trí các dòng, hit-test, cuộn và thứ tự focus.

## Nội dung (từ trên xuống)
1. **Đầu trang:** biểu tượng app, chữ "My Island" và phiên bản (`CARGO_PKG_VERSION`). Lần đầu thêm dòng chào "Chào bạn! Đảo đã sẵn sàng. Kết nối các app nhỏ bên dưới khi bạn cần."
2. **Ứng dụng nhỏ.** Mỗi app là một thẻ gồm tên, một dòng trạng thái và nút ở bên phải.
   - **Việc · MyTask**
     - Chưa đăng nhập: "Chưa kết nối", nút **Kết nối**. Nút này mở hộp thoại đăng nhập email/mật khẩu sẵn có (`open_sign_in`).
     - Đã đăng nhập: "Đã kết nối · <email>", nút **Ngắt kết nối** (`Command::SignOut`) và nút phụ **Mở MyTask** (mở bảng MyTask).
     - Email lấy từ phiên của luồng dữ liệu. Nếu phiên chưa có email thì thêm vào sự kiện/trạng thái hiện có một cách gọn nhất, ví dụ một `DataEvent::Account { email: Option<String> }` phát khi đăng nhập, đăng xuất và lúc khởi động. Cửa sổ cài đặt đang mở phải cập nhật ngay khi trạng thái đổi.
   - **Ôn tiếng Trung · Easy Hanyu**
     - Công tắc **Nhắc ôn** gửi `Command::StudyEnabled`.
     - Nút **Ôn ngay** mở bảng Easy Hanyu.
     - Dòng trạng thái lấy từ `hanyu.json`:
       - chưa có tệp: "Chưa dùng · tiến độ lưu trên máy";
       - có tệp: "N từ cần ôn hôm nay". Dùng `Study::work` cho đúng ngày.
     - Thêm trường `signed_in` vào `hanyu.json`. Trang quiz đã gửi `signedIn` trong tin `ready`, nên đưa nó qua `Command::StudyState`; giữ tương thích khi tệp cũ thiếu trường này. Có `signed_in` thì thêm " · đã đồng bộ tài khoản Google", không thì thêm " · đăng nhập trong bảng ôn".
   - **Ghi chú · Khay · Nhạc:** một dòng thông tin "Chạy trên máy, không cần tài khoản", không có nút.
3. **Chung**
   - Công tắc **Khởi động cùng Windows** (`tray::startup_enabled` / `set_startup`).
   - Nút **Ẩn đảo 1 giờ** và nút **Giải phóng RAM** (đóng các bảng, như `release_panels`).
   - Dòng chữ về phím tắt: "Ctrl + Alt + N: ghi nhanh việc · Ctrl + Alt + J: ghi chú mới". Kiểm tra lại đúng phím trong code trước khi ghi.
4. **Cập nhật:** dòng phiên bản và nút **Kiểm tra cập nhật**. Kết quả hiện như hiện nay; nếu có sẵn trạng thái thì hiện thêm một dòng trạng thái trong cửa sổ.
5. **Cuối trang:** nút **Thoát My Island**, màu đỏ nhạt, đi theo đúng luồng thoát hiện có (`notes.request_quit()`).

## Đảo khi chưa kết nối MyTask
Khi chưa đăng nhập MyTask, trang Việc trên đảo không được để trống hay báo lỗi. Hiện một dòng "Kết nối MyTask để xem việc", bấm vào thì mở cửa sổ cài đặt. Ghi chú, Khay, Nhạc vẫn chạy bình thường. Kiểm tra cả trường hợp đăng xuất giữa chừng.

## Tệp và phạm vi
- Module mới `src/settings/` (cửa sổ, bố cục, vẽ). Sửa `src/app/` (khay, khởi động, chuyển lệnh), `src/model.rs` nếu cần sự kiện mới, `src/data/` (email, `signed_in`), và `src/ui/` cho dòng "Kết nối MyTask".
- Xóa menu popup ở `app/tray.rs` khi không còn dùng (bỏ code thừa).
- `examples/ui_demo.rs` thêm `--settings`: mở cửa sổ cài đặt với dữ liệu giả, gồm hai trạng thái chưa kết nối và đã kết nối. Thêm `--settings-shots` để lưu ảnh vào `target/settings-shots/`.
- README: cập nhật mục lệnh và mô tả khay hoặc cửa sổ cài đặt.

## Không làm
- Không đổi cách đăng nhập MyTask (vẫn dùng hộp thoại email/mật khẩu hiện có; việc gộp với phiên web là brief sau).
- Không thêm tùy chọn ẩn/hiện từng trang của đảo, không thêm chỉnh khoảng cách nhắc. Hai việc này để sau.
- Không thêm crate. Không commit.

## Kiểm tra trước khi xong
- Chạy `cargo build --release`, `cargo clippy --all-targets --release -- -D warnings` và `cargo test --release`.
- Chạy `cargo run --release --example ui_demo -- --settings --settings-shots` rồi liệt kê ảnh.
- Đo Private Bytes của tiến trình demo theo ba thời điểm: trước khi mở cửa sổ, lúc đang mở, và 10 giây sau khi đóng. Dán số vào result.

## Kết quả
Ghi `windows/island/SETTINGS_RESULT.md` trong worktree: đã làm gì, lệnh đã chạy kèm kết quả (dán số thật), chỗ lệch brief.
