# P4-1: Đọc giáo trình HSK 3.0 quyển 2, 3, 4A, 4B (mỗi quyển một lượt Codex, chạy song song)

Lệnh gọi sẽ nói rõ quyển nào: `BOOK` là một trong `2`, `3`, `4a`, `4b`. Chỉ làm đúng quyển được giao.

## Đầu vào (đã có, không làm lại)
- OCR xong: `D:\Claude Workspace\Content\Tài liệu HSK\notes\book<BOOK>-ocr\page-NNN.txt` (mỗi trang PDF một tệp; `.json` cùng tên có toạ độ từng dòng nếu cần). **Không chạy lại OCR.**
- Mẫu đã duyệt từ quyển 1: `notes/book1-summary.md` và `notes/book1-vocab.json`. Làm theo đúng bố cục và định dạng đó.

## Đầu ra (chỉ trong `notes/`, mỗi quyển tệp riêng, không đụng tệp của quyển khác)
1. `notes/book<BOOK>-summary.md`, cùng các mục như quyển 1:
   1. Thông tin sách (tên, cấp, số bài, cấu trúc một bài, số từ/điểm ngữ pháp sách tự ghi). Quyển 4A/4B có thể khác cấu trúc quyển 1 (bài đọc dài, nhiều đoạn văn): mô tả đúng cái sách có.
   2. Bảng mỗi bài: số bài, trang in (trang OCR), tiêu đề Hán — nghĩa Việt, tình huống từng 课文, người nói và vai, số lượt/độ dài, 3–5 mẫu câu hoặc khung câu ngắn.
   3. Điểm ngữ pháp mỗi bài (tên, khung cấu trúc, ý chính, trang).
   4. Dạng bài tập, phần nghe (số track nếu sách ghi), mục mở rộng/văn hoá.
   5. Nhận xét: độ khó so với quyển trước, tình huống sát đời sống (mua sắm, hỏi đường, tàu xe, khám bệnh, công việc…), nhân vật xuyên suốt.
   6. Lỗi OCR đáng chú ý (chữ nhận sai, trang thiếu).
2. `notes/book<BOOK>-vocab.json`: `[{"lesson":1,"hanzi":"…","pinyin":"…","pos":"…","en":"…"}]`.
   - Lấy từ phần 生词 của từng bài (và 专有名词 nếu có, thêm `"proper":true`). `pos`/`en` theo sách nếu có, không có thì bỏ trường.
   - Đối chiếu bảng từ vựng cuối sách (nếu có) để sửa lỗi OCR và kiểm số lượng; ghi tổng số từ vào summary.
   - Pinyin có dấu thanh, đúng như sách. Không đoán từ không có trong sách.

## Chia phần (quyển 4A, 4B)
Mỗi quyển chia 2 phần, mỗi lượt Codex làm một phần (`PART` = `p1` hoặc `p2`):
- Đọc `notes/book<BOOK>-<PART>-text.txt` (p1 = trang đầu + bài 1–5 + bảng từ cuối sách; p2 = bài 6–10 + bảng từ). Không đọc phần kia.
- Ghi `notes/book<BOOK>-<PART>-summary.md` (mục 2–4 và 6 chỉ cho các bài trong phần; mục 1 chỉ p1 viết; mục 5 nhận xét phần mình) và `notes/book<BOOK>-<PART>-vocab.json` (chỉ từ của các bài trong phần). Claude gộp hai phần.

## Bản quyền
Sách có bản quyền. Chỉ ghi chủ đề, từ, ngữ pháp, mẫu câu ngắn; không chép nguyên văn cả bài hội thoại/bài đọc vào summary. Không sửa repo EasyHanyu, không commit. Claude review.
