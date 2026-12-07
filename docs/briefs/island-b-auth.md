# Brief island-B: nhận Google ID token qua localhost cho Easy Hanyu

Làm trong worktree `D:\Code\MyTask\.wt\hanyu-auth` (nhánh `island/hanyu-auth`), thư mục `windows/island`. Tuân thủ `windows/AGENTS.md`. Không commit.

## Bối cảnh
Trang quiz Easy Hanyu chạy trong WebView2 của đảo không đăng nhập Google được (Google và WebView chặn popup). Cách làm:
1. Đảo mở một cổng tạm `127.0.0.1:<port>` và một chuỗi `state` ngẫu nhiên.
2. Đảo mở trình duyệt mặc định tới `https://easyhanyu.io.vn/island-auth.html#port=<port>&state=<state>`.
3. Trang đó đăng nhập Google rồi gửi token về đảo bằng một trong hai cách:
   - **POST (chính):** `fetch` từ origin `https://easyhanyu.io.vn` tới `http://127.0.0.1:<port>/token`, `Content-Type: application/json`, body `{"state": "...", "idToken": "..."}`. Chrome có thể gửi preflight `OPTIONS` trước (CORS + Private Network Access).
   - **Dự phòng:** trình duyệt chuyển hẳn sang `GET http://127.0.0.1:<port>/token?state=<state>`, token nằm trong hash `#id_token=...` (không tới server). Đảo trả một trang HTML nhỏ, script trong đó đọc hash rồi `fetch` POST cùng nguồn tới `/token` với body JSON như trên.
4. Đảo trả token cho app (app gửi xuống trang quiz; phần nối là brief C).

## Việc cần làm: module mới `src/hanyu_auth.rs`
```rust
pub struct AuthRequest { .. }            // drop = hủy, đóng cổng
pub enum AuthOutcome { Token(String), Cancelled, Failed(String) }
pub fn begin(on_done: impl FnOnce(AuthOutcome) + Send + 'static) -> std::io::Result<AuthRequest>;
```
- Dùng `std::net::TcpListener` bind `127.0.0.1:0`, một `std::thread` riêng. Không thêm crate, không async.
- `state`: 32 byte ngẫu nhiên từ hệ điều hành (`BCryptGenRandom` hoặc API tương đương trong crate `windows`; thêm feature nếu cần, giữ danh sách feature theo thứ tự), mã hóa base64url không padding.
- Mở trình duyệt bằng `ShellExecuteW` (`open`). URL gốc mặc định `https://easyhanyu.io.vn`; biến môi trường `MYISLAND_HANYU_ORIGIN` ghi đè (thử với `http://localhost:5173`). Origin này là origin duy nhất được nhận ở CORS.
- Xử lý HTTP/1.1 tối thiểu, mỗi kết nối một request, đặt read timeout 5 giây, giới hạn header 8 KB và body 16 KB (vượt → 413/400 và đóng):
  - `OPTIONS /token`: nếu header `Origin` đúng origin được phép → 204 với `Access-Control-Allow-Origin: <origin>`, `Access-Control-Allow-Methods: POST`, `Access-Control-Allow-Headers: Content-Type`, `Access-Control-Allow-Private-Network: true`, `Vary: Origin`. Sai → 403.
  - `POST /token`: chấp nhận khi `Origin` là origin được phép **hoặc** chính `http://127.0.0.1:<port>` (trang dự phòng). Parse JSON (`serde_json`), so `state` bằng phép so sánh thời gian hằng, `idToken` không rỗng, chỉ gồm ký tự JWT (`[A-Za-z0-9_.-]`), ≤ 8 KB. Đúng → 200 (kèm header CORS khi origin là trang web) và gọi `on_done(Token)` **một lần**, rồi đóng cổng. Sai state → 403, không kết thúc phiên (cho thử tiếp).
  - `GET /token?state=...`: state đúng → 200 `text/html; charset=utf-8` trang nhỏ tiếng Việt: script đọc `location.hash` (`id_token`), xóa hash, POST JSON cùng nguồn, rồi hiện "Xong. Quay lại My Island để ôn tiếp." hoặc "Không gửi được, hãy thử lại từ My Island." Header `Cache-Control: no-store`, `Referrer-Policy: no-referrer`, CSP chặt (chỉ inline script này: dùng nonce hoặc hash). State sai → 403.
  - Mọi thứ khác → 404.
- Hết 5 phút không nhận được token, hoặc `AuthRequest` bị drop → `on_done(Cancelled)` (nếu chưa gọi) và đóng cổng; luồng phải thoát (đánh thức `accept` đang chờ, ví dụ bằng tự kết nối tới cổng hoặc listener non-blocking + sleep ngắn; chọn cách nhẹ CPU và giải thích).
- Không log token, không ghi token ra file. `begin` lần nữa khi phiên trước còn sống: app sẽ drop phiên cũ trước (không cần xử lý trong module).
- Lỗi bind/mở trình duyệt → `Err`/`Failed` với thông báo tiếng Việt ngắn.

## Ví dụ để thử tay
`examples/hanyu_auth.rs`: gọi `begin`, in `Token(<20 ký tự đầu>…)` / `Cancelled` / `Failed(..)` rồi thoát. Ghi lệnh vào README (mục Lệnh phát triển, một dòng).

## Không làm
- Không đụng `app/`, `ui/`, `panel.rs`, `model.rs`. Không commit.

## Kiểm tra trước khi xong
`cargo build --release`, `cargo clippy --all-targets --release -- -D warnings`, `cargo test --release` trong `windows/island`. Test (tách phần thuần để test không cần mạng; thêm một test tích hợp dùng `TcpStream` thật tới listener, không mở trình duyệt — tách bước mở trình duyệt ra để test bỏ qua được): preflight đúng/sai origin, POST đúng → Token đúng một lần, state sai → 403 và phiên còn chạy, body quá lớn, GET trang dự phòng có CSP, timeout/drop → Cancelled và luồng thoát.

## Kết quả
Ghi `windows/island/HANYU_B_RESULT.md` trong worktree: đã làm gì, lệnh đã chạy và kết quả (dán số), chỗ lệch brief.
