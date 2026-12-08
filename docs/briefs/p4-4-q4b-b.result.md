# P4-4 · Q4B, bài 16–20

Đã soạn nội dung cho năm bài 16–20 theo `p4-4-hoi-thoai-theo-quyen.md`. Tình huống và lời thoại tự soạn, dùng nhân vật của app. Nội dung chờ Claude duyệt; âm thanh và gộp index do Claude thực hiện. Không commit.

## Tệp và số lượng

| Tệp | Tình huống | Lượt thoại | Vai | Điểm ngữ pháp | Câu hỏi | Chỗ trống |
|---|---|---:|---:|---:|---:|---:|
| `data/dialogues/q4b-16.json` | Đổi chỗ trao đổi sách vì dự báo mưa | 12 | 2 | 4 | 4 | 5 |
| `data/dialogues/q4b-17.json` | Rủ bạn tập bóng bàn sau giờ làm | 12 | 2 | 4 | 4 | 5 |
| `data/dialogues/q4b-18.json` | Đặt lịch giặt đồ đến lấy tận nhà | 12 | 2 | 4 | 4 | 5 |
| `data/dialogues/q4b-19.json` | Tập lời thoại trước buổi diễn kịch | 12 | 2 | 4 | 4 | 5 |
| `data/dialogues/q4b-20.json` | Chọn chuyến bay và tính giờ đi biển | 12 | 2 | 4 | 4 | 5 |

Vai A là 阮明, giọng `zh-CN-YunxiNeural`. Vai B là 李娜 ở bài 16, 18, 19, giọng `zh-CN-XiaoxiaoNeural`; 张浩 ở bài 17, 20, giọng `zh-CN-YunjianNeural`. Các lượt liền nhau dùng giọng khác nhau.

## Điểm ngữ pháp và dòng sử dụng

`line` đếm từ **0**, trùng với `patterns.line` trong JSON. Mỗi hàng tương ứng một mục `patterns`.

| Bài | Điểm ngữ pháp | `line` | Trích lời thoại tự soạn |
|---|---|---:|---|
| 16 | 主语＋把＋宾语＋动词＋了 | 3 | 我已经把公园的预约取消了 |
| 16 | ……，并且…… | 5 | 图书馆同意借给我们一个房间，并且提供桌椅 |
| 16 | 说不定 | 8 | 说不定会有更多人参加 |
| 16 | 却 | 1 | 我本来想在公园办，天气预报却说那天有大雨 |
| 17 | 你×你的吧 | 1 | 你写你的吧 |
| 17 | 一A一B | 3 | 一来一回只要二十分钟 |
| 17 | 主语＋表扬／批评＋宾语1＋动词＋宾语2 | 5 | 教练昨天还表扬我认真完成了每次训练 |
| 17 | 连……都……，更…… | 7 | 连六十岁的新会员都能慢慢学会，更不用说你了 |
| 18 | 数词＋形容词＋量词 | 0 | 一大袋衣服 |
| 18 | 被动句：主语＋让／叫＋宾语＋动词＋其他成分 | 6 | 我的外套让店员送错了地方 |
| 18 | 到底 | 2 | 你到底怎么预约的？ |
| 18 | ……，然而…… | 4 | 这样确实方便，然而我还是不太放心 |
| 19 | 不是……，就是…… | 2 | 不是说得太快，就是声音太小 |
| 19 | 动词＋一×是一× | 3 | 今天能练一段是一段 |
| 19 | 把字句＋动量补语 | 4 | 我把这段对话读了三遍 |
| 19 | 把字句＋时量补语 | 1 | 我们已经把这出话剧排了两个星期 |
| 20 | 难道 | 2 | 难道我们要为了省钱，在机场等一下午吗？ |
| 20 | 疑问代词构成的反问句 | 3 | 谁愿意把假期都花在等飞机上呢？ |
| 20 | ×就×（点儿）吧 | 4 | 贵就贵点儿吧 |
| 20 | 要是……，否则…… | 6 | 要是想赶上中午的大巴，我们就得早点出门，否则路上堵车就麻烦了 |

## Từ vựng

Đếm theo lượt xuất hiện của token có ba phần tử, dùng đúng tập từ và hàm nhận diện từ ghép, số, tên riêng của `tools/check-dialogues.mjs`. Từ của chính bài được đếm theo mục từ khác nhau, khớp nguyên token, lọc `String(book) === "4b"` và số bài, không tính tên riêng.

