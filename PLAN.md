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
  - Từ vựng: `data/hsk3/1.json` … `7.json` (HSK 3.0, cấp 7 là 7–9); danh sách HSK 2.0 đã xoá (v52).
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
   - **Trạng thái (2026-12-17):** đã deploy 109 bài: 18 bài theo 6 chủ đề đời sống, 68 bài theo từng bài giáo trình Q1–Q4B, 14 bài sân bay/ngân hàng/công sở/dịch vụ–khiếu nại, 9 bài du lịch và danh thắng (HSK 1: 15, 2: 15, 3: 34, 4: 41, 5: 4). Mỗi bài có 4 bước Nghe hiểu → Lời thoại → Nhắc lại → Kể lại, mẫu câu vào SRS, có mục tiêu số bài mới mỗi ngày. Còn lại: thêm bài HSK 5, nghe chép từ câu kể lại.
5. **Thi thử HSK 3.0** có bấm giờ, chấm điểm, cùng danh sách từ 9 cấp.
   - **Trạng thái (2026-12-17):** tạm gác vì không có đề mẫu dùng hợp pháp được. Đã xong: ngữ pháp cấp 5–6 (đủ 413 điểm, đang chờ rà lại nội dung). Còn lại: 5a danh sách từ HSK 3.0 ([ivankra/hsk30](https://github.com/ivankra/hsk30), MIT); 5b đề tự sinh phần đọc/viết cấp 3–4; 5c nghe; 5d viết câu/nói; có thể thêm "Đề của tôi".
   - **5a. Từ vựng HSK 3.0 (chốt và làm xong 2026-12-17, đã deploy ở v50):** thay hẳn danh sách HSK 2.0 bằng HSK 3.0, đủ cấp 1–9.
     - **Số liệu** (`tools/.cache/hsk30.csv` của ivankra/hsk30): cấp 1: 500, 2: 772, 3: 973, 4: 1.000, 5: 1.071, 6: 1.140, 7–9: 5.636; tổng 11.002 từ khác nhau. 4.482 từ trùng với HSK 2.0 (đã có nghĩa Việt, Hán Việt, câu ví dụ); 6.520 từ mới cần nghĩa từ CVDICT. 509 từ của HSK 2.0 không còn trong HSK 3.0.
     - **Giữ tiến độ, không học lại:** thẻ SRS khoá theo chữ Hán, nên từ đã học ở bản cũ vẫn là đã học dù đổi cấp (ví dụ từ HSK 2.0 cấp 3 sang HSK 3.0 cấp 2). Từ mới mỗi ngày chỉ lấy từ chưa có thẻ. Đồng bộ Firebase chia thẻ theo cấp (`L1..L6`) nên phải chuyển thẻ sang shard theo cấp mới, thêm shard cho cấp 7–9, và chuyển thẻ của các từ bị bỏ sang Sổ từ để không mất (đã làm: `reviewLevels`, `moveDroppedWords` trong srs.js; kết quả xem mục Phase 5a trong CLAUDE.md).
     - **Các bước:**
       1. Dữ liệu: tạo `data/hsk3/1..6.json` và `7.json` (cấp 7–9), cùng định dạng `[chữ, pinyin, cấp, nghĩa Việt, Hán Việt]`; nghĩa lấy từ dữ liệu cũ nếu trùng, còn lại từ CVDICT; ghi lại từ chưa có nghĩa.
       2. Câu ví dụ: gắn lại câu có sẵn (6.678 câu, có âm thanh) cho từ HSK 3.0 theo token; đếm từ chưa có câu.
       3. App: `cfg.program = 'hsk3'`, danh sách cấp 1–6 và 7–9 ở Cài đặt, Tổng quan, Học từ, Luyện câu, Từ điển, đảo; chuyển `cfg.levels` cũ; tăng `DATA_VERSION` và `CACHE_NAME`.
       4. Đồng bộ: chuyển thẻ giữa các shard, thử gộp hai máy (một máy bản cũ, một máy bản mới) trước khi deploy.

**Việc làm tiếp theo (chốt 2026-12-17, lần 2):** câu ví dụ có âm thanh và bản dịch tiếng Việt cho từ cấp 7–9 còn thiếu (khoảng 2.600 câu), làm nhiều đợt, deploy một lần khi đủ. Đã xong trước đó: câu ví dụ cấp 1–6 (v55–57), khớp từ đổi dạng (v56). Để sau: nghe chép hội thoại, thêm hội thoại HSK 5, đề tự sinh đọc/viết (5b).

**Trạng thái các giai đoạn 1–3 (2026-12-17):** đã xong và đã deploy. Giai đoạn 1 đã bỏ chế độ "khôi phục nhanh" (2026-12-05) vì không cần. Giai đoạn 2: Luyện câu có mục tiêu mỗi ngày và xoay vòng câu theo lịch sử luyện (v49). Giai đoạn 3: đủ 413 điểm ngữ pháp cấp 1–6.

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
| [CVDICT của Phong Phan](https://github.com/ph0ngp/CVDICT) | Nghĩa tiếng Việt trong danh sách từ và cho từ ngoài HSK 3.0 | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) |
| [hsk-sentences-audio](https://github.com/no7z/hsk-sentences-audio/tree/v1.2.2) | Câu ví dụ, âm thanh và bản dịch tiếng Việt phái sinh | CC BY-SA 4.0 |
| [ivankra/hsk30](https://github.com/ivankra/hsk30) | Pinyin, từ loại, cấp HSK 3.0 trong ghi chép giáo trình | MIT |
| 新HSK教程 1–4B (FLTRP) | Chỉ ghi chép tóm tắt để định hướng nội dung; không dùng câu chữ, ảnh, audio | Có bản quyền |
| hsk4-mock-exam | Đề HSK 4 | CC BY-NC-SA, không được dùng thương mại |
| hsk-infinite | Kho câu hỏi | Không ghi giấy phép, chỉ dùng cá nhân |
