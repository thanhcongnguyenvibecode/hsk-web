# Kết quả P4-2a: nội dung và âm thanh hội thoại

Claude làm (2026-12-08).

## Đã làm
- `data/dialogues/index.json` + 6 bài: `di-lai-1..3`, `an-uong-1..3` đúng định dạng trong [p4-2-hoi-thoai-ban-thu.md](p4-2-hoi-thoai-ban-thu.md). Nhân vật tự đặt: 阮明 (Minh, người Việt ở Bắc Kinh), 李娜 (bạn Tứ Xuyên), và các vai 阿姨, 大姐, 售票员, 乘客, 服务员.
  | Bài | Dòng | Từ trong danh sách | Ghi chú |
  |---|---|---|---|
  | di-lai-1 Dễ | 8 | 96% | hỏi đường, 要是……就…… |
  | di-lai-2 Vừa | 10 | 92% | 停机, 来不及/来得及, 既……也……, 再说 |
  | di-lai-3 Khó | 13 | 92% | 3 vai; 改签, 贵就贵点儿吧, 难道, 谁都有……的时候 |
  | an-uong-1 Dễ | 8 | 93% | 想吃什么就点什么, 又……又…… |
  | an-uong-2 Vừa | 10 | 97% | 至少, ×是×但是, 各点各的/各付各的, 等会儿再 |
  | an-uong-3 Khó | 13 | 92% | 3 vai; 也太……了吧, 为了表示歉意, 发票/报销 |
- Pinyin ghi biến điệu của 一/不 (yí ge, bú là) như sách giáo khoa.
- `tools/build-dialogue-audio.mjs`: edge-tts, mỗi dòng `<n>.mp3` + `<n>-slow.mp3` (−30%); chỉ tạo tệp thiếu. 124 tệp, **4,26 MB** (vượt mục tiêu 3 MB; âm thanh tải khi phát, không nằm trong shell nên chấp nhận). Giọng: Yunxi (Minh), Xiaoxiao, Xiaoyi, Yunjian.
- `tools/check-dialogues.mjs`: kiểm JSON, tokens ghép đúng `zh`, vai, `answer`, `patterns.line`, chỗ trống kể lại có trong bài, đủ âm thanh, tỉ lệ từ trong danh sách (từ ghép từ các từ đã biết như 您好 = 您+好 tính là biết; tên riêng có pinyin viết hoa và số được bỏ qua). Kết quả: sạch.

## Sửa một dòng
Sửa thẳng trong JSON (`zh`, `py`, `vi`, `tokens` cùng lúc), chạy `node tools/check-dialogues.mjs`, rồi xoá `audio/<bài>/<n>.mp3` và `<n>-slow.mp3` của dòng đó, chạy lại `node tools/build-dialogue-audio.mjs <bài>`.

## Bổ sung P4-3 (2026-12-08)
- Thêm 12 bài: `mua-sam-1..3`, `suc-khoe-1..3`, `cho-o-1..3`, `xa-giao-1..3` (tỉ lệ từ trong danh sách 82–99%). Tổng 18 bài, 366 tệp âm thanh, 13,5 MB.
- `index.json`: mỗi bài có `hsk` (cấp HSK 3.0 theo quyển giáo trình: Q3 → 3, Q4A/Q4B → 4). Hiện có HSK 3: 8 bài, HSK 4: 10 bài. Bài mới phải có `hsk`; `check-dialogues.mjs` báo lỗi nếu thiếu.
