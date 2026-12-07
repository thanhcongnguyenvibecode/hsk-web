# Ghi chép giáo trình 新HSK教程 1–4B (HSK 3.0)

Tài liệu nền cho Phase 4 (hội thoại) và Phase 5 (thi thử). Đây là **ghi chép tóm tắt của mình** về bộ 新HSK教程 (FLTRP + CTI, 2026): chủ đề, tình huống, điểm ngữ pháp, từ vựng theo bài và mẫu câu ngắn. **Không có** nguyên văn bài khoá, ảnh hay âm thanh của sách. Sách có bản quyền: không đưa PDF, chữ OCR hay audio của sách vào repo.

## Tệp
| Tệp | Nội dung |
|---|---|
| `book1-summary.md` … `book4b-summary.md` | Mỗi quyển: cấu trúc bài, bảng bài (tình huống, vai, mẫu câu), điểm ngữ pháp, bài tập/track, nhận xét cho Phase 4. 4A tách 2 phần (bài 1–5, 6–10). |
| `vocab-hsk30-course.json` | 1.726 từ khác nhau, theo lần xuất hiện đầu: `{book, lesson, hanzi, pinyin, pos?, en?, hsk?, vi, viBy?, proper?, ext?, also?}`. `en` = nghĩa Anh của sách (770 từ); `vi` = dữ liệu app (CVDICT) hoặc CVDICT, 18 tên riêng do Claude viết (`viBy:"claude"`); `ext` = từ mở rộng sách đánh dấu *; `also` = các bài khác có lại từ đó. |

Số bài: Q1 15, Q2 15, Q3 18, Q4A 10 (bài 1–10), Q4B 10 (bài 11–20). Nhân vật chính: 白家月, 李文, 安妮, 陈天中, 王一飞–杨同乐, gia đình 王一雪–刘明.

## Độ tin cậy
- Từ vựng Q1, Q2, Q3 bài 1–15, Q4A bài 6–10: đọc từng khung 生词 (Codex), có nghĩa Anh.
- Q3 bài 16–18, Q4A bài 1–5, Q4B: lấy bằng script từ bảng từ cuối sách + khung 生词; có thể thiếu khoảng 7% (chủ yếu từ một chữ).
- Pinyin/từ loại/cấp HSK 3.0 từ [ivankra/hsk30](https://github.com/ivankra/hsk30) (MIT).
- Chưa đối chiếu số track trong sách với tên tệp audio trên baulchino.com.

## Tạo lại (chỉ cần khi có sách)
PDF và thư mục ghi chép để ngoài repo (trên máy chủ repo: `D:\Claude Workspace\Content\Tài liệu HSK\` và `notes\`). Script ở `tools/hsk30-course/`, đặt `HSK_NOTES` là thư mục ghi chép:
1. `powershell -File tools/hsk30-course/ocr-book.ps1 -Book 4a` → `book4a-ocr/page-NNN.{txt,json}` (OCR có sẵn của Windows, ngôn ngữ zh-Hans-CN; PDF đặt ở thư mục cha của `notes`).
2. `node tools/hsk30-course/index-vocab.mjs 4b 11 5,17,29,42,54,66,78,90,103,115 <out.json>` (quyển, số bài đầu, trang OCR bắt đầu mỗi bài). Cần `ref/hsk30.csv` trong `HSK_NOTES`.
3. `node tools/hsk30-course/merge-vocab.mjs` → `vocab-hsk30-course.json` (cần `tools/.cache/CVDICT.u8`, xem CLAUDE.md).

Quá trình làm: [docs/briefs/p4-0-doc-quyen-1.result.md](../briefs/p4-0-doc-quyen-1.result.md), [docs/briefs/p4-1-doc-quyen-2-4b.result.md](../briefs/p4-1-doc-quyen-2-4b.result.md).
