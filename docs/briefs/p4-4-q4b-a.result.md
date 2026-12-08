# P4-4 · Q4B, bài 11–15 · Kết quả triển khai

Đã soạn năm bài hội thoại theo `p4-4-hoi-thoai-theo-quyen.md`, dùng tóm tắt Q4B, từ vựng trong repo và định dạng của các bài mẫu. Lời thoại và tình tiết tự soạn; bàn giao Claude duyệt nội dung và tạo âm thanh.

## Tệp và số liệu

| Tệp | Tình huống | Lượt thoại | Vai | Từ riêng của bài | Từ trong danh sách / tổng lượt từ | Tỷ lệ |
|---|---|---:|---:|---:|---:|---:|
| `data/dialogues/q4b-11.json` | Bắt đầu học đàn piano | 12 | 2 | 13 | 152 / 155 | 98,06% |
| `data/dialogues/q4b-12.json` | Bữa cơm đón bố mẹ | 12 | 2 | 13 | 171 / 173 | 98,84% |
| `data/dialogues/q4b-13.json` | Ảnh cũ đêm Nguyên tiêu | 12 | 2 | 13 | 162 / 165 | 98,18% |
| `data/dialogues/q4b-14.json` | Có nên mua thêm tất? | 12 | 2 | 17 | 161 / 164 | 98,17% |
| `data/dialogues/q4b-15.json` | Tập phỏng vấn ở hiệu sách | 12 | 2 | 16 | 161 / 163 | 98,77% |

Mỗi bài có 4 câu hỏi tiếng Việt, mỗi câu 4 lựa chọn; đáp án đúng dùng đủ bốn vị trí. Mỗi bài có 4 mục `patterns` và 5 chỗ trống kể lại ngôi thứ ba, khớp nguyên văn với token riêng trong bài. Các bài đều ở mức `vua`, HSK 4.

Nhân vật dùng đúng giọng quy định: 阮明 — `zh-CN-YunxiNeural`, 李娜 — `zh-CN-XiaoxiaoNeural`, 张浩 — `zh-CN-YunjianNeural`, 售货员 — `zh-CN-XiaoyiNeural`. Hai lượt đứng cạnh nhau khác giọng.

## Ngữ pháp và dòng sử dụng

`patterns.line` đếm từ 0; cột lượt thoại đếm từ 1 để đối chiếu khi duyệt.

| Bài | Điểm ngữ pháp | `patterns.line` | Lượt thoại | Dẫn chứng |
|---|---|---:|---:|---|
| 11 | 即使……，也…… | 3 | 4 | 即使每天只练十分钟，也能慢慢进步。 |
| 11 | 就是……，也…… | 6 | 7 | 就是工作忙，我也想每周去一次。 |
| 11 | 不是……，而是…… | 5 | 6 | 目的不是考试，而是学会自己喜欢的曲子。 |
| 11 | 就是说 | 8 | 9 | 就是说，平时在家也能练，不用每天去教室？ |
| 12 | 不怎么 | 2 | 3 | 妈妈最近听力不怎么好。 |
| 12 | 双重否定 — phủ định kép | 6 | 7 | 我不能不向他道歉。 |
| 12 | 无论……，都…… | 7 | 8 | 无论多忙，都要好好说话。 |
| 12 | 为了……而…… | 8 | 9 | 我为了让他们住得舒服而准备了好几天。 |
| 13 | 怎么也没…… | 6 | 7 | 我怎么也没想到，一张老照片能让大家聊那么久。 |
| 13 | 一＋量词＋比＋一＋量词 | 4 | 5 | 参加的人一年比一年多。 |
| 13 | 大约 / 左右 — số ước lượng | 5 | 6 | 今年大约有六十个人；活动六点左右开始。 |
| 13 | 作为 | 3 | 4 | 作为这儿的居民，我负责给大家拍照。 |
| 14 | 究竟 | 2 | 3 | 价钱究竟差多少？ |
| 14 | 首先……，然后…… | 5 | 6 | 首先看看大小，然后试试走动方不方便。 |
| 14 | 加上 | 8 | 9 | 外套加上袜子是两百一十。 |
| 14 | 对于 | 4 | 5 | 对于我来说，轻一点儿更重要。 |
| 15 | 再也不…… | 10 | 11 | 这次我再也不会忘了。 |
| 15 | 由 | 6 | 7 | 由书店的负责人来面试。 |
| 15 | 主语＋把＋宾语＋动词＋了＋动词 | 8 | 9 | 我刚才把自我介绍读了读。 |
| 15 | A不如B | 7 | 8 | 光看别人的答案，不如自己练一遍。 |

