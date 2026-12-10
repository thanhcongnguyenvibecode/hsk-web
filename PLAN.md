# Web học tiếng Trung HSK: kế hoạch

## Người học (người dùng đầu tiên)
- Hồ sơ chi tiết để trong `CLAUDE.local.md` (không commit).
- Web **không** đi theo kiểu lộ trình bài học có huy hiệu, mà tập trung vào nhớ lâu và nghe hiểu thật.

## Mục tiêu, xếp theo mức ưu tiên
1. **Không quên từ nữa.** Ôn lặp lại ngắt quãng (SRS) cho từ HSK 1–4 trước, rồi đến 5–6. Mỗi ngày làm ít nhưng đều.
2. **Lấy lại ngữ pháp dần dần.** Học các điểm ngữ pháp HSK 1–4 qua câu ví dụ, có ôn lặp lại như với từ.
3. **Câu giao tiếp đời sống hằng ngày:** mua sắm, đi lại, khách sạn, nhà hàng, giải quyết sự cố, nói chuyện xã giao. Không theo chuyên ngành nào.
4. **Nghe hiểu tình huống phức tạp hơn:** hội thoại nhiều lượt, tốc độ tự nhiên, có tập nghe rồi nhắc lại (shadowing).
5. **Đề thi HSK:** để sau, khi cần lấy chứng chỉ (HSK 3.0).

Học từ trong câu thay vì học từ đứng riêng lẻ. Mỗi từ nên gắn với câu ví dụ có âm thanh.

## Định hướng sản phẩm
- **Trước hết phải hợp với người dùng đầu tiên.** Sau đó mới mở cho nhiều người dùng, nên ngay từ đầu:
  - Mỗi người có dữ liệu riêng: Firestore lưu tại `users/{uid}`, đã có sẵn.
  - Không viết cứng thông tin cá nhân vào code.
  - Giữ hồ sơ nguồn dữ liệu kèm giấy phép của từng nguồn (xem mục Giấy phép dữ liệu).

## Kiến trúc
- **Web tĩnh:** HTML, CSS và JavaScript (ES modules) viết tay, không cần bước build. Đưa thẳng lên GitHub Pages.
- **Cài như app (PWA):** có manifest và service worker để thêm vào màn hình điện thoại và dùng được khi không có mạng.
- **Dữ liệu tĩnh, chia theo cấp:**
  - Từ vựng: `data/hsk2/1.json` … `6.json`, sau này thêm `data/hsk3/...`.
  - Câu ví dụ, điểm ngữ pháp, bài hội thoại: mỗi loại một file theo cấp hoặc theo chủ đề.
  - App chỉ tải phần đang dùng.
- **Lưu tiến độ:** lưu trên máy trước, rồi đồng bộ lên Firebase. Đăng nhập bằng Google (Firebase Auth), dữ liệu nằm trong Firestore tại `users/{uid}/...`. Quy tắc bảo mật: mỗi người chỉ đọc và ghi được dữ liệu của chính mình.
- **Âm thanh:**
  - Từ đơn: dùng giọng đọc của trình duyệt.
  - Câu và hội thoại: dùng file MP3 tạo sẵn, có giọng nam và giọng nữ, ở tốc độ thường và tốc độ chậm.

## Các giai đoạn
1. **Chuyển app hiện có lên web**
   - Tách mã artifact thành các module.
   - Chia `words.json` thành một file mỗi cấp.
   - Thay phần lưu trữ của Claude bằng Firebase.
   - Thêm PWA và dùng offline, rồi đưa lên GitHub Pages.
   - Thêm chế độ "khôi phục nhanh": cho đánh dấu hàng loạt những từ HSK 1–3 còn nhớ, để không phải ôn lại từ đầu.
2. **Câu ví dụ và nghe**
   - Gắn mỗi từ với 1–2 câu ví dụ có âm thanh, lấy từ `no7z/hsk-sentences-audio`.
   - Thêm các dạng bài: nghe câu rồi chọn nghĩa, sắp xếp câu, điền từ vào chỗ trống.
3. **Ngữ pháp:** danh sách điểm ngữ pháp HSK 3.0 cấp 1–6 (413 điểm), mỗi điểm có giải thích tiếng Việt ngắn và câu mẫu, cùng bài tập ôn lặp lại.
4. **Hội thoại đời sống theo chủ đề**
   - Các tình huống: ga tàu, sân bay, khách sạn, mua sắm, nhà hàng, đi khám bệnh, trả hàng hay khiếu nại, xã giao.
   - Có chế độ nghe hiểu, nghe rồi nhắc lại (shadowing), và học thuộc các mẫu câu.
   - Nội dung bám khung giáo trình 新HSK教程 1–4B ([ghi chép](docs/hsk30-course/README.md)), lời thoại tự soạn. Bản thử: [P4-2](docs/briefs/p4-2-hoi-thoai-ban-thu.md).
   - **Trạng thái (2026-12-10):** đã deploy 86 bài (18 bài theo 6 chủ đề đời sống + 68 bài theo từng bài giáo trình Q1–Q4B), có 4 bước Nghe hiểu → Lời thoại → Nhắc lại → Kể lại, mẫu câu vào SRS. Còn lại: chủ đề sân bay/ngân hàng/công sở, trả hàng–khiếu nại, cấp HSK 5, nghe chép từ câu kể lại.
5. **Thi thử HSK 3.0** có bấm giờ, chấm điểm, cùng danh sách từ 9 cấp.

## Phân công
- **Codex:** viết code cho từng phần, theo brief riêng của phần đó.
- **Claude:** lên kế hoạch, viết brief, soạn hoặc kiểm tra nội dung tiếng Việt, ghép các phần và kiểm thử.

## Người dùng cần tự làm (một lần)
- Cài Git, đăng nhập GitHub, tạo một repo công khai.
- Tạo project Firebase (gói miễn phí Spark), sau đó:
  - Bật đăng nhập bằng Google.
  - Tạo Firestore.
  - Thêm tên miền `<user>.github.io` vào danh sách tên miền được phép.
- Gửi đoạn `firebaseConfig` cho Claude. Đoạn này công khai được, không phải mật khẩu.

## Giấy phép dữ liệu
Cần xem lại trước khi mở web cho người khác dùng.

| Nguồn | Dùng cho | Giấy phép |
|---|---|---|
| complete-hsk-vocabulary | Danh sách từ | MIT |
| [CVDICT của Phong Phan](https://github.com/ph0ngp/CVDICT) | Nghĩa tiếng Việt trong danh sách từ và cho từ ngoài HSK 2.0 | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) |
| [hsk-sentences-audio](https://github.com/no7z/hsk-sentences-audio/tree/v1.2.2) | Câu ví dụ, âm thanh và bản dịch tiếng Việt phái sinh | CC BY-SA 4.0 |
| [ivankra/hsk30](https://github.com/ivankra/hsk30) | Pinyin, từ loại, cấp HSK 3.0 trong ghi chép giáo trình | MIT |
| 新HSK教程 1–4B (FLTRP) | Chỉ ghi chép tóm tắt để định hướng nội dung; không dùng câu chữ, ảnh, audio | Có bản quyền |
| hsk4-mock-exam | Đề HSK 4 | CC BY-NC-SA, không được dùng thương mại |
| hsk-infinite | Kho câu hỏi | Không ghi giấy phép, chỉ dùng cá nhân |
