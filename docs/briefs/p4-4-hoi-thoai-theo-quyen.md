# P4-4: Hội thoại theo từng bài giáo trình (4B → 4A → 3 → 2 → 1)

## Mục tiêu
Mỗi bài của bộ 新HSK教程 có **một bài hội thoại tự soạn** trong tab Hội thoại, luyện bằng đúng 4 bước đang có (Nghe hiểu → Lời thoại → Nhắc lại → Kể lại). Không sửa code giao diện: chỉ thêm dữ liệu.

Làm từng quyển, bắt đầu từ 4B. Mỗi lượt Codex làm một nhóm bài (khoảng 5 bài) được ghi ở lệnh giao việc.

## Đọc trước
- Định dạng bài và quy tắc nội dung: [p4-2-hoi-thoai-ban-thu.md](p4-2-hoi-thoai-ban-thu.md) mục 2a. Bài mẫu đã duyệt: `data/dialogues/mua-sam-2.json`, `data/dialogues/di-lai-3.json`.
- Tóm tắt quyển: `docs/hsk30-course/book<quyển>-summary.md` (4A có `book4a-p1-summary.md` và `book4a-p2-summary.md`): bảng bài (tình huống, mẫu câu) và bảng điểm ngữ pháp.
- Từ của từng bài: `docs/hsk30-course/vocab-hsk30-course.json`, lọc `book` (`"1"`, `"2"`, `"3"`, `"4a"`, `"4b"`; kiểu chuỗi hoặc số, so sánh bằng `String(book)`) và `lesson`.

## Bản quyền (bắt buộc)
- Lời thoại, nhân vật, tình tiết **tự soạn**. Không chép câu, đoạn hay tên nhân vật của sách (白家月, 李文, 安妮, 陈天中, 王一飞, 杨同乐, 王一雪, 刘明…). Chỉ lấy theo sách: **chủ đề/tình huống chung, từ của bài, điểm ngữ pháp**. Mẫu câu ngắn thông dụng thì được.
- Không đọc thư mục ngoài repo; tóm tắt trong repo là đủ.

## Mỗi bài cần
- **Tệp** `data/dialogues/q<quyển>-<số bài>.json`, ví dụ `q4b-11.json`, `q4a-3.json`, `q1-5.json`. `id` trùng tên tệp. Định dạng y hệt các bài đang có (`scene`, `speakers`, `lines` có `tokens`, `questions`, `patterns`, `retell`). Ghi UTF-8, thụt lề 1 dấu cách như các tệp đang có.
- **Tình huống:** đời sống, cùng chủ đề với bài sách nhưng tình tiết riêng. Nhân vật dùng bộ nhân vật của app: 阮明 (Minh, người Việt ở Bắc Kinh, giọng `zh-CN-YunxiNeural`), 李娜 (bạn Tứ Xuyên, `zh-CN-XiaoxiaoNeural`), 张浩 (bạn/đồng nghiệp, `zh-CN-YunjianNeural`); vai phụ đặt theo nghề (售货员, 服务员, 医生, 房东…) dùng `zh-CN-XiaoyiNeural`, `zh-CN-XiaoxiaoNeural` hoặc `zh-CN-YunjianNeural`. Hai vai đứng cạnh nhau không dùng cùng một giọng.
- **Ngữ pháp:** dùng **đủ các điểm ngữ pháp của bài sách** (bảng điểm ngữ pháp trong tóm tắt), mỗi điểm ít nhất một lần, tự nhiên trong lời thoại. Mỗi điểm có một mục trong `patterns` trỏ về dòng dùng nó (`zh` là khung, ví dụ `即使……，也……`; `vi` giải thích ngắn cách dùng).
- **Từ vựng:** dùng ít nhất 8 từ của chính bài đó (với quyển 1–2: ít nhất 5). Ít nhất 85% từ nằm trong `vocab-hsk30-course.json` hoặc `data/hsk2/1..4.json` (đúng cách đếm của `tools/check-dialogues.mjs`). Không dùng từ của quyển sau quá 3 từ mỗi bài.
- **Độ dài và mức** (`level` trong index):

  | Quyển | Lượt thoại | Vai | Mức |
  |---|---|---|---|
  | 1 | 6–8, câu rất ngắn | 2 | `de` |
  | 2 | 6–8 | 2 | `de` |
  | 3 | 8–10 | 2 | `de` (bài 1–9), `vua` (bài 10–18) |
  | 4A | 9–12 | 2–3 | `vua` |
  | 4B | 10–13 | 2–3 | `vua` (bài 11–15), `kho` (bài 16–20) |

- `questions`: 4 câu trắc nghiệm tiếng Việt, 4 lựa chọn, trả lời được chỉ bằng nghe; vị trí đáp án đúng xáo khác nhau giữa các câu.
- `retell`: đoạn kể lại ngôi thứ ba, 4–6 chỗ trống `{…}`; mỗi chỗ trống là một từ/cụm có nguyên văn trong `tokens` của bài, ưu tiên từ của bài sách.
- `tokens`: tách theo từ, nghĩa Việt ngắn đúng ngữ cảnh. Pinyin ghi biến điệu 一/不 như sách (yí ge, bú shì). Từ ngoài danh sách vẫn phải có nghĩa Việt.
- `py` câu đầy đủ, viết hoa đầu câu và tên riêng; `vi` tự nhiên, xưng hô hợp vai.

## Index
Không sửa `data/dialogues/index.json` (Claude gộp). Ghi các mục index của nhóm bài vào tệp kết quả, dạng:
```json
{ "id": "q4b-11", "hsk": 4, "level": "vua", "title": "Bài 11 · Bố đi học lớp vi tính", "basedOn": "Q4B-11" }
```
`title` bắt đầu bằng `Bài <số> · ` rồi tên tình huống tự soạn bằng tiếng Việt (ngắn, ≤ 40 ký tự). `hsk` = số quyển (4A, 4B → 4).

## Kiểm tra trước khi xong
Chạy `node -e` hoặc script tạm để kiểm từng tệp mới: JSON hợp lệ, `tokens` ghép lại đúng `zh`, `answer` trong phạm vi, `patterns.line` tồn tại, mọi chỗ trống của `retell` có trong `tokens`. (Âm thanh do Claude tạo; `check-dialogues.mjs` sẽ báo thiếu âm thanh, bỏ qua lỗi đó.)

## Phạm vi
Chỉ tạo các tệp `data/dialogues/q*.json` của nhóm bài được giao và tệp kết quả `docs/briefs/p4-4-<nhóm>.result.md` (danh sách bài, số dòng, điểm ngữ pháp đã dùng ở dòng nào, các mục index). Không sửa tệp nào khác, không tăng `CACHE_NAME`/`DATA_VERSION`, không commit.
