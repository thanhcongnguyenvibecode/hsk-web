# Brief island-web: phía Easy Hanyu cho kết nối My Island (phương án 1)

Đọc trước: `docs/island-integration.md` (hợp đồng cũ, một phần sai, Claude sẽ viết lại sau), `js/island.js`, `island.html`, `js/sync.js`, `js/srs.js`, `docs/design-system.md`.

## Bối cảnh
- Đảo (Rust, WebView2) chỉ tạo WebView khi người dùng bấm **Ôn**, rồi đóng hẳn khi xong. Đảo tự giữ số từ cần ôn giữa các lần mở, nên trang phải gửi đủ số để đảo đoán được ngày mai.
- Trong WebView của đảo, popup và điều hướng ra ngoài `easyhanyu.io.vn` bị chặn, nên nút "Đăng nhập Google" hiện tại không chạy. Đăng nhập đi qua trình duyệt hệ thống: đảo mở cổng `http://127.0.0.1:<port>` rồi mở trang mới `island-auth.html` trong Chrome.

## Việc cần làm

### 1. `js/island.js`: thêm số cho ngày mai, đổi nút đăng nhập
- Tin `ready` và `done` gửi thêm `dueTomorrow`: số thẻ từ vựng (gồm cả thẻ trong sổ từ `X.cards`) có hạn `<= today() + 1`. Tính giống cách `counts()` / `pick()` đang tính `due`, chỉ đổi mốc ngày. Thêm `day: today()` để đảo biết số này thuộc ngày nào.
- Trong WebView của đảo (`window.chrome?.webview` có), nút ở footer ghi **"Đăng nhập qua trình duyệt"**; bấm thì `send('sign-in')`, đổi chữ thành "Đang chờ trình duyệt…" và vô hiệu nút. Nhận `auth-failed` hoặc đăng nhập xong thì trả nút về như cũ. Ngoài WebView (mở bằng trình duyệt thường) giữ nút Google như hiện tại.
- Tin `need-auth` vẫn gửi như cũ (chỉ để báo trạng thái; đảo không tự mở trình duyệt khi nhận tin này).
- Nhận tin `{type:"auth-cancelled"}` từ đảo (người dùng đóng trình duyệt/hết 5 phút) thì cũng trả nút về như cũ.

### 2. Trang mới `island-auth.html` + `js/island-auth.js` (+ CSS nếu cần, dùng lại `css/island.css` hoặc thêm `css/island-auth.css`)
Trang chạy trong trình duyệt thường. URL: `https://easyhanyu.io.vn/island-auth.html#port=<số>&state=<chuỗi>`.
- Đọc `port` và `state` từ hash, rồi xóa hash khỏi thanh địa chỉ (`history.replaceState`). `port` phải là số nguyên 1024–65535; `state` chỉ gồm `[A-Za-z0-9_-]`, dài 16–128. Sai thì hiện "Liên kết không hợp lệ. Hãy bấm đăng nhập lại từ My Island." và dừng.
- Giao diện một thẻ nhỏ giữa màn hình theo design-system (dấu 学, "Đăng nhập My Island", một nút **Đăng nhập Google**). Theme theo `localStorage['hsk-theme']` như các trang khác.
- Bấm nút (popup cần cử chỉ người dùng): khởi tạo Firebase với `firebaseConfig` từ `js/firebase-config.js`, `signInWithPopup` với `GoogleAuthProvider` (scope mặc định). Lấy `GoogleAuthProvider.credentialFromResult(result).idToken`. Nạp SDK Firebase giống cách `js/sync.js` đang nạp (cùng phiên bản, cùng URL `SDK`); có thể export hằng số/hàm cần thiết từ `sync.js` nếu gọn hơn, nhưng không đổi hành vi của `sync.js`.
- Gửi token về đảo:
  1. `fetch('http://127.0.0.1:' + port + '/token', { method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify({ state, idToken }) })`. Đảo trả 200 khi nhận.
  2. Nếu fetch lỗi (Chrome có thể chặn trang công khai gọi mạng cục bộ), chuyển cả trang sang `http://127.0.0.1:<port>/token?state=<state>#id_token=<token>` bằng `location.replace`. (Token để trong hash để không nằm trong log; đảo trả trang nhỏ tự đọc hash rồi POST cùng nguồn.)
- Thành công: hiện "Xong. Quay lại My Island để ôn tiếp." Lỗi đăng nhập (đóng popup…): hiện thông báo ngắn, cho bấm lại.
- Không lưu token ở đâu, không log token ra console.
- `<meta name="robots" content="noindex">`.

### 3. `sw.js`
Thêm `island-auth.html`, `js/island-auth.js` (và CSS mới nếu có) vào danh sách shell. **Không** tăng `CACHE_NAME`.

## Không làm
- Không sửa `index.html`, `views/`, `docs/island-integration.md`, `CLAUDE.md`.
- Không tăng `CACHE_NAME`/`DATA_VERSION`. Không commit.
- Chữ trên giao diện bằng tiếng Việt; CSS không ghi mã màu trực tiếp (dùng token).

## Kết quả
Ghi `docs/briefs/island-web.result.md`: đã làm gì, tệp nào, điểm nào lệch brief.
