# P4-3: kết quả triển khai

## Đã làm

- Thêm `D.lessons` và `D.cards` vào store, cùng bản ghi local của `S/G/X`; giữ các map không có prototype. Gộp dữ liệu khách khi đăng nhập, tách dữ liệu theo tài khoản.
- Chuyển `hsk-dialogue` vào store một lần, bỏ tiến độ sai dạng, đánh dấu bẩn `D`. Chỉ xoá khoá cũ khi lưu local thành công. Giữ nguyên `hsk-dialogue-display`.
- Gộp tiến độ theo timestamp, hoà timestamp chọn bước cao hơn; thẻ dùng `mergeCards`. Firebase pull trả `dialogueChanged`, đánh dấu bẩn nếu có dữ liệu local mới hơn. Flush dùng transaction gộp lại dữ liệu mới nhất của máy khác.
- Hoàn thành bài lần đầu tạo các thẻ mẫu câu còn thiếu, đến hạn hôm nay. Học lại bài không đặt lại lịch thẻ đã có.
- Thêm thẻ Ôn mẫu câu trên danh sách Hội thoại, số mẫu câu của từng bài và phiên ôn trong cùng view: sắp theo hạn, mặt trước tiếng Việt, mặt sau có mẫu câu, dòng gốc dạng token, pinyin, nghĩa, tên bài, âm thanh thường/chậm. Tự phát khi lật; lỗi tự phát không hiện thông báo lỗi.
- Chấm bằng `gradedCard`, bốn nút Quên / Khó / Nhớ / Dễ; Quên đưa thẻ về cuối hàng đợi. Có tổng kết cuối phiên. Cache bài trong một `Map`; bỏ qua tham chiếu bài/mẫu đã mất và phản hồi 404/410, không xoá thẻ. Lỗi mạng có nút thử lại tại thẻ đang tải.
- Tổng quan thêm thẻ Hội thoại cùng cấu trúc thẻ hiện có, một số chính là mẫu câu cần ôn, `.hot` khi có việc. Dòng phụ là bài đã xong, thêm tổng số khi index Hội thoại đã được tải. Nút mở `#hoi-thoai`. Không báo xong hết việc hôm nay khi còn mẫu câu đến hạn.

## Tệp đã sửa

- `js/store.js`
- `js/sync.js`
- `views/dialogue/dialogue.js`
- `views/dialogue/dialogue.css`
- `views/home/home.html`
- `views/home/home.js`
- Tệp kết quả này.

Không sửa dữ liệu hội thoại, `app.js`, cache, phiên bản dữ liệu hoặc Firestore rules. Không commit.

## Claude cần nối trong app.js

Import thêm `refreshDialogue` từ module Hội thoại. Nhận thêm `dialogueChanged` trong callback của `initSync`, rồi gọi trước `renderHome()`:

```js
if (accountChanged || dialogueChanged) refreshDialogue({ accountChanged });
```

`accountChanged` dọn bài/phiên ôn cũ và dừng âm thanh kể cả khi view đang ẩn, để không giữ phiên của tài khoản trước. `dialogueChanged` làm mới nội dung view đang mở. `renderHome()` hiện có trong callback sẽ cập nhật thẻ Tổng quan.

## Kiểm tra và lưu ý

- Đã chạy `node --check` cho cả bốn tệp JS sửa và `git diff --check`.
- Kiểm tra store bằng Node VM với localStorage giả: chuyển dữ liệu cũ, bỏ bản sai, giữ khoá cũ khi hết chỗ lưu, gộp timestamp/bước/reps, gộp khách và tách tài khoản đều qua.
- Kiểm tra phiên ôn bằng Node VM với dữ liệu bài thật và DOM giả: tạo thẻ một lần, xếp hạn, bỏ tham chiếu mất, mặt trước/sau, bốn nhãn chấm, ôn lại sau Quên, cache bài và dọn phiên khi đổi tài khoản đều qua.
- Kiểm tra sync bằng adapter Firebase giả: pull báo thay đổi, nhận biết dữ liệu local cần ghi, transaction giữ dữ liệu máy khác vừa thêm sau pull và gộp lại local đều qua. Các script kiểm tra tạm đã được xoá.
- Chưa duyệt trình duyệt/khung 375px và chưa thử Firebase thật; để Claude duyệt theo yêu cầu. Thẻ Hội thoại dùng nguyên lưới hai cột và CSS thẻ đang có, không ép lại bố cục; thẻ thứ năm đứng riêng một ô trước các thẻ toàn chiều ngang.
- Tiến độ cũ đã ở bước 4 không tự sinh thẻ hồi tố; thẻ được tạo khi hoàn thành bài lần đầu theo brief. Không thay đổi dữ liệu hay lịch ôn đã tồn tại.
- Số đến hạn đếm các thẻ lưu trong store; thẻ mồ côi được bỏ qua lúc ôn và được giữ nguyên nên vẫn có thể nằm trong số đến hạn. Không tải mọi bài chỉ để đếm.