| Bài | Từ của chính bài | Token trong danh sách / tổng | Tỉ lệ |
|---|---:|---:|---:|
| 16 | 15 | 152 / 163 | 93,25% |
| 17 | 16 | 195 / 200 | 97,50% |
| 18 | 11 | 160 / 171 | 93,57% |
| 19 | 13 | 185 / 189 | 97,88% |
| 20 | 14 | 192 / 199 | 96,48% |

Các từ của chính bài đã dùng:

- **16:** 本来、并且、等到、取消、确实、失望、时间表、说不定、调整、推迟、详细、早晨、增加、灵活、却。
- **17:** 表扬、操场、鼓励、好处、会员、健身房、教练、进步、乒乓球、球队、设备、受伤、体重、训练、准确、动作。
- **18:** 到底、取、然而、上门、说明、推出、预约、注册、二维码、费用、不必。
- **19:** 鼓掌、观众、话剧、排、期待、庆祝、图片、演员、邀请、整理、自信、作品、作者。
- **20:** 乘、大巴、导游、登机、航班、节省、解释、难道、所有、小说、值机、转机、堵车、安检。

Các token ngoài danh sách theo bộ kiểm tra, đều có pinyin và nghĩa Việt theo ngữ cảnh:

- **16:** 办、预报、刚、回复、桌椅、今晚、毕竟、人数、免得、确认。
- **17:** 背、中心、报告、基本、瓶。
- **18:** 袋、洗衣店、刚、扫、店员、确认、填、约。
- **19:** 熟、扮演、人物、合作。
- **20:** 定、直飞、点儿、办、今晚、窗外、安心。

Tập từ giáo trình trong repo kết thúc ở 4B; không có mục từ nào được lấy từ quyển sau 4B. Các từ ngoài tập được liệt kê riêng ở trên để Claude duyệt.

## Các mục index để Claude gộp

```json
[
 { "id": "q4b-16", "hsk": 4, "level": "kho", "title": "Bài 16 · Đổi chỗ trao đổi sách", "basedOn": "Q4B-16" },
 { "id": "q4b-17", "hsk": 4, "level": "kho", "title": "Bài 17 · Rủ bạn tập bóng bàn", "basedOn": "Q4B-17" },
 { "id": "q4b-18", "hsk": 4, "level": "kho", "title": "Bài 18 · Hẹn giặt đồ tận nhà", "basedOn": "Q4B-18" },
 { "id": "q4b-19", "hsk": 4, "level": "kho", "title": "Bài 19 · Tập kịch trước buổi diễn", "basedOn": "Q4B-19" },
 { "id": "q4b-20", "hsk": 4, "level": "kho", "title": "Bài 20 · Chọn chuyến bay đi biển", "basedOn": "Q4B-20" }
]
```

## Kiểm tra đã chạy

- Script Node chạy trực tiếp, không lưu thêm tệp: năm JSON hợp lệ; đúng id; 12 lượt và hai vai mỗi bài; token ghép khớp từng câu `zh`; pinyin câu và token khớp trên cả 60 dòng khi bỏ khoảng trắng, dấu câu và phân biệt hoa/thường.
- Mỗi bài có bốn câu hỏi, mỗi câu bốn lựa chọn; `answer` là số nguyên hợp lệ và dùng đủ bốn vị trí 0–3. Mỗi bài có đủ bốn mục `patterns`, tất cả trỏ đến dòng tồn tại.
- Mỗi đoạn kể lại ở ngôi thứ ba có năm chỗ trống; toàn bộ 25 đáp án khớp nguyên văn một token ba phần tử trong bài.
- Kiểm đủ ít nhất tám từ của chính bài và ngưỡng 85% từ trong danh sách; tất cả đạt.
- Chạy logic gốc của `tools/check-dialogues.mjs` với danh sách năm bài được thay trong bộ nhớ, không sửa index hay công cụ: **0 lỗi ngoài âm thanh**; **120 tệp âm thanh còn thiếu** như dự kiến (60 dòng × hai tốc độ), để Claude tạo.
- Kiểm đọc UTF-8 nghiêm ngặt, không BOM, không ký tự thay thế; chữ Hán và dấu tiếng Việt được giữ nguyên. JSON thụt lề một dấu cách, token cùng dạng với các bài mẫu.
- Phần việc này chỉ ghi năm JSON trên và tệp kết quả này; không ghi index, code giao diện, âm thanh, `CACHE_NAME` hay `DATA_VERSION`. Các thay đổi khác xuất hiện đồng thời trong workspace được giữ nguyên.
