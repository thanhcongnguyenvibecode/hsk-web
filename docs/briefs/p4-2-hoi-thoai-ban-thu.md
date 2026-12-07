# P4-2: Bản thử Phase 4, tab Hội thoại

## Mục tiêu
Một bản thử nhỏ để chủ repo dùng thật trên điện thoại trước khi soạn nhiều bài: **2 chủ đề × 3 bài (dễ / vừa / khó)**, mỗi bài học theo 4 bước **Nghe hiểu → Lời thoại → Nhắc lại (shadowing) → Kể lại**. Nội dung bám khung giáo trình HSK 3.0 (quyển 3, 4A) nhưng **lời thoại và nhân vật do mình tự soạn**. Không đưa câu chữ hay âm thanh của sách vào repo.

Tài liệu nền (đọc trước): [docs/hsk30-course/](../hsk30-course/README.md): tóm tắt từng quyển và `vocab-hsk30-course.json` (1.726 từ quyển 1–4B, có pinyin và nghĩa Việt).

## Chia việc (chạy lần lượt theo thứ tự, vì 2b và 2c cùng đụng app shell)
| Brief | Ai làm | Tệp được sửa |
|---|---|---|
| **2a. Nội dung + âm thanh** | Claude (soạn tiếng Trung/Việt là phần khó) | `data/dialogues/**`, `tools/build-dialogue-audio.mjs`, `tools/check-dialogues.mjs` |
| **2b. Thanh tab** | Codex hoặc Claude | `index.html`, `js/app.js`, `js/main.js`, `css/components.css`, `css/phone.css`, `views/dict/*` nếu cần |
| **2c. View Hội thoại** | Codex (Claude duyệt) | `views/dialogue/*` (mới), `sw.js` (thêm shell) |

Claude tăng `CACHE_NAME` (đang `hsk-web-v25`) và `DATA_VERSION` (đang `'4'`) một lần khi gộp, rồi commit. Push khi chủ repo đồng ý.

---

## 2a. Nội dung và âm thanh

### Chủ đề và bài
| Chủ đề | Bài | Mức | Bám theo | Tình huống tự soạn |
|---|---|---|---|---|
| `di-lai` Đi lại trong thành phố | 1 | Dễ (HSK 3, 6–8 lượt) | Q3 bài 6, Q4A bài 3 | Hỏi đường từ ga tàu điện đến một khu chung cư; người đi đường chỉ "đi thẳng, đến ngã tư rẽ phải" |
| | 2 | Vừa (4A, 8–10 lượt) | Q4A bài 4 | Ở cửa soát vé tàu điện, điện thoại hết tiền (停机), không quét mã được; nhờ người lạ, mua vé ở máy |
| | 3 | Khó (4A/4B, 10–14 lượt, tốc độ tự nhiên) | Q4B bài 20, Q3 bài 6 | Lỡ chuyến tàu cao tốc vì kẹt xe, ra quầy đổi vé sang chuyến sau, hỏi còn ghế không, chênh giá, trùng ghế trên tàu |
| `an-uong` Ăn uống | 1 | Dễ | Q3 bài 2 | Gọi món ở quán, xin thêm đũa/thìa, hỏi món nào không cay |
| | 2 | Vừa | Q4A bài 5 | Bạn bè ăn chung: mỗi người gọi một vị, "不怕辣/怕不辣", ai trả tiền, 各付各的 và chuyển khoản lại |
| | 3 | Khó | Q4A bài 5, Q4B bài 14 | Món ra sai/quá cay, nói với phục vụ để đổi; thanh toán bằng mã QR, xin hoá đơn, chương trình giảm giá |

Mỗi bài: 2 vai (bài khó có thể 3), câu ngắn kiểu khẩu ngữ. Nhân vật, địa danh, tình tiết là của mình; không chép câu hay đoạn của sách (mẫu câu ngắn thông dụng như "……怎么走？" thì được). Ngữ pháp dùng trong bài lấy từ danh sách điểm ngữ pháp của bài giáo trình tương ứng (xem tóm tắt). **Mỗi bài có ≥ 80% từ nằm trong `vocab-hsk30-course.json` tới quyển tương ứng hoặc trong `data/hsk2/1..4.json`.** Từ ngoài danh sách phải có nghĩa Việt trong token.

### Định dạng `data/dialogues/index.json`
```json
[{ "id": "di-lai", "title": "Đi lại trong thành phố", "lessons": [
  { "id": "di-lai-1", "level": "de", "title": "Hỏi đường đến khu chung cư", "basedOn": "Q3-6, Q4A-3" }
]}]
```

### Định dạng `data/dialogues/<lesson-id>.json`
```json
{
  "id": "di-lai-1",
  "scene": "Ra khỏi ga tàu điện, Minh hỏi một chị đi đường cách đến khu 阳光小区.",
  "speakers": { "A": { "name": "明", "voice": "zh-CN-YunxiNeural" }, "B": { "name": "路人", "voice": "zh-CN-XiaoxiaoNeural" } },
  "lines": [
    { "s": "A", "zh": "请问，阳光小区怎么走？", "py": "Qǐngwèn, Yángguāng xiǎoqū zěnme zǒu?", "vi": "Xin hỏi, đến khu Dương Quang đi thế nào?",
      "tokens": [["请问","qǐngwèn","xin hỏi"],["，"],["阳光小区","Yángguāng xiǎoqū","khu Dương Quang"],["怎么","zěnme","thế nào"],["走","zǒu","đi"],["？"]] }
  ],
  "questions": [
    { "q": "Minh muốn đi đâu?", "choices": ["Ga tàu điện", "Khu chung cư Dương Quang", "Siêu thị", "Bệnh viện"], "answer": 1 }
  ],
  "patterns": [ { "zh": "……怎么走？", "vi": "… đi thế nào?", "line": 0 } ],
  "retell": { "zh": "明从地铁站出来，想去{阳光小区}。路人告诉他一直往前走，到{十字路口}右转。", "vi": "…" }
}
```
- `tokens`: mỗi phần tử `[chữ, pinyin, nghĩa]`; dấu câu chỉ `[chữ]`. Ghép lại phải đúng bằng `zh`.
- `questions`: 3–4 câu trắc nghiệm tiếng Việt, trả lời được sau khi chỉ nghe.
- `patterns`: 2–4 mẫu câu đáng nhớ, trỏ về dòng.
- `retell`: đoạn kể lại ngôi thứ ba; `{…}` là chỗ trống người học điền (lấy từ trong bài), giống dạng 复述 của giáo trình.

