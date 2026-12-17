# Easy Hanyu

Ứng dụng tiếng Việt để ôn 10.954 từ HSK 3.0 (cấp 1–9) theo phương pháp lặp lại ngắt quãng (SRS). Có bốn dạng bài ôn và từ điển. Tiến độ lưu trên thiết bị trước và có thể đồng bộ qua tài khoản Google.

Thẻ học và từ điển có câu ví dụ với âm thanh ở hai tốc độ. Mục **Luyện câu** có các bài nghe chọn nghĩa, sắp xếp câu và điền từ. Âm thanh đã phát có thể dùng lại khi mất mạng nếu còn trong bộ nhớ đệm.

Chạm vào một từ trong câu đã hiện đầy đủ để xem nghĩa, nghe cách đọc và đưa từ vào lượt ôn. Từ ngoài danh sách HSK 3.0 xuất hiện trong **Sổ từ của tôi** ở mục **Từ điển**. Sổ từ và lịch ôn được đồng bộ khi đăng nhập Google.

Mục **Ngữ pháp** có các điểm HSK 3.0 cấp 1–6 với giải thích tiếng Việt, câu ví dụ và ba dạng bài ôn. Mỗi cấp được tải khi cần. Có thể đánh dấu nhanh những điểm còn nhớ và đặt số điểm mới mỗi ngày trong **Cài đặt**. Hạn mức và số điểm mới đã ôn trong ngày lưu theo tài khoản trên thiết bị, còn lịch ôn ngữ pháp được đồng bộ qua tài khoản Google.

## Chạy trên máy

Mở thư mục dự án trong terminal và chạy một trong hai lệnh sau.

    python -m http.server 5173
    npx --yes http-server -p 5173 -c-1