## Từ vựng

Đếm từ riêng của bài bằng cách lọc `String(book) === "4b"` và `lesson`, rồi đối chiếu từng `hanzi` với token nguyên vẹn, không tính lặp:

- Bài 11: 重新、即使、记录、目的、弹、网页、无聊、线下、养成、准时、资料、自学、钢琴.
- Bài 12: 待、道歉、估计、暖、听力、无论、鲜、适合、老家、父母、味道、冷静、商量.
- Bài 13: 传统、大约、回忆、街道、美食、童年、团圆、香、演出、意义、元宵节、左右、作为.
- Bài 14: 促销、广告、加上、价钱、减、降价、究竟、满、牌子、缺、首先、袜子、外套、样式、装、仔细、对于.
- Bài 15: 报名、笔试、毕业生、不如、答、答案、经历、面试、实习、填写、应聘、由、招聘、自我、负责人、短信.

Tỷ lệ trong bảng dùng đúng phép đếm theo lượt token của `tools/check-dialogues.mjs`, gồm cách tách từ ghép, loại số và nhận diện tên riêng bằng pinyin. Những token ngoài danh sách dưới đây đều có pinyin và nghĩa Việt theo ngữ cảnh:

| Bài | Token ngoài danh sách |
|---|---|
| 11 | 总、办、曲子 |
| 12 | 反倒、点儿 |
| 13 | 居民、点儿、保留 |
| 14 | 蓝色 |
| 15 | 招、以及 |

Không dùng từ từ quyển sau Q4B trong bộ dữ liệu đã cung cấp; số từ thuộc quyển sau là 0 ở cả năm bài. Từ ngoài danh sách được ghi riêng như trên.

## Mục index để Claude gộp

```json
[
 { "id": "q4b-11", "hsk": 4, "level": "vua", "title": "Bài 11 · Bắt đầu học đàn piano", "basedOn": "Q4B-11" },
 { "id": "q4b-12", "hsk": 4, "level": "vua", "title": "Bài 12 · Bữa cơm đón bố mẹ", "basedOn": "Q4B-12" },
 { "id": "q4b-13", "hsk": 4, "level": "vua", "title": "Bài 13 · Ảnh cũ đêm Nguyên tiêu", "basedOn": "Q4B-13" },
 { "id": "q4b-14", "hsk": 4, "level": "vua", "title": "Bài 14 · Có nên mua thêm tất?", "basedOn": "Q4B-14" },
 { "id": "q4b-15", "hsk": 4, "level": "vua", "title": "Bài 15 · Tập phỏng vấn ở hiệu sách", "basedOn": "Q4B-15" }
]
```

## Kiểm tra đã chạy

- Chạy mã nguồn `tools/check-dialogues.mjs` trong bộ nhớ, thay index đầu vào bằng riêng năm bài mới và bỏ vòng kiểm tra âm thanh. Không sửa validator hay `index.json`. Kết quả: `Sạch.`
- Chạy kiểm tra Node bổ sung trên cả năm tệp: JSON hợp lệ; `id` khớp tên tệp; đúng các trường; 10–13 lượt, 2–3 vai; token ghép đúng toàn bộ `zh`; token có đủ pinyin/nghĩa; pinyin câu khớp pinyin token sau khi bỏ khoảng trắng, dấu câu và khác biệt hoa/thường.
- Kiểm tra 4 câu hỏi × 4 lựa chọn, đáp án nguyên trong phạm vi và bốn vị trí đáp án khác nhau; 4 điểm ngữ pháp trỏ đúng dòng chứa cấu trúc; 5 chỗ trống kể lại đều khớp token nguyên vẹn.
- Kiểm tra tối thiểu 8 từ của chính bài, tỷ lệ từ trong danh sách ít nhất 85%, giọng nhân vật, không dùng tên nhân vật bị cấm và không có ký tự thay thế Unicode.
- Các JSON ghi UTF-8 không BOM, thụt lề 1 dấu cách, mỗi token một dòng theo bài mẫu.

Phạm vi ghi của lượt này: năm JSON bài 11–15 và tệp kết quả này. Không sửa UI, `data/dialogues/index.json`, `CACHE_NAME`, `DATA_VERSION` hay công cụ. Không tạo âm thanh; không commit. Claude thực hiện bước duyệt, gộp index và tạo âm thanh theo brief.
