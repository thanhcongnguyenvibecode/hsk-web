# Brief island-A: bảng quiz Easy Hanyu trong My Island

Làm trong worktree `D:\Code\MyTask\.wt\hanyu-panel` (nhánh `island/hanyu-panel`), thư mục `windows/island`. Tuân thủ `windows/AGENTS.md` (crate được phép, `// SAFETY:`, clippy `-D warnings`, test cho logic không tầm thường). Không commit.

## Ngoại lệ đã duyệt
Chủ dự án đã đồng ý trong chat ngày 07/12/2026 ("cho Easy Hanyu làm dạng webview"): dùng `webview2-com` cho **bảng Easy Hanyu** ngoài bảng MyTask. Đây là ngoại lệ có chủ đích với dòng "webview2-com (MyTask panel only)" trong `windows/AGENTS.md` và phần thư viện trong `docs/my-island-proposal.md`; không dừng vì xung đột này. Ngoài ngoại lệ này, mọi luật khác vẫn giữ.

## Bối cảnh
Easy Hanyu (web học tiếng Trung, `https://easyhanyu.io.vn`) có trang quiz một thẻ `island.html` nói chuyện với host WebView2 bằng tin nhắn JSON. Hợp đồng: xem mục "Tin nhắn" dưới đây (bản cũ ở `D:\Code\EasyHanyu\docs\island-integration.md`, phần đăng nhập ở đó đã lỗi thời).

Đảo phải giữ ngân sách tài nguyên (`docs/my-island-proposal.md`, mục "Ngân sách tài nguyên"): **WebView chỉ được tạo khi mở bảng và phải đóng hẳn (Close controller, thả environment) khi không dùng.**

## Việc cần làm: module mới `src/hanyu_panel.rs`
Một cửa sổ popup nhỏ chứa WebView2, mở ngay dưới đảo (giữa theo chiều ngang với đảo, cách mép dưới đảo như bảng MyTask: `TOP` trong `panel.rs`). **Không sửa hành vi của bảng MyTask (`panel.rs`).** Được phép đổi vài hàm tiện ích trong `panel.rs` sang `pub(crate)` để dùng lại (ví dụ `px`, `dock`, `monitor`), không đổi logic của chúng.

API công khai (tên có thể chỉnh nếu hợp lý hơn, ghi lại trong result):
```rust
pub struct HanyuPanel { .. }
impl HanyuPanel {
    pub fn new(module: HINSTANCE, island: HWND, on_message: Rc<dyn Fn(PageMessage)>, on_error: Rc<dyn Fn(&str)>) -> Result<Self>;
    pub fn open(&self);          // hiện, tạo WebView nếu chưa có, focus vào trang
    pub fn hide(&self);          // ẩn; sau 30 giây ẩn thì đóng hẳn WebView
    pub fn release(&self);       // đóng hẳn ngay
    pub fn is_open(&self) -> bool;
    pub fn post(&self, message: &HostMessage); // PostWebMessageAsJson; bỏ qua nếu trang chưa sẵn sàng (ghi lại để gửi sau khi trang báo `ready` lần đầu)
}
```

Yêu cầu:
- **URL:** mặc định `https://easyhanyu.io.vn/island.html?theme=toi`. Biến môi trường `MYISLAND_HANYU_URL` ghi đè (để thử với `http://localhost:5173/island.html?theme=toi`). Nguồn được phép = origin của URL đang dùng.
- **WebView2:** dùng `crate::web_environment::acquire` (chung environment/profile với bảng MyTask). Settings: `SetIsWebMessageEnabled(true)`, tắt status bar, host objects, devtools chỉ ở debug. Nền trong suốt và bo góc 28px bằng script chèn CSS giống `LAYOUT_SCRIPT` trong `panel.rs` (không cần `panel-layout.js`).
- **Chặn điều hướng:** `NavigationStarting` hủy mọi URL khác origin được phép (so khớp chặt như `same_origin` trong `panel.rs`, có test). `NewWindowRequested` → handled (chặn popup).
- **Nhận tin:** `WebMessageReceived`: kiểm `Source()` đúng origin; đọc `WebMessageAsJson`; parse bằng serde thành `PageMessage`; bỏ qua tin sai `source != "easy-hanyu"` hoặc `version != 1` hoặc type lạ. Gọi `on_message` **sau khi** trả borrow state (callback có thể gọi lại `hide`/`post`).
- **Tin trang → đảo (`PageMessage`):**
  - `ready { due: u32, fresh: u32, due_tomorrow: u32 (JSON dueTomorrow, mặc định 0 nếu thiếu), day: Option<i64>, signed_in: bool (signedIn), has_card: bool (hasCard) }`
  - `done { word: String, grade: u8, correct: bool, due: u32, fresh: u32, due_tomorrow: u32, day: Option<i64> }`
  - `need-auth`, `sign-in`, `auth-failed { code: String }`, `resize { height: f64 }`, `close`, `error { reason: String }`
- **Tin đảo → trang (`HostMessage`, serialize JSON):** `refresh`, `auth { idToken }`, `auth-cancelled`, `theme { theme }`.
- **Tự xử lý trong module:** `resize` → đổi chiều cao cửa sổ, kẹp 300–480 px logic, rộng 380 px logic, theo DPI. `close` → `hide()`. Các tin khác chỉ chuyển cho `on_message` (`resize`, `close` cũng chuyển tiếp để app biết).
- **Đóng khi mất focus:** khi cửa sổ bị deactivate (người dùng bấm ra ngoài) thì `hide()`.
- **Đang tải:** hiện chữ "Đang mở Easy Hanyu..." (giống placeholder của `panel.rs`) tới khi điều hướng đầu tiên xong. Lỗi (không có WebView2 Runtime, process chết) → `on_error` với câu tiếng Việt, lần mở sau tạo lại.
- **Vòng đời:** ẩn → hẹn 30 giây (`SetTimer` trên cửa sổ bảng, chỉ chạy khi đang ẩn mà WebView còn sống) → Close controller, thả `Environment`. Mở lại trong 30 giây thì dùng lại, hủy timer. Không có timer nào khi bảng đã đóng hẳn.
- `WS_EX_TOOLWINDOW | WS_EX_TOPMOST`, không hiện trên taskbar.

## Ví dụ để thử tay
`examples/hanyu_panel.rs`: tạo một cửa sổ đảo giả nhỏ ở mép trên màn hình, mở `HanyuPanel`, in mọi `PageMessage` ra stdout (dạng `{:?}`), phím trong console không cần. Tham số `--token <file>` không cần. Đóng bảng (tin `close`) thì chương trình vẫn chạy; đóng cửa sổ đảo giả thì thoát. Ghi lệnh chạy vào README (mục Lệnh phát triển, một dòng giải thích).

## Không làm
- Không nối vào `app/` (lời mời, tray, hẹn giờ là brief C). Không sửa `model.rs` trừ khi thật cần (nếu cần, ghi rõ lý do).
- Không thêm crate. Không commit.

## Kiểm tra trước khi xong
`cargo build --release`, `cargo clippy --all-targets --release -- -D warnings`, `cargo test --release` trong `windows/island`. Test cho: parse đủ các `PageMessage` (cả thiếu `dueTomorrow`), từ chối source/version sai, `same_origin`, kẹp chiều cao theo DPI, serialize `HostMessage`.

## Kết quả
Ghi `windows/island/HANYU_A_RESULT.md` trong worktree: đã làm gì, lệnh đã chạy và kết quả (dán số), chỗ lệch brief.