Mở [ứng dụng trên localhost](http://localhost:5173/). Ứng dụng dùng HTML, CSS và JavaScript thuần, chạy trực tiếp qua HTTP hoặc HTTPS. Trong mục **Cài đặt**, dùng **Cài vào màn hình chính** để mở ứng dụng như một PWA. Khi mất mạng, vẫn có thể dùng các cấp đã tải trên thiết bị đó.

Chạy `node tools/build-hsk3.mjs` để tạo danh sách từ HSK 3.0 (`data/hsk3/`, `js/word-levels.js`) từ `tools/.cache/hsk30.csv`, `tools/.cache/complete-hsk.json`, `tools/.cache/CVDICT.u8`, lần tạo trước (`data/hsk3/`, giữ nguyên nghĩa đã có) và `tools/hsk3-extra.json`.

Chạy `node tools/build-sentences.mjs` để tạo lại dữ liệu câu từ `tools/.cache/sentences-v1.2.2.json` và các bản dịch trong `data/sentences/vi-src/`. Khi cập nhật dữ liệu từ hoặc câu đã phát hành, tăng `DATA_VERSION` trong [js/cache.js](js/cache.js).

Chạy `node tools/build-grammar.mjs` để đối chiếu dữ liệu ngữ pháp, chỉ mục và dữ liệu bài tập với các tệp nguồn trong `tools/.cache/`. Thêm `--sample` để in sáu điểm ngẫu nhiên. Tăng `DATA_VERSION` khi phát hành dữ liệu ngữ pháp mới.

Chạy `node tools/build-gloss.mjs` để tạo lại `data/gloss/hsk3/` từ các câu ví dụ, `tools/.cache/CVDICT.u8` và `tools/.cache/sentences-v1.2.2.json`. Tăng `DATA_VERSION` khi cập nhật các tệp tra nghĩa đã phát hành.

## Bật đồng bộ Firebase

1. Tạo hoặc chọn dự án Firebase và đăng ký một ứng dụng web trong **Project settings**.
2. Trong **Authentication → Sign-in method**, bật **Google**. Trong **Authentication → Settings → Authorized domains**, thêm `thanhcongnguyenvibecode.github.io` và `localhost` nếu bạn thử trên máy.
3. Tạo cơ sở dữ liệu **Cloud Firestore**. Mở thẻ **Rules**, dán nguyên nội dung [firestore.rules](firestore.rules) rồi chọn **Publish**. Quy tắc giới hạn quyền đọc và ghi theo UID của tài khoản đang đăng nhập. [Hướng dẫn triển khai quy tắc Firebase](https://firebase.google.com/docs/firestore/security/get-started).
4. Chép đối tượng cấu hình của ứng dụng web từ **Project settings** vào [js/firebase-config.js](js/firebase-config.js), thay giá trị `null`. Giữ cú pháp `export const firebaseConfig = { … };`.
5. Mở ứng dụng và bấm **Đăng nhập Google** ở đầu trang. Lần đầu đăng nhập, ứng dụng gộp tiến độ học trên máy với tiến độ trên tài khoản.

Ứng dụng ưu tiên cửa sổ đăng nhập và thử chuyển hướng nếu cửa sổ bật lên bị chặn hoặc gặp lỗi trên thiết bị di động. Trình duyệt chặn bộ nhớ bên thứ ba có thể cần cấu hình miền xác thực bổ sung để chuyển hướng hoạt động trên GitHub Pages. [Hướng dẫn chuyển hướng của Firebase](https://firebase.google.com/docs/auth/web/redirect-best-practices).

## Đưa lên GitHub Pages

Sau khi đưa các tệp Phase 1 lên nhánh phát hành, mở **Settings → Pages** trong kho GitHub. Chọn **Deploy from a branch**, nhánh **main**, thư mục **/(root)**, rồi bấm **Save**. Trang chạy ở [easyhanyu.io.vn](https://easyhanyu.io.vn/) (tên miền riêng, khai báo trong tệp `CNAME`; địa chỉ cũ trên github.io tự chuyển hướng về đây). Mỗi khi phát hành bản mới có thay đổi tệp ứng dụng hoặc cấu hình, tăng phiên bản bộ nhớ đệm trong [js/cache.js](js/cache.js). [Hướng dẫn cấu hình GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site).

## Nguồn và giấy phép dữ liệu

- Danh sách từ HSK 3.0 theo [ivankra/hsk30](https://github.com/ivankra/hsk30) (MIT); pinyin và thứ tự tần suất theo [complete-hsk-vocabulary](https://github.com/drkameleon/complete-hsk-vocabulary), giấy phép [MIT](https://github.com/drkameleon/complete-hsk-vocabulary/blob/main/LICENSE).
- Nghĩa tiếng Việt theo [CVDICT của Phong Phan](https://github.com/ph0ngp/CVDICT), chuyển dịch từ CC-CEDICT và phát hành theo [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). Phần nghĩa trong các tệp chia theo cấp giữ giấy phép này.
- Nghĩa của từ ngoài HSK 3.0 trong `data/gloss/hsk3/` được trích, chọn và rút gọn từ [CVDICT của Phong Phan](https://github.com/ph0ngp/CVDICT). Nghĩa tiếng Anh dự phòng lấy từ hsk-sentences-audio v1.2.2. Các tệp tra nghĩa giữ giấy phép [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/).
- Âm Hán Việt lấy từ từ điển Hán Việt mở. Bản gốc chỉ ghi tên nguồn chung, chưa ghi dự án hay giấy phép cụ thể. Âm của khoảng 400 chữ HSK 3.0 còn thiếu, nghĩa của 27 cụm từ và cách tách âm tiết của vài từ do Claude bổ sung (`tools/hsk3-extra.json`). Cách đọc của từ theo danh sách HSK 3.0.
- Câu ví dụ và âm thanh từ [hsk-sentences-audio v1.2.2](https://github.com/no7z/hsk-sentences-audio/tree/v1.2.2), phát hành theo [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). Âm thanh dùng giọng đọc tổng hợp CosyVoice2. Dữ liệu câu đã chọn và bản dịch tiếng Việt phái sinh giữ giấy phép CC BY-SA 4.0.
- Danh mục điểm ngữ pháp HSK 3.0 theo tiêu chuẩn GF0025-2021, được số hóa trong `data/grammar_points.json` của hsk-sentences-audio. Tài liệu ghi công của nguồn ghi giấy phép CC BY-SA 4.0 cho bộ dữ liệu phát hành và không nêu giấy phép riêng cho tệp danh mục. Dữ liệu ngữ pháp phái sinh trong `data/grammar/hsk3/`, gồm tiêu đề, giải thích, pinyin tự ghi và bản dịch tiếng Việt, phát hành theo [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). [Nguồn hsk-sentences-audio](https://github.com/no7z/hsk-sentences-audio).
