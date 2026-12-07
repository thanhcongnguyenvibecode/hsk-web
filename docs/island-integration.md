# Easy Hanyu × My Island: tài liệu giao tiếp

My Island là app đảo kiểu dynamic island của chủ repo. Mã nguồn nằm ở repo MyTask, thư mục `windows/island`, viết bằng Rust và dùng WebView2.

Tài liệu này mô tả cách đảo và Easy Hanyu nói chuyện với nhau. Phương án được chốt ngày 07/12/2026: **WebView chỉ chạy khi người dùng đang ôn.**

## Ý tưởng
- Đảo nhớ số từ cần ôn mà trang báo về lần gần nhất. Lịch SRS tính theo ngày, nên đảo tự biết khi nào có việc mà không cần WebView chạy nền.
- Khi có việc, đảo thỉnh thoảng hiện viên mời `学 Ôn 1 từ`, tối đa một lần mỗi 30 phút. Viên mời chỉ hiện khi người dùng đã tự bật Easy Hanyu.
- Bấm **Ôn** thì đảo mở bảng WebView chứa `island.html` ngay dưới đảo. Bảng ẩn sau 30 giây thì đóng hẳn WebView.
- Lần đầu cài đảo không bắt đăng nhập. Người dùng tự bấm kết nối từng app nhỏ khi cần.

## Trên đảo (cập nhật 07/12/2026)
- Easy Hanyu là một trang của đảo, nằm sau Việc, Ghi chú, Khay và Nhạc. Lăn chuột trên đảo mở để tới trang này.
- **Viên `学 N từ cần ôn`** hiện ở viên chính hoặc ở chấm bên phải. Viên chỉ lên khi nhắc đang bật hoặc khi đã ôn trong phiên này, và hôm nay vẫn còn việc.
- **Trang "Ôn tiếng Trung"** có số từ cần ôn, nút **Ôn ngay** và công tắc **Nhắc ôn**.
- **`Ctrl + Alt + H`** mở thẳng bảng ôn.
- **Cửa sổ cài đặt** mở bằng chuột trái hoặc phải vào icon khay; menu chuột phải cũ đã bỏ. Mỗi app nhỏ có nút **Kết nối** riêng. Cài lần đầu thì đảo không bắt đăng nhập.
- **Màu nền:** khi chạy trong WebView của đảo, trang tự đặt `data-host="island"`. Khi đó nền và chữ lấy theo màu của đảo (khai báo trong `tokens.css`).

## Trang quiz `island.html`
| | |
|---|---|
| Địa chỉ | `https://easyhanyu.io.vn/island.html?theme=toi`. Đảo đọc biến `MYISLAND_HANYU_URL` để thử bản `http://localhost:5173/island.html?theme=toi`. |
| Kích thước | Rộng 380 px. Trang gửi `resize`; đảo giữ chiều cao trong khoảng 300–480 px. |
| Phím | `1–4` để chọn hoặc chấm, `Space` để lật thẻ, `Enter` để thêm 1 từ, `Esc` để đóng. |
| Chọn thẻ | Ưu tiên từ quá hạn lâu nhất, gồm cả từ trong sổ từ. Hết từ cần ôn thì lấy từ mới nếu hôm nay còn lượt. |

## Tin nhắn (WebView2 `postMessage`)
Mọi tin từ trang có `source: "easy-hanyu"` và `version: 1`. Đảo bỏ qua tin đến từ origin khác.

### Trang → đảo
| `type` | Trường | Khi nào |
|---|---|---|
| `ready` | `day`, `due`, `dueTomorrow`, `fresh`, `signedIn`, `hasCard` | Khi tải xong, sau mỗi lần đồng bộ và sau mỗi `refresh` |
| `done` | `word`, `grade` (0–3), `correct`, `day`, `due`, `dueTomorrow`, `fresh` | Khi chấm xong một thẻ |
| `need-auth` | | Khi chưa đăng nhập. Tin này chỉ báo trạng thái; đảo không tự mở trình duyệt. |
| `sign-in` | | Khi người dùng bấm "Đăng nhập qua trình duyệt" |
| `auth-failed` | `code` | Khi token đảo gửi xuống không đăng nhập được |
| `resize` | `height` | Khi chiều cao nội dung đổi |
| `close` | | Khi người dùng bấm Xong, × hoặc Esc |
| `error` | `reason` | Khi không tải được dữ liệu từ vựng |

