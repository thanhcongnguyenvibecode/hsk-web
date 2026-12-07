# Brief island-C: lời mời ôn từ trên đảo và nối bảng Easy Hanyu vào app

Làm trong worktree `D:\Code\MyTask\.wt\hanyu-invite` (nhánh `island/hanyu-invite`, đã có sẵn kết quả brief A và B), thư mục `windows/island`. Tuân thủ `windows/AGENTS.md`. Không commit.

Đọc trước:
- `D:\Code\EasyHanyu\docs\briefs\island-a-panel.md` và `island-b-auth.md`: hai module đã có là `src/hanyu_panel.rs` (`HanyuPanel`, `PageMessage`, `HostMessage`) và `src/hanyu_auth.rs` (`begin`, `AuthRequest`, `AuthOutcome`).
- `docs/my-island-proposal.md`, mục "Ngân sách tài nguyên" và "Đợt 2: Nhắc việc".
- `src/data/service.rs`, `src/data/reminders.rs`: cách luồng dữ liệu chờ mốc nhắc bằng `recv_timeout`.
- `src/ui/window.rs`, `src/ui/layout.rs`, `src/ui/render.rs`: viên nhắc việc (`Mode::Reminder`, `REMINDER`, `show_reminder`/`end_reminder`).

## Mục tiêu
Thỉnh thoảng đảo hiện lời mời nhỏ "Ôn 1 từ". Bấm **Ôn** thì mở bảng quiz Easy Hanyu ngay dưới đảo. Khi đứng yên, không thêm timer, luồng hay WebView nào.

## 1. Trạng thái ôn: `src/data/study.rs` (luồng dữ liệu)
- Lưu `%LOCALAPPDATA%\MyIsland\hanyu.json` gồm: `day` (số ngày theo lịch địa phương, giống `today()` của web: `floor((ms - tzOffset) / 86400000)`), `due`, `due_tomorrow`, `fresh`, `enabled` (mặc định **`false`**: chỉ mời khi người dùng đã tự bật Easy Hanyu; sau này cửa sổ quản trị sẽ bật/tắt mục này, hiện tại bật bằng menu khay), `snoozed_until` (ms), `last_invite` (ms). Chưa có tệp thì coi như `enabled = false`, không mời. Lần đầu chưa đăng nhập hay chưa bật gì thì đảo không được hỏi hay mời gì cả. Tệp hỏng thì coi như chưa có. Ghi tệp kiểu tạm rồi đổi tên.
- Hàm thuần (có test) cho biết lúc `now` còn bao nhiêu việc:
  - Cùng ngày: `due` từ cần ôn, `fresh` từ mới.
  - Hôm sau: lấy `due_tomorrow` làm số cần ôn; số từ mới chưa biết nên coi là còn.
  - Cách từ 2 ngày trở lên: số cần ôn chưa biết (`None`), từ mới coi là còn.
  - Có việc khi số cần ôn lớn hơn 0, hoặc chưa biết, hoặc còn từ mới.
- Mốc mời kế tiếp:
  - Chỉ khi `enabled` và có việc. Hết việc hôm nay thì mốc là nửa đêm, để sang ngày mới tính lại.
  - Mốc là giá trị lớn nhất trong ba mốc: `last_invite + 30 phút`, `snoozed_until`, và `now`.
- `Service` đưa mốc này vào `recv_timeout` giống `reminders.next_at()`, dùng chung lần chờ chứ không thêm timer. Tới mốc thì `emit(DataEvent::StudyInvite { due: Option<u32>, fresh: bool })`, ghi `last_invite = now` và lưu tệp. Máy ngủ qua mốc thì khi thức chỉ mời một lần.
- Thêm vào `Command` của `model.rs`:
  - `StudyState { day, due, due_tomorrow, fresh }`: ghi đè số, rồi tính lại mốc.
  - `StudyLater`: đặt `snoozed_until = now + 60 phút`.
  - `StudyEnabled(bool)`.
  - Lần đầu nhận `StudyState` thì tạo tệp với `enabled = false` (giữ nguyên `enabled` nếu tệp đã có). Lời mời chỉ chạy sau khi người dùng bật bằng `StudyEnabled(true)`.

