# P4-5: Rà soát lời thoại các bài giáo trình

## Mục tiêu
Đọc lại các bài hội thoại `data/dialogues/q*.json` được giao (danh sách ở lệnh giao việc) như một biên tập viên tiếng Trung và tiếng Việt, rồi **sửa thẳng trong JSON** những chỗ sai hoặc gượng. Claude đã đọc 12 bài và gặp các lỗi kiểu: dùng sai từ (`定了吗` thay vì `订了吗` khi đặt vé), cụm từ gượng (`店员说明，` thay vì `店员说，`).

Định dạng và quy tắc nội dung: [p4-4-hoi-thoai-theo-quyen.md](p4-4-hoi-thoai-theo-quyen.md). Ngữ pháp của từng bài: `docs/hsk30-course/book*-summary.md`.

## Soát từng bài
1. **Tiếng Trung (`zh`):** đúng ngữ pháp, tự nhiên như người bản ngữ nói trong tình huống đó; đúng từ (同音字, 的/得/地, lượng từ); lượt thoại nối nhau hợp lý, không lặp ý vô cớ; hợp trình độ của quyển (quyển 1–2 câu rất ngắn).
2. **Ngữ pháp của bài:** mỗi mục `patterns` thật sự được dùng đúng ở dòng `line`.
3. **Pinyin (`py` và token):** khớp chữ, đúng thanh điệu, biến điệu 一/不, thanh nhẹ (`de`, `le`, `ma`…), viết hoa đầu câu/tên riêng, tách từ hợp lý.
4. **Tiếng Việt (`vi`, nghĩa token, `scene`, `questions`, `retell.vi`):** đúng nghĩa, tự nhiên, xưng hô hợp vai và nhất quán trong bài (bạn bè: mình/cậu hoặc tớ/cậu; với người lạ/khách: anh/chị/tôi). Giới tính khớp giọng đọc (`Xiaoxiao`, `Xiaoyi` là giọng nữ; `Yunxi`, `Yunjian` là giọng nam).
5. **Câu hỏi:** trả lời được chỉ bằng nghe, đúng một đáp án đúng, đáp án nhiễu hợp lý.
6. **Kể lại (`retell`):** khớp nội dung bài; mỗi chỗ trống `{…}` có nguyên văn trong `tokens` của bài.

## Quy tắc sửa
- Sửa ít nhất có thể. Bài đã ổn thì để nguyên.
- **Không thêm, xoá hay đổi thứ tự dòng** trong `lines` (âm thanh đánh số theo dòng). Không đổi `speakers`, `id`.
- Sửa `zh` thì sửa luôn `py`, `vi` và `tokens` của dòng đó cho khớp (`tokens` ghép lại phải đúng bằng `zh`), và cập nhật `retell`/`patterns`/`questions` nếu liên quan.
- Giữ định dạng JSON hiện có của tệp (thụt lề 1 dấu cách), UTF-8.

## Kiểm tra trước khi xong
Chạy `node tools/check-dialogues.mjs`. Lỗi thiếu âm thanh là bình thường; mọi lỗi khác của các bài được giao phải hết.

## Kết quả
Ghi `docs/briefs/p4-5-<nhóm>.result.md`: mỗi bài một dòng "ổn" hoặc danh sách chỗ đã sửa (số dòng, trước → sau, lý do ngắn). Ghi tệp kết quả từng bài một ngay khi soát xong bài đó.

## Phạm vi
Chỉ sửa các tệp bài được giao và tệp kết quả. Không chạy graphify, không tạo âm thanh, không sửa tệp nào khác, không tăng `CACHE_NAME`, không commit.
