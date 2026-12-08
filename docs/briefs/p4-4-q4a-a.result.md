# P4-4 · Q4A bài 1–5

Đã tự soạn và ghi lần lượt từng bài vào `data/dialogues/q4a-1.json` đến `q4a-5.json`, UTF-8 không BOM, thụt lề 1 dấu cách. Lời thoại, tình tiết dùng nhân vật của app; không dùng nhân vật hoặc chép lời thoại của sách. Nguồn khung bài: `book4a-p1-summary.md`; từ vựng: `vocab-hsk30-course.json`.

## Các bài đã tạo

| Tệp | Tên tình huống | Lượt thoại | Vai | Từ riêng của bài đã dùng | Từ trong danh sách / tổng token từ | Tỉ lệ |
|---|---|---:|---:|---:|---:|---:|
| `data/dialogues/q4a-1.json` | Chọn môn cho học kỳ mới | 10 | 2 | 20 | 109/110 | 99,09% |
| `data/dialogues/q4a-2.json` | Hẹn xem nhà buổi tối | 10 | 2 | 16 | 127/129 | 98,45% |
| `data/dialogues/q4a-3.json` | Sửa địa chỉ giao đèn | 10 | 2 | 17 | 131/135 | 97,04% |
| `data/dialogues/q4a-4.json` | Cùng mang sách đến trường | 11 | 2 | 15 | 131/134 | 97,76% |
| `data/dialogues/q4a-5.json` | Mỗi người chọn một món | 11 | 3 | 16 | 141/144 | 97,92% |

Tỉ lệ đếm theo số lần xuất hiện token, dùng cùng tập từ, quy tắc tách từ ghép và ngoại lệ tên riêng/số của `tools/check-dialogues.mjs`. Từ riêng của bài là các mục khác nhau khớp nguyên token khi lọc `String(book) === '4a'` và `lesson` tương ứng.

| Bài | Từ riêng của bài có trong lời thoại |
|---|---|
| 1 | 材料、国际、活动、获得、减轻、奖学金、交流、经济、课程、贸易、任何、入学、申请、适应、随着、通知、压力、要是、知识、专业 |
| 2 | 并、不过、出租、厨房、房租、价格、就是、客厅、理想、亮、入住、收拾、位置、由于、周围、平常 |
| 3 | 保护、不仅、购物、货、结账、快递、密码、软件、扫码、甚至、熟悉、随便、网购、于是、支付、直接、个人 |
| 4 | 充电、感谢、互相、既、距离、来不及、来得及、联系、免费、顺便、提、再说、之间、重、剩 |
| 5 | 安排、肚子、敢、各、够、聚餐、辣、午餐、咸、油、至少、中餐、座位、辣子鸡、汤、付 |

## Điểm ngữ pháp

“Dòng” đếm từ 1 để đọc đối chiếu. `patterns.line` là chỉ số từ 0 trong JSON. Mỗi bài có đúng 4 mục `patterns` bao phủ đủ bảng ngữ pháp của bài sách.

| Bài | Điểm ngữ pháp | Dòng | `patterns.line` |
|---|---|---:|---:|
| 1 | 任何……都…… | 6 | 5 |
| 1 | 要是……，就…… | 4 | 3 |
| 1 | 随着……，…… | 8 | 7 |
| 1 | 一方面……，另一方面…… | 5 | 4 |
| 2 | ……就是了 | 8 | 7 |
| 2 | ……，不过…… | 3 | 2 |
| 2 | ……，并…… | 4 | 3 |
| 2 | 由于……，…… | 2 | 1 |
| 3 | ……是……，不过…… | 5 | 4 |
| 3 | 不仅……，还…… | 4 | 3 |
| 3 | ……，甚至…… | 9 | 8 |
| 3 | ……，于是…… | 3 | 2 |
| 4 | 动词＋得／不＋了 | 1 | 0 |
| 4 | ……，再说…… | 5 | 4 |
| 4 | 既……，又…… | 6 | 5 |
| 4 | 来得及／来不及 | 8 | 7 |
| 5 | 至少…… | 5 | 4 |
| 5 | 够＋形容词＋的 | 6 | 5 |
| 5 | 各……各的 | 3 | 2 |
| 5 | 等……再…… | 9 | 8 |

