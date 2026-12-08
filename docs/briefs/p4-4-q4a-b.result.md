# P4-4 · Q4A, bài 6–10

Đã soạn năm bài theo `p4-4-hoi-thoai-theo-quyen.md`, mục 2a của `p4-2-hoi-thoai-ban-thu.md`, tóm tắt quyển 4A và từ vựng trong repo. Lời thoại, tình tiết tự soạn, dùng nhân vật của app. Nội dung chờ Claude duyệt; âm thanh và gộp index do Claude thực hiện. Không commit.

## Tệp và số lượng

| Tệp | Tình huống | Lượt thoại | Vai | Điểm ngữ pháp | Câu hỏi | Chỗ trống |
|---|---|---:|---:|---:|---:|---:|
| `data/dialogues/q4a-6.json` | Điền phiếu và chờ khám ở bệnh viện | 12 | 3 | 4 | 4 | 5 |
| `data/dialogues/q4a-7.json` | Rút gọn câu hỏi khảo sát khách mua cốc | 12 | 2 | 4 | 4 | 5 |
| `data/dialogues/q4a-8.json` | Để máy tính ở nhà, đi dạo ngoại ô | 10 | 2 | 4 | 4 | 5 |
| `data/dialogues/q4a-9.json` | Làm sách ảnh tặng bạn sắp chuyển nhà | 12 | 2 | 4 | 4 | 5 |
| `data/dialogues/q4a-10.json` | Mượn áo ấm và tham gia trao đổi quần áo | 12 | 2 | 4 | 4 | 5 |

Tổng: **58 lượt thoại, 20 câu hỏi, 20 mục ngữ pháp, 25 chỗ trống**. Mỗi bài được ghi xuống tệp ngay khi soạn xong, theo thứ tự 6 → 7 → 8 → 9 → 10.

Vai A là 阮明, giọng `zh-CN-YunxiNeural`. Vai B là 李娜 ở bài 6, 8, 10, giọng `zh-CN-XiaoxiaoNeural`; 张浩 ở bài 7, 9, giọng `zh-CN-YunjianNeural`. Bài 6 có vai C là 护士, giọng `zh-CN-XiaoyiNeural`. Các lượt đứng cạnh nhau có giọng khác nhau.

## Điểm ngữ pháp và dòng sử dụng

`line` đếm từ **0**, trùng `patterns.line` trong JSON. Mỗi hàng dưới đây ứng với một mục `patterns`.

| Bài | Điểm ngữ pháp | `line` | Trích lời thoại tự soạn |
|---|---|---:|---|
| 6 | 形容词“厉害”：动词＋得＋很厉害 | 0 | 今天咳得很厉害 |
| 6 | 固定格式“有什么好……的？” | 3 | 有什么好客气的？ |
| 6 | 频率副词“偶尔” | 0 | 我昨天只是偶尔咳嗽 |
| 6 | 目的复句“……，好……” | 7 | 请把情况写清楚，好让医生了解你哪里不舒服 |
| 7 | 在……方面 | 1 | 在选择产品方面，客户最关心什么？ |
| 7 | 既然……，就…… | 3 | 既然每个人只有五分钟，就先问最重要的三个 |
| 7 | 拿……来说 | 5 | 拿这个杯子来说 |
| 7 | 主语＋使＋宾语＋动词短语 | 8 | 这使我想起上次的经验 |
| 8 | 不管……，都…… | 3 | 不管有多忙，我们都得给自己一点儿休息的时间 |
| 8 | ……，否则…… | 5 | 今天早点儿睡，否则明天又没精神 |
| 8 | 跟……相比 | 6 | 跟在市区逛街相比，我更想去看自然风景 |
| 8 | 有A有B | 7 | 那里有花有树 |
| 9 | 不……也…… | 3 | 不看我也记得 |
| 9 | 尽管……，但是…… | 1 | 尽管以后不能常见面，但是我们还可以相互支持 |
| 9 | 指示代词“此” | 6 | 此书送给我们共同的朋友李娜 |
| 9 | 时间副词“从来” | 4 | 她从来不笑话我的中文 |
| 10 | 说什么也得…… | 3 | 出门前说什么也得看看天气 |
| 10 | 有的是 | 7 | 能穿的衣服有的是 |
| 10 | 连词“而”：对比 | 2 | 我家乡冬天也比较暖和，而北京现在已经要穿大衣了 |
| 10 | 频率副词“再次” | 5 | 大家要再次举办交换衣服的活动 |

Ở bài 9, 此 nằm trong lời đề tặng được nhân vật đọc lên; lượt sau nói rõ lời này hơi trang trọng và phù hợp với trang đầu sách. Bài 10 nối tình huống thiếu áo ấm với hoạt động trao đổi quần áo tự soạn, dùng cả chủ đề khí hậu và bảo vệ môi trường.

## Từ vựng

Tỉ lệ tính theo lượt xuất hiện của token ba phần tử, dùng tập từ và logic `known`, `skip`, `splits`, nhận diện tên riêng của `tools/check-dialogues.mjs`. Từ của chính bài đếm theo mục từ khác nhau khớp nguyên token, lọc `String(book) === "4a"` và số bài, không tính tên riêng.