Giải thích các trường:
- `day` là số ngày theo lịch địa phương, tính giống `today()` trong `srs.js`.
- `due` là số từ cần ôn hôm nay. `dueTomorrow` là số từ đến hạn tính đến hết ngày mai.
- `fresh` là số từ mới còn được học hôm nay.

### Đảo → trang
| `type` | Trường | Tác dụng |
|---|---|---|
| `refresh` | | Lấy thẻ mới nếu không có thẻ đang làm dở, rồi gửi lại `ready` |
| `auth` | `idToken` | Đăng nhập bằng Google ID token (`signInWithGoogleIdToken`) |
| `auth-cancelled` | | Trả nút đăng nhập về trạng thái bình thường |
| `theme` | `theme` | Đổi theme |

## Đăng nhập
WebView của đảo chặn popup và chặn điều hướng ra ngoài, nên trang quiz không tự đăng nhập Google được. Đăng nhập đi qua trình duyệt hệ thống:

1. Người dùng bấm "Đăng nhập qua trình duyệt" trên trang quiz, và trang gửi `sign-in`.
2. Đảo (`src/hanyu_auth.rs`) mở cổng `127.0.0.1:<port>` và tạo một `state` ngẫu nhiên. Sau đó đảo mở `https://easyhanyu.io.vn/island-auth.html#port=<port>&state=<state>` bằng trình duyệt mặc định. Đảo đọc biến `MYISLAND_HANYU_ORIGIN` khi cần thử với localhost.
3. Trang `island-auth.html` xóa hash khỏi địa chỉ và đăng nhập Google bằng popup. Firebase chỉ giữ phiên trong bộ nhớ. Trang lấy Google ID token rồi gửi về đảo:
   - Cách chính: `POST http://127.0.0.1:<port>/token` với JSON `{state, idToken}`. Đảo trả lời preflight bằng CORS và Private Network Access.
   - Cách dự phòng, khi Chrome chặn gọi mạng cục bộ: chuyển cả trang sang `http://127.0.0.1:<port>/token?state=…#id_token=…`. Đảo trả về một trang nhỏ; trang này đọc hash rồi POST cùng nguồn.
4. Đảo gửi `{type:"auth", idToken}` xuống trang quiz. Trang gọi `signInWithCredential` trên project `hsk-web-99383`.
5. Phiên Firebase được lưu trong profile WebView của đảo, nên thường chỉ cần làm một lần. Đảo không lưu token.

Token có `aud` là OAuth client web của chính `hsk-web-99383`, nên không phải tạo thêm client nào trong Google Cloud.

Chưa đăng nhập vẫn ôn được: tiến độ lưu trong WebView. Khi đăng nhập, tiến độ đó được gộp vào tài khoản; bản nào có `ts` mới hơn thì được giữ.

## Thử nhanh không cần đảo
Mở `http://localhost:5173/island.html?theme=toi`. Khi chạy ngoài WebView2, trang phát mọi tin thành sự kiện `island-message`:

```js
addEventListener('island-message', e => console.log(e.detail));
islandReceive({ type: 'refresh' });
```

Bên đảo có hai ví dụ chạy riêng: `cargo run --release --example hanyu_panel` (chỉ bảng) và `--example hanyu_auth` (chỉ phần đăng nhập).

## Tệp liên quan
- Easy Hanyu:
  - Trang quiz: `island.html`, `js/island.js`, `css/island.css`.
  - Trang đăng nhập: `island-auth.html`, `js/island-auth.js`.
  - `js/sync.js`: `signInWithGoogleIdToken` và `loadAuthSDK`.
- My Island (`windows/island`):
  - `src/hanyu_panel.rs`: bảng WebView.
  - `src/hanyu_auth.rs`: cổng nhận token.
  - `src/data/study.rs`: số từ cần ôn và lịch mời.
  - Viên mời nằm trong `src/ui/`.
  - Nhánh `island/hanyu-invite`.