### Âm thanh: `tools/build-dialogue-audio.mjs`
- Dùng `edge-tts` (cài `pip install edge-tts`, cần mạng): mỗi dòng một tệp `data/dialogues/audio/<lesson-id>/<n>.mp3` (tốc độ thường) và `<n>-slow.mp3` (`--rate=-30%`), giọng theo `speakers`.
- Chỉ tạo tệp còn thiếu; in tổng dung lượng (mục tiêu < 3MB cho 6 bài).
- Thêm "edge-tts (Microsoft), giọng đọc tổng hợp" vào phần Nguồn dữ liệu nếu cần ghi nguồn.

### Kiểm tra: `tools/check-dialogues.mjs`
Với mọi bài: JSON hợp lệ; `tokens` ghép đúng `zh`; mọi `line` trong `patterns` tồn tại; `answer` trong phạm vi; đủ tệp âm thanh; tỉ lệ từ có trong danh sách (in ra từ ngoài danh sách).

---

## 2b. Thanh tab: chuyển Từ điển lên header, thêm tab Hội thoại
- Thanh tab còn 5 mục: **Tổng quan · Học từ · Ngữ pháp · Luyện câu · Hội thoại**. Tab mới `data-tab="dialogue"`, hash `#hoi-thoai`, icon hai bong bóng thoại (SVG nét như các icon khác).
- Từ điển: nút kính lúp trong header, cạnh nút tài khoản; mở view `dict` như hiện nay (hash `#tu-dien` giữ nguyên). Khi đang ở Từ điển, không tab nào được chọn (như Cài đặt, dùng `PARENT`).
- Thêm `<section id="v-dialogue" hidden></section>`, thêm `'dialogue'` vào `views` của `main.js`, `VIEWS`/`HASH` của `app.js`; gọi `resumeDialogue()` khi vào tab, `stopAudio()` khi rời tab (đã có sẵn).
- Kiểm tra viên kính trượt (`tab-indicator.js`) vẫn đúng với 5 tab; ở 375px chữ tab không xuống dòng.

## 2c. View Hội thoại (`views/dialogue/dialogue.{html,css,js}`)
Xuất `resumeDialogue()`. Theo design-system.md: không ghi mã màu, dùng token; quy tắc điện thoại ở khối `@media` cuối `dialogue.css`.

1. **Danh sách:** thẻ theo chủ đề; mỗi bài một dòng có nhãn mức (Dễ/Vừa/Khó), trạng thái đã xong bước nào.
2. **Màn bài học:** thanh 4 bước, đi tuần tự nhưng bấm quay lại được.
   - **Nghe hiểu:** câu `scene`; nút phát cả bài (phát lần lượt các dòng, giữa các dòng nghỉ 400ms), nút chậm; không hiện chữ. Câu hỏi trắc nghiệm hiện bên dưới, chọn xong báo đúng/sai.
   - **Lời thoại:** từng dòng là một bong bóng theo vai (A trái, B phải); mỗi từ là `button.sentence-token` có `data-word/pinyin/meaning/source="dialogue"` để dùng sẵn popover và nút "Lưu vào sổ từ". Công tắc hiện/ẩn pinyin và nghĩa Việt (lưu `localStorage`). Bấm bong bóng phát dòng đó.
   - **Nhắc lại:** từng dòng: phát (thường/chậm) → tự dừng khoảng `1.2 × thời lượng` để người học nói theo → dòng kế. Có nút "Đóng vai A/B": chỉ phát vai còn lại, đến lượt vai mình thì hiện chữ và để khoảng lặng.
   - **Kể lại:** đoạn `retell` với ô trống; điền bằng cách chọn trong các chip từ (đáp án + 2–3 từ nhiễu lấy từ `tokens` của bài). Xong hiện đoạn đầy đủ và mẫu câu (`patterns`) kèm nút phát dòng gốc.
3. **Tiến độ:** lưu `localStorage['hsk-dialogue']` dạng `{ "<lesson-id>": { "step": 0-4, "ts": 0 } }`. Bản thử **chưa** đồng bộ Firebase, chưa đưa mẫu câu vào SRS (để sau khi thử thật).
4. **Âm thanh:** phát `data/dialogues/audio/...mp3` bằng `Audio`; dừng khi rời bài/tab (dùng chung `stopAudio` hoặc tự quản lý). `sw.js`: thêm các tệp view vào shell; âm thanh hội thoại cache khi phát lần đầu như âm thanh câu.

## Kiểm tra (Claude)
- `node --check` các tệp JS; `node tools/check-dialogues.mjs` sạch.
- Xem thử localhost ở **Mobile 375×812** trước, rồi máy tính: cả 4 bước của 1 bài dễ và 1 bài khó; popover từ; đổi theme `toi` và `son`; tắt mạng sau lần phát đầu vẫn nghe được.
- Không đụng `CACHE_NAME`/`DATA_VERSION` trong 2b/2c; Claude tăng khi gộp.