| Bài | Từ của chính bài | Token trong danh sách / tổng | Tỉ lệ | Từ chỉ xuất hiện ở quyển sau |
|---|---:|---:|---:|---|
| 6 | 16 | 142 / 148 | 95,95% | Không |
| 7 | 18 | 179 / 180 | 99,44% | Không |
| 8 | 15 | 150 / 153 | 98,04% | 散步 |
| 9 | 17 | 188 / 194 | 96,91% | 拍、回忆 |
| 10 | 16 | 182 / 187 | 97,33% | 毛衣、按 |

Cột quyển sau đối chiếu các token với từ của quyển 4B không có ở các quyển 1–4A trong tập từ giáo trình. Mỗi bài có tối đa hai mục từ như vậy, dưới giới hạn ba. Không tính chữ nằm bên trong một mục từ khác, chẳng hạn 排 trong 排队 hoặc 区 trong 小区.

Các từ của chính bài đã dùng:

- **6:** 咳嗽、厉害、陪、翻译、护士、表、国籍、家庭、地址、挂号、排队、大厅、偶尔、醒、难受、情况。
- **7:** 打扰、市场、调查、计划、内容、细心、客户、想法、任务、经验、产品、提前、既然、困难、优点、缺点、积累、使。
- **8:** 放松、不管、郊区、戴、帽子、项目、加班、熬夜、否则、风景、效率、下降、相比、提醒、市区。
- **9:** 祝、感动、幽默、耐心、幸福、尽管、性格、共同、相互、理解、支持、此、友情、美好、经营、感受、从来。
- **10:** 气温、零下、度、冻、差别、厚、暖和、举办、气候、而、再次、环保、浪费、节约、资源、分类。

Các token ngoài danh sách theo bộ kiểm tra, đều có pinyin và nghĩa Việt theo ngữ cảnh:

- **6:** 咳、昨晚、夜里、填、窗口、话。
- **7:** 想起。
- **8:** 点儿、总。
- **9:** 当成、开朗、总、话、空、分清。
- **10:** 薄、家乡、办、挑。

## Các mục index để Claude gộp

```json
[
 { "id": "q4a-6", "hsk": 4, "level": "vua", "title": "Bài 6 · Điền phiếu khám bệnh", "basedOn": "Q4A-6" },
 { "id": "q4a-7", "hsk": 4, "level": "vua", "title": "Bài 7 · Rút gọn câu hỏi khảo sát", "basedOn": "Q4A-7" },
 { "id": "q4a-8", "hsk": 4, "level": "vua", "title": "Bài 8 · Để máy tính ở nhà", "basedOn": "Q4A-8" },
 { "id": "q4a-9", "hsk": 4, "level": "vua", "title": "Bài 9 · Sách ảnh tặng bạn", "basedOn": "Q4A-9" },
 { "id": "q4a-10", "hsk": 4, "level": "vua", "title": "Bài 10 · Đổi áo ấm trong khu nhà", "basedOn": "Q4A-10" }
]
```

## Kiểm tra đã chạy

- Script Node chạy trực tiếp, không lưu thêm tệp: cả năm JSON hợp lệ, id khớp tên tệp, đúng số lượt và số vai; token ghép khớp mọi câu `zh`.
- Pinyin câu và pinyin token khớp trên cả 58 dòng khi bỏ khoảng trắng, dấu câu và phân biệt hoa/thường; đầu câu viết hoa. Các dạng 一/不 được ghi theo ngữ cảnh, gồm biến điệu và âm nhẹ trong bổ ngữ khả năng.
- Mỗi bài có bốn câu hỏi tiếng Việt, mỗi câu bốn lựa chọn khác nhau; đáp án là số nguyên hợp lệ và dùng đủ bốn vị trí 0–3.
- Mỗi bài có đủ bốn mục `patterns`; tất cả trỏ đến dòng tồn tại và chứa cấu trúc tương ứng trong bảng trên.
- Cả năm đoạn kể lại ở ngôi thứ ba, mỗi đoạn năm chỗ trống; toàn bộ 25 đáp án khớp nguyên văn một token ba phần tử.
- Tất cả bài đạt ít nhất tám từ của chính bài, ít nhất 85% token trong danh sách và không quá ba từ của quyển sau.
- Chạy logic gốc của `tools/check-dialogues.mjs` với năm mục index được đưa vào bộ nhớ và ngưỡng nâng lên 85%, không sửa index hay công cụ: **0 lỗi ngoài âm thanh**, **116 tệp âm thanh thiếu** như dự kiến (58 dòng × hai tốc độ), để Claude tạo.
- Đọc UTF-8 nghiêm ngặt: không BOM, không ký tự thay thế. JSON dùng thụt lề một dấu cách.
- Phần việc này chỉ ghi `q4a-6.json` đến `q4a-10.json` và tệp kết quả này; không sửa index, giao diện, âm thanh, `CACHE_NAME` hay `DATA_VERSION`. Các tệp bài 1–5 xuất hiện đồng thời trong workspace được giữ nguyên. Không commit.
