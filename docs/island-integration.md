# Easy Hanyu × My Island: tài liệu giao tiếp

Tài liệu này dành cho người (hoặc phiên Claude) sửa app **My Island** trên máy có mã nguồn của đảo. Phía Easy Hanyu đã làm xong trang quiz; phía đảo chỉ cần hẹn giờ, hiện trang trong WebView2 và trao đổi vài tin nhắn.

## Ý tưởng
Cứ 10–15 phút, đảo hỏi Easy Hanyu xem có từ nào cần ôn không. Nếu có, đảo hiện lời mời nhỏ "Ôn 1 từ?". Người dùng bấm vào thì đảo bung bảng chứa trang quiz: mỗi lần **một thẻ**, làm xong trong vài giây, kết quả ghi thẳng vào lịch ôn SRS và đồng bộ Firebase như khi học trên web hay điện thoại.

## Những gì My Island đang có (đọc từ bản cài 0.4.6)
- **Công nghệ:** Rust với `windows-rs`. Bảng mở rộng là WebView2, thư mục dữ liệu `%LOCALAPPDATA%\MyTaskWebView`.
- **Nguồn được phép:** trang chỉ chạy khi `location.origin` nằm trong `['https://mytask88.web.app', 'http://localhost:8081']`. Đảo chèn CSS làm nền trong suốt và bo góc 28px.
- **Đăng nhập:** đảo đăng nhập Google qua trình duyệt hệ thống, nhận kết quả ở `http://localhost`, rồi gọi Firebase Auth REST (`identitytoolkit`, `securetoken`) của project **`mytask88`**.

## Trang quiz
| | |
|---|---|
| Địa chỉ | `https://easyhanyu.io.vn/island.html` (thử trên máy: `http://localhost:5173/island.html`) |
| Kích thước gợi ý | rộng 360–400px, cao khoảng 340px. Trang gửi `resize` khi cao hơn. |
| Tham số | `?theme=toi` để ép theme tối cho hợp với đảo. Các giá trị khác: `son`, `hong`, `bac-ha`, `tu-dong`. Nếu bỏ tham số thì trang dùng theme người dùng đã chọn trên web. |
| Nền | `var(--paper)` của theme. Đảo có thể chèn CSS bo góc như đang làm với MyTask. |
| Phím | `1–4` chọn/chấm, `Space` lật thẻ, `Enter` thêm 1 từ, `Esc` đóng. |

Cách trang chọn thẻ:
- Ưu tiên từ đến hạn ôn quá lâu nhất, gồm cả từ trong sổ từ.
- Hết từ cần ôn thì lấy một từ mới, nếu hôm nay vẫn còn lượt từ mới (`newPerDay`).
- Từ đã ôn từ 2 lần trở lên có thể hiện dạng chọn nghĩa (4 đáp án); còn lại là dạng lật thẻ rồi chấm 4 mức.

## Tin nhắn
Đi qua kênh tin nhắn của WebView2. Trang gửi lên bằng `window.chrome.webview.postMessage(object)`: phía Rust nhận ở sự kiện `WebMessageReceived` và đọc bằng `TryGetWebMessageAsString` hoặc `WebMessageAsJson`. Đảo gửi xuống bằng `PostWebMessageAsJson`.

### Trang → đảo
Mọi tin đều có `source: "easy-hanyu"` và `version: 1`.

| `type` | Trường | Khi nào |
|---|---|---|
| `ready` | `due` (số từ cần ôn), `fresh` (số từ mới còn lại hôm nay), `signedIn`, `hasCard` | Tải xong, và sau mỗi lần đồng bộ hoặc `refresh` |
| `need-auth` | | Chưa đăng nhập (dữ liệu WebView2 tách riêng với trình duyệt) |
| `auth-failed` | `code` | Mã đăng nhập Google do đảo gửi xuống không dùng được |
| `done` | `word`, `grade` (0–3), `correct`, `due`, `fresh` | Vừa chấm xong một thẻ |
| `resize` | `height` (px) | Chiều cao nội dung thay đổi |
| `close` | | Người dùng bấm Xong, × hoặc Esc |
| `error` | `reason` | Không tải được dữ liệu từ vựng |

### Đảo → trang
| `type` | Trường | Tác dụng |
|---|---|---|
| `refresh` | | Nếu không có thẻ đang làm dở thì lấy thẻ mới, rồi gửi lại `ready` |
| `auth` | `idToken` | Đăng nhập Firebase của Easy Hanyu bằng Google ID token (xem mục dưới) |
| `theme` | `theme` | Đổi theme ngay |