## 2. Viên mời (luồng UI)
- Thêm `DataEvent::StudyInvite { due: Option<u32>, fresh: bool }`. Viên mời dùng đúng hình và hiệu ứng của viên nhắc việc (380 × 64, tự thu sau 8 giây, giữ nguyên khi chuột đang trên đảo). Có thể tổng quát `reminder` thành một enum, miễn nhắc việc vẫn chạy như cũ và có test.
  - Bên trái: chữ **学** thay cho chuông, không lắc. Font CJK có sẵn trên Windows, ví dụ `Microsoft YaHei UI`.
  - Dòng 1: **Ôn 1 từ**.
  - Dòng 2, chọn theo số:
    - `due` lớn hơn 0: `12 từ cần ôn`.
    - `due` bằng 0 và còn từ mới: `Học từ mới hôm nay`.
    - `due` chưa biết: `Ôn tiếng Trung hôm nay`.
  - Hai nút **Ôn** và **Để sau**.
- Không hiện lời mời mà bỏ qua luôn, không xếp hàng, khi:
  - đảo đang ẩn (toàn màn hình hoặc "Ẩn 1 giờ");
  - đảo đang mở rộng;
  - đang có nhắc việc hoặc lô tệp;
  - bảng Easy Hanyu hoặc bảng MyTask đang mở.

  Lần mời sau vẫn theo mốc 30 phút.
- Bấm **Ôn**: thu viên và phát `UiAction::StudyOpen`. Bấm **Để sau**: thu viên và phát `UiAction::StudyLater`. Tự thu sau 8 giây thì không đổi gì.

## 3. Nối vào app (`src/app/`)
- `App` giữ một `HanyuPanel`. Nó tạo lúc khởi động nhưng chưa có WebView, vì WebView chỉ tạo trong `open()`.
- `UiAction::StudyOpen`: gọi `hanyu.open()`, và nếu WebView còn sống từ lần trước thì `post(HostMessage::Refresh)`. `UiAction::StudyLater`: gửi `Command::StudyLater`.
- Xử lý `PageMessage`:
  - `Ready` / `Done`: gửi `Command::StudyState`. Thiếu `day` thì tự tính ngày hôm nay.
  - `SignIn`: drop `AuthRequest` cũ nếu có, rồi gọi `hanyu_auth::begin`. Callback chạy trên luồng khác nên phải chuyển kết quả về luồng UI, ví dụ `Mutex<Option<AuthOutcome>>` dùng chung cộng `PostMessageW` một message riêng tới cửa sổ nhận của app. Trên luồng UI:
    - `Token`: gửi `HostMessage::Auth`.
    - `Cancelled`: gửi `HostMessage::AuthCancelled`.
    - `Failed`: gửi `AuthCancelled` và `tray.warn(...)`.
  - `AuthFailed { code }`: `tray.warn("Không đăng nhập được Easy Hanyu (<code>). Hãy thử lại.")`.
  - `Error { reason }`: `tray.warn` một câu ngắn.
- Đảo bị ẩn: gọi `hanyu.hide()`. App thoát hoặc người dùng chọn "giải phóng bảng" trên khay: gọi `hanyu.release()` như bảng MyTask, và drop `AuthRequest`.
- Menu khay thêm hai mục:
  - **Ôn tiếng Trung**: mở bảng ngay, dù đã tắt nhắc.
  - **Nhắc ôn tiếng Trung**: có dấu tick theo `enabled`. Bấm thì gửi `Command::StudyEnabled(!enabled)`. UI cần biết `enabled` để vẽ dấu tick: đọc tệp `hanyu.json` lúc mở menu là đủ.

## 4. Demo và đo
- `examples/ui_demo.rs` thêm `--study`: hiện viên mời với dữ liệu giả, lần lượt 3 kiểu dòng 2. Thêm `--study-shots`: lưu ảnh viên mời vào `target/study-shots/`, cách làm giống `--media-shots`.
- README: thêm một dòng cho mỗi lệnh mới, và một dòng cho `hanyu.json` trong bảng "Dữ liệu trên máy".

## Không làm
- Không đổi hành vi của nhắc việc, bảng MyTask, Ghi chú, Khay, Nhạc.
- Không thêm crate. Không commit.

## Kiểm tra trước khi xong
- Chạy `cargo build --release`, `cargo clippy --all-targets --release -- -D warnings` và `cargo test --release`.
- Test cho:
  - hàm đếm việc: cùng ngày, hôm sau, cách 2 ngày, hết việc;
  - mốc mời: 30 phút, "Để sau", tắt nhắc, mốc nửa đêm;
  - đọc/ghi `hanyu.json`, kể cả tệp hỏng;
  - chọn chữ dòng 2;
  - nhắc việc vẫn chạy như cũ.
- Chạy `cargo run --release --example ui_demo -- --study --study-shots` và liệt kê các tệp ảnh đã tạo.

## Kết quả
Ghi `windows/island/HANYU_C_RESULT.md` trong worktree. Gồm: đã làm gì, lệnh đã chạy kèm kết quả (dán số thật), và chỗ nào lệch brief.
