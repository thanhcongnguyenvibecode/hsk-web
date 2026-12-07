# P4-1 kết quả: đọc quyển 2, 3, 4A, 4B và gộp từ vựng quyển 1–4B

Mọi tệp nằm ngoài repo (sách có bản quyền): `D:\Claude Workspace\Content\Tài liệu HSK\notes\`.

## Ai làm gì
| Quyển | Tóm tắt | Từ vựng |
|---|---|---|
| 2 | Codex | Codex (214, có nghĩa Anh) |
| 3 | Claude (Codex hết hạn giấy phép trước khi viết) | Bài 1–15: Codex gõ tay, tệp hỏng mã hoá (chữ Hán thành `?`), Claude khôi phục qua pinyin + danh sách HSK 3.0, 63 mục chọn tay theo nghĩa Anh. Bài 16–18: script |
| 4A | Bài 1–5: Claude (Codex lỗi 429); bài 6–10: Codex | Bài 1–5: script; bài 6–10: Codex |
| 4B | Claude | Script |

## Cách làm
- OCR: `notes/tools/ocr-book.ps1 -Book <n>` (Windows.Data.Pdf + Windows.Media.Ocr zh-Hans-CN), chạy song song 4 quyển, không cần AI.
- Từ vựng bằng script: `notes/tools/index-vocab.mjs` ghép bảng từ cuối sách theo toạ độ OCR, xếp bài theo khung 生词 có chứa từ, bổ sung từ trong 生词 mà bảng từ bị sót. So với bản Codex gõ tay (4A bài 6–10): đúng bài 182/196, thiếu 13 (chủ yếu từ một chữ), thừa 3.
- Gộp: `notes/tools/merge-vocab.mjs` → `notes/vocab-hsk30-course.json`, 1.726 từ khác nhau (quyển 1: 319, 2: 201, 3: 444, 4A: 373, 4B: 389 theo lần xuất hiện đầu). Pinyin/từ loại/cấp từ ivankra/hsk30 (MIT); nghĩa Việt từ dữ liệu sẵn trong app (1.573), CVDICT (135), Claude viết tay 18 tên riêng (`viBy:'claude'`); 770 từ có thêm nghĩa Anh của sách.

## Bài học quy trình
- Chia nhỏ theo cụm bài ngay từ đầu; cả quyển một lượt Codex thì vượt giới hạn ngữ cảnh/429.
- Không chạy quá 2 lượt Codex cùng lúc.
- Codex ghi tệp qua PowerShell → python có thể mất Unicode: brief phải yêu cầu ghi UTF-8 và tự kiểm tra lại.
- Giấy phép Codex trên máy hết hạn lúc 00:26 ngày 2026-12-08 (`403 license_expired`).

## Còn thiếu
- Từ vựng bài làm bằng script có thể thiếu khoảng 7% (4A bài 1–5, quyển 3 bài 16–18, 4B).
- Chưa đối chiếu số track trong sách với tên tệp âm thanh trên baulchino.
