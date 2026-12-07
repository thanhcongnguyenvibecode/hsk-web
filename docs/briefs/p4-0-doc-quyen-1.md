# P4-0: Đọc giáo trình HSK 3.0 quyển 1 (chuẩn bị Phase 4)

## Mục tiêu
Đọc `D:\Claude Workspace\Content\Tài liệu HSK\hsk-course-1.pdf` và viết bản tóm tắt cấu trúc để Claude thiết kế Phase 4 (hội thoại). **Không sửa gì trong repo EasyHanyu.**

## Lưu ý bản quyền
Sách có bản quyền. Kết quả chỉ nằm trong thư mục `D:\Claude Workspace\Content\Tài liệu HSK\notes\` (ngoài repo, không commit). Bản tóm tắt chỉ ghi chủ đề, từ, điểm ngữ pháp, mẫu câu ngắn; không chép nguyên văn cả bài hội thoại vào `book1-summary.md`.

## Bước 1: OCR (PDF là ảnh scan, không có lớp chữ)
- Máy không có tesseract/pymupdf và sandbox có thể không có mạng. Dùng sẵn của Windows qua PowerShell (WinRT):
  - `Windows.Data.Pdf.PdfDocument` để render từng trang ra PNG (scale ~2x cho chữ Hán rõ).
  - `Windows.Media.Ocr.OcrEngine` với ngôn ngữ `zh-Hans-CN` (đã cài) để nhận chữ.
- Lưu: `notes/book1-ocr/page-001.txt`… (ảnh tạm có thể xoá sau). Viết script vào `notes/tools/`.
- Nếu OCR một trang ra rỗng/rác, ghi số trang vào `notes/book1-ocr-issues.md`, không dừng cả việc.

## Bước 2: Tóm tắt → `notes/book1-summary.md`
1. Thông tin sách: tên, cấp HSK, số bài, cấu trúc một bài (các phần: 课文/生词/语法/练习…).
2. Bảng mỗi bài: số bài, tiêu đề (Hán + nghĩa Việt), chủ đề/tình huống, số người nói và vai, độ dài hội thoại (số lượt nói ước tính), 3–5 mẫu câu chính.
3. Từ mới mỗi bài: danh sách chữ Hán (pinyin nếu sách có). Xuất thêm `notes/book1-vocab.json` dạng `[{"lesson":1,"hanzi":"…","pinyin":"…"}]`.
4. Điểm ngữ pháp mỗi bài: tên/mẫu cấu trúc.
5. Các dạng bài tập và phần nghe (đánh số track audio nếu sách ghi).
6. Nhận xét ngắn: độ khó so với HSK 2.0 cấp 1–3, tình huống nào sát đời sống thực tế (mua sắm, hỏi đường, tàu xe, ăn uống…).

## Phạm vi
Chỉ tạo tệp trong `notes/`. Không sửa repo, không commit, không đụng `CACHE_NAME`. Only code/write notes; Claude reviews.