Ví dụ bổ sung trong cùng bài: Q4A-2 dòng 6 dùng `并不吵` (并 nhấn mạnh phủ định); Q4A-4 dòng 2 dùng `提不了` đối chiếu `提得了` ở dòng 1; Q4A-5 dòng 8 dùng `够我们三个人喝` (够 là động từ “đủ”).

## Kiểm tra nội dung và cấu trúc

Đã chạy kiểm tra Node trực tiếp trên từng tệp sau khi ghi; không thêm script vào repo. Đã kiểm tra:

- Đọc UTF-8 nghiêm ngặt, không BOM; JSON hợp lệ, `id` khớp tên tệp, đủ trường theo mẫu.
- Đúng 9–12 lượt thoại và 2–3 vai; giọng nhân vật đúng brief, các vai kế tiếp khác giọng.
- Mọi `tokens` ghép đúng `zh`; token từ có đủ pinyin/nghĩa Việt, token dấu câu đúng dạng.
- Pinyin cả câu khớp pinyin token sau khi bỏ khác biệt khoảng trắng, dấu câu và chữ hoa; đầu câu/tên riêng viết hoa, 一/不 ghi theo cách đọc trong ngữ cảnh.
- Mỗi bài 4 câu hỏi tiếng Việt, mỗi câu 4 lựa chọn, `answer` là chỉ số hợp lệ; trong từng bài đủ cả bốn vị trí đáp án đúng.
- Mỗi bài 4 mục `patterns`, mọi `line` tồn tại; đủ 20 điểm ngữ pháp của nhóm bài.
- Mỗi đoạn kể lại ngôi thứ ba có 5 chỗ trống; mọi đáp án khớp nguyên một token trong lời thoại.
- Ít nhất 8 từ riêng của từng bài; tỉ lệ từ trong danh sách đều vượt 85%.
- Từ có mục từ gốc ở Q4B: bài 1 có 口语、报名 (2 từ, 2 lần); bài 2 có 窗户、考虑 (2 từ, 3 lần); bài 3–5 không có. Không bài nào vượt giới hạn 3.
- Không có tên nhân vật sách bị cấm; mọi tiêu đề index dài tối đa 40 ký tự.

| Bài | Token ngoài danh sách theo cách đếm của checker | Chỗ trống kể lại |
|---|---|---|
| 1 | 刚 | 入学、材料、交流、适应、奖学金 |
| 2 | 房客、套 | 房租、客厅、位置、周围、入住 |
| 3 | 盏、扫、付款码、今晚 | 网购、快递、软件、扫码、密码 |
| 4 | 箱、堵、反而 | 重、免费、来得及、联系、互相 |
| 5 | 清淡、靠、窗 | 午餐、至少、座位、汤、付 |

Các token ngoài danh sách đều có pinyin và nghĩa Việt theo ngữ cảnh. Chưa tạo âm thanh; Claude tạo âm thanh và duyệt nội dung. Không chạy checker toàn index vì các bài mới chưa được gộp vào index; kiểm tra trực tiếp dùng cùng thuật toán đếm từ và ngưỡng 85% của brief.

## Mục index để Claude gộp

```json
[
 { "id": "q4a-1", "hsk": 4, "level": "vua", "title": "Bài 1 · Chọn môn cho học kỳ mới", "basedOn": "Q4A-1" },
 { "id": "q4a-2", "hsk": 4, "level": "vua", "title": "Bài 2 · Hẹn xem nhà buổi tối", "basedOn": "Q4A-2" },
 { "id": "q4a-3", "hsk": 4, "level": "vua", "title": "Bài 3 · Sửa địa chỉ giao đèn", "basedOn": "Q4A-3" },
 { "id": "q4a-4", "hsk": 4, "level": "vua", "title": "Bài 4 · Cùng mang sách đến trường", "basedOn": "Q4A-4" },
 { "id": "q4a-5", "hsk": 4, "level": "vua", "title": "Bài 5 · Mỗi người chọn một món", "basedOn": "Q4A-5" }
]
```

Phạm vi ghi của lượt này: 5 JSON trên và tệp kết quả này. Không sửa `data/dialogues/index.json`, giao diện, `CACHE_NAME` hoặc `DATA_VERSION`; không commit.