## Luồng đề xuất phía đảo
1. **Nạp sẵn:** lúc khởi động, tạo WebView2 ẩn và mở `island.html?theme=toi`. Thêm `https://easyhanyu.io.vn` (và `http://localhost:5173` khi phát triển) vào danh sách nguồn được phép. Easy Hanyu nên dùng WebView riêng, hoặc ít nhất là tab riêng, để không đụng bảng MyTask.
2. **Hẹn giờ:** cứ N phút (mặc định 12, người dùng chỉnh được từ 5 đến 60, có nút tắt) gửi `refresh`.
   - Nhận `ready` có `hasCard: true` thì hiện lời mời trên đảo, ví dụ `学 Ôn 1 từ · 12 cần ôn`.
   - Không có thẻ thì im lặng.
3. **Không làm phiền khi:**
   - người dùng đang gõ phím (đảo đã có đoạn kiểm tra ô nhập);
   - có app đang toàn màn hình hoặc Windows đang bật Focus/Do not disturb;
   - người dùng vừa bấm "Để sau", thì hoãn 30 phút.
4. **Bấm lời mời:** bung bảng, hiện WebView, chuyển focus bàn phím vào WebView để phím 1–4 dùng được ngay.
5. **Nhận `done`:** cập nhật số trên lời mời. **Nhận `close`:** thu bảng. Trang đã có sẵn thẻ kế tiếp cho lần sau.
6. **Nhận `resize`:** đổi chiều cao bảng, giới hạn khoảng 300–480px.

## Đăng nhập (phần cần làm cẩn thận)
WebView2 lưu dữ liệu riêng nên trang quiz cần đăng nhập để dùng chung tiến độ với web và điện thoại. **Google thường chặn đăng nhập ngay trong WebView nhúng**, nên nút "Đăng nhập Google" của trang có thể không chạy. Cách làm:

1. Khi nhận `need-auth`, đảo mở trình duyệt hệ thống để đăng nhập Google qua loopback `http://localhost:<port>`, giống cách đang làm với MyTask, và xin `openid email profile`. Từ kết quả, đảo lấy **Google ID token** (`id_token`).
2. Đảo gửi `{"type":"auth","idToken":"<id_token>"}` xuống trang. Trang gọi `signInWithCredential(GoogleAuthProvider.credential(idToken))` trên Firebase project `hsk-web-99383`.
3. **Điều kiện:** Firebase chỉ nhận ID token có `aud` là OAuth client mà project tin tưởng. Có hai cách:
   - **Dùng OAuth client riêng của Easy Hanyu:** tạo một OAuth client loại *Desktop app* trong Google Cloud project của `hsk-web-99383` và dùng client này cho bước đăng nhập của Easy Hanyu. Cách này gọn hơn.
   - **Dùng lại OAuth client của MyTask:** vào Firebase Console của `hsk-web-99383`, mục Authentication → Sign-in method → Google → *Safelist client IDs from external projects*, rồi thêm client ID của đảo.
4. Nhận `auth-failed` thì hiện thông báo trên đảo. Không gửi lại token liên tục.
5. Không lưu `id_token` lâu dài: token hết hạn sau khoảng 1 giờ. Sau khi đăng nhập, Firebase SDK trong trang tự giữ phiên (refresh token nằm trong thư mục dữ liệu WebView2), nên thường chỉ cần đăng nhập một lần.

Chưa đăng nhập vẫn dùng được: tiến độ khi đó chỉ lưu trong WebView của đảo. Khi đăng nhập, trang tự gộp phần này vào tài khoản (bản nào có `ts` mới hơn thì được giữ).

## Thử nhanh không cần đảo
Mở `http://localhost:5173/island.html?theme=toi` trong cửa sổ 380×340. Ngoài WebView2, trang phát mọi tin nhắn thành sự kiện `island-message` trên `window`:

```js
addEventListener('island-message', e => console.log(e.detail));
islandReceive({ type: 'refresh' });   // giả lập tin từ đảo
```

## Tệp liên quan bên Easy Hanyu
- `island.html`, `css/island.css`, `js/island.js`: trang quiz.
- `js/sync.js`:
  - `initSync(config, onUpdate, pageUi)` cho phép trang khác tự hiển thị trạng thái đồng bộ;
  - `signInWithGoogleIdToken(idToken)` dùng cho bước đăng nhập ở trên.
- Thuật toán SRS dùng chung `js/srs.js`. Đảo không cần biết gì về SRS.
