# Brief island-E: Easy Hanyu thành một trang trên đảo

Làm trong worktree `D:\Code\MyTask\.wt\hanyu-page` (nhánh `island/hanyu-page`, tách từ `island/settings`), thư mục `windows/island`. Tuân thủ `windows/AGENTS.md`. Không commit.

Đọc trước:
- `docs/my-island-proposal.md`, đoạn "Đảo đa nhiệm". Đoạn này quy định `Activity`, `Recent`, viên chính, chấm bên phải và cách xoay.
- `docs/my-island-notes-proposal.md`, mục "Cách Notes sống cùng Việc và Khay". Ghi chú luôn có tab khi đảo mở, nhưng chỉ chiếm chỗ trên đảo thu khi đang được dùng.
- `src/ui/layout.rs` (`Activity`, `Recent`), `src/ui/window.rs` (`running`, `layout`, các trang), `src/ui/render.rs`.
- `src/data/study.rs` và `src/hanyu_panel.rs`.

## Mục tiêu (chủ dự án duyệt ngày 07/12/2026)
Ôn tiếng Trung trở thành một "app" trên đảo, ngang hàng Việc, Ghi chú, Khay và Nhạc. Người dùng không phải vào cửa sổ cài đặt hay bật nhắc mới ôn được. Quiz vẫn chạy trong bảng WebView dưới đảo (`HanyuPanel`), chỉ tạo khi bấm Ôn.

## 1. `Activity::Hanyu`
- Thêm `Activity::Hanyu`. Thứ tự trang khi lăn chuột là Việc, Ghi chú, Khay, Nhạc (nếu đang có), Hanyu.
- `Activity::pages` luôn có Hanyu, kể cả khi chưa có `hanyu.json`. Sửa các test đang giả định số trang.
- `running(Hanyu)` bằng `true` khi có một trong hai điều kiện:
  - nhắc đang bật và hôm nay còn việc (`Study::work`: còn từ cần ôn, hoặc chưa biết số, hoặc còn từ mới);
  - người dùng đã mở bảng ôn trong phiên này và hôm nay vẫn còn việc. Cách này giống `shelf_used` của Khay.

  Ngoài hai trường hợp đó, Hanyu không chiếm viên chính hay chấm. Vẫn lăn tới được và mở được bằng phím tắt.
- Mở bảng ôn (bằng nút Ôn, phím tắt hay lời mời) thì đưa Hanyu lên đầu `Recent`, giống "Khay lên viên chính". Nếu đảo đang mở ở trang khác thì để yên trang đó.

## 2. Dữ liệu cho luồng UI
- Luồng dữ liệu phát `DataEvent::Study(StudySummary)` lúc khởi động và mỗi khi `hanyu.json` đổi: `StudyState`, `StudyEnabled`, `StudyLater`, và khi sang ngày mới. Sang ngày mới thì tận dụng mốc nửa đêm đã có trong `recv_timeout`; không thêm timer.
- `StudySummary` gồm: đã có dữ liệu hay chưa, `due: Option<u32>` và `fresh: bool` lấy từ `Study::work` cho hôm nay, `due_tomorrow` nếu biết, `enabled` và `signed_in`.
- Cửa sổ cài đặt đang mở cũng cập nhật từ sự kiện này, nếu tiện.

## 3. Viên thu và chấm
- **Viên chính khi Hanyu đứng đầu:** chữ **学** trong ô vuông bo tròn màu đỏ son `#c0392b` (thêm hằng màu trong `render.rs`), kèm dòng chữ:
  - `71 từ cần ôn` khi `due` lớn hơn 0;
  - `Học từ mới` khi `due` bằng 0 và còn từ mới;
  - `Ôn tiếng Trung` khi chưa biết số.

  Rộng theo nội dung, giống viên Khay "Khay · N tệp".
- **Chấm bên phải** (36 px): chữ 学 trắng trên nền đỏ son. Có số `due` thì thêm số nhỏ, tối đa "99+".
- Hiệu ứng tách và nhập viên giữ nguyên như các app khác.

## 4. Trang mở rộng "Ôn tiếng Trung"
Bố cục theo kiểu trang Khay và Ghi chú: phần đầu có icon 学 và tiêu đề "Ôn tiếng Trung", phần thân gồm:
- **Dòng số lớn:**
  - có dữ liệu: `71` cỡ lớn kèm "từ cần ôn hôm nay";
  - dòng phụ: "15 từ mới · mai 84". Không biết số nào thì bỏ phần đó.
  - chưa có dữ liệu: "Chưa ôn lần nào. Bấm Ôn ngay để bắt đầu."
- **Nút chính lớn màu xanh `BLUE` "Ôn ngay":** gọi `open_study`. Bảng mở ngay dưới đảo, đảo thu lại như khi mở bảng MyTask.
- **Hàng dưới:** công tắc nhỏ **Nhắc ôn** (gửi `Command::StudyEnabled`) và dòng trạng thái tài khoản ("Đã đồng bộ Google" / "Chưa đăng nhập: đăng nhập trong bảng ôn").
- Chiều cao trang không vượt chiều cao lớn nhất của các trang hiện có. Hit-test, hover và bàn phím làm như các trang khác.

## 5. Phím tắt
- `Ctrl + Alt + H` mở bảng ôn (`open_study`). Đăng ký như `Ctrl + Alt + J`.
- Không đăng ký được thì cảnh báo một lần ở khay, như các phím khác.
- Cập nhật dòng phím tắt trong cửa sổ cài đặt.

## 6. Demo, ảnh và test
- `examples/ui_demo.rs` thêm `--hanyu`: đảo có Hanyu ở viên chính, chấm và trang mở rộng, với 3 trạng thái là có số, chỉ còn từ mới và chưa có dữ liệu. Thêm `--hanyu-shots` để lưu ảnh vào `target/hanyu-shots/` (viên thu, chấm cạnh viên Việc, trang mở ở 3 trạng thái).
- Test cho:
  - `running(Hanyu)` theo các tổ hợp bật nhắc, đã mở trong phiên và còn việc;
  - thứ tự trang khi có và không có Nhạc;
  - Hanyu lên đầu `Recent` khi mở bảng;
  - chữ của viên và trang;
  - nhận `DataEvent::Study`.
- README: thêm lệnh demo và phím tắt.

## Không làm
- Không vẽ quiz trong đảo; quiz vẫn ở bảng WebView.
- Không đổi lời mời ôn, cách đăng nhập, `hanyu_panel`, `hanyu_auth`.
- Không thêm crate. Không commit.

## Kiểm tra trước khi xong
- Chạy `cargo build --release`, `cargo clippy --all-targets --release -- -D warnings` và `cargo test --release`.
- Chạy `cargo run --release --example ui_demo -- --hanyu --hanyu-shots` rồi liệt kê ảnh.
- Ghi `windows/island/HANYU_E_RESULT.md` **ngay khi code xong, trước khi chạy test dài**, rồi cập nhật số liệu sau. Nội dung: đã làm gì, lệnh đã chạy kèm kết quả (dán số thật), chỗ lệch brief.
