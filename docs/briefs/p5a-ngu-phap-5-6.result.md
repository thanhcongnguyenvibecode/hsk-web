# P5a: ngữ pháp HSK 3.0 cấp 5–6 (kết quả)

Claude tự làm, không giao Codex (2026-12-10).

## Đã làm
- `data/grammar/hsk3/5.json` (71 điểm) và `6.json` (66 điểm), cùng định dạng với cấp 1–4. Nguồn không có id `6-47`, nên cấp 6 có 66 điểm.
- `index.json` và `review.json` có thêm cấp 5–6. Bài điền từ có 29 chữ đánh dấu (`marker`); bài sắp xếp câu dùng các câu có âm thanh.
- Mỗi điểm có 2–4 ví dụ. 42 câu lấy từ bộ dữ liệu no7z (có âm thanh và bản dịch sẵn); các câu còn lại là câu mẫu chính thức hoặc câu tự đặt, pinyin tự ghi.
- `tools/build-grammar.mjs` kiểm tra cấp 1–6. Cấp 5–6 không có `grammar_tags`/`pattern` trong nguồn, nên câu có `sid` được chọn tay và không kiểm tra tag.
- `js/grammar.js`: thêm chữ mới vào `markerGroups` để đáp án nhiễu không trùng chữ cũng đúng ngữ pháp (ví dụ 依据/根据, 尽管/即使, 以便/就, 所/正在).
- Sửa lỗi chính tả của nguồn trong `forms`: 名重词 → 名量词, 尽管……名声 → 但是; trong câu mẫu: 舟错 → 犯错.

## Cách kiểm tra
- `node tools/build-grammar.mjs` (cần `tools/.cache/grammar_points.json` và `sentences-v1.2.2.json` của no7z v1.2.2).
- Pinyin tự ghi được so với CVDICT bằng một script tạm (không đưa vào repo); 305 câu, không còn lỗi thật.

## Rà soát lại (2026-12-17, đã làm)
Claude đọc lại cả 137 điểm cấp 5–6 (giải thích, công thức, câu ví dụ, pinyin, bản dịch).

**Nội dung đã sửa**
- 5-04: pinyin 大都 nghĩa “phần lớn” là dàdōu (trước ghi dàdū, cách đọc của “thủ đô”).
- 5-32: giải thích rõ câu bắt đầu bằng nơi chốn/thời gian, sau động từ là người/vật chưa xác định (一个, 一位), tiếng Việt thường nói “có … đến/đứng”.
- 5-58: 你可来了 dịch lại là “cuối cùng bạn cũng đến” (trước: “bạn đến rồi đấy à”), sửa giải thích theo.
- 6-38: giải thích tân ngữ nơi chốn nói chung (进教室, 回家, 去北京) rồi mới nói khẩu ngữ bỏ 在/到 (放桌子上).
- 6-54: thay ví dụ đầu (thực chất là câu ba tầng) bằng 虽然……但是……；只要……就…… để thấy rõ hai câu ghép; giải thích thêm “tách ở dấu chấm phẩy trước”.
- Bản dịch: 5-15 (从而 = nhờ đó), 5-57 (再也没 = từ đó không bao giờ … nữa), 6-52 (就算 + danh từ = ngay cả).
- Các điểm khác (gồm 5-70, 5-71 và các mẫu khẩu ngữ 5-58..5-69, 6-56..6-67) đọc lại thấy ổn, không sửa.

**Bài điền từ (đáp án nhiễu)**
- Đã chạy thử mọi câu có chữ đánh dấu của cấp 5–6, mỗi câu nhiều lượt, đọc từng đáp án nhiễu xem có điền vừa câu không.
- Tìm thấy các đáp án nhiễu cũng đúng, ví dụ: 我将送给他一件礼物 (thay 偷偷), 他很累，就没来 (thay 因而), 啊，别生气了 (thay 算了), 我将喝咖啡 / 他反而在乎 (thay 不怎么), 这件事还是你负责 (thay 由), 参加的看上去是女生 (thay 大都).
- Sửa trong `js/grammar.js`: `related` giờ là hợp của mọi nhóm chứa chữ đánh dấu (trước chỉ lấy nhóm đầu tiên); thêm 将, 反而, 仿佛 vào nhóm phó từ; thêm các nhóm cặp riêng cho từng trường hợp trên. Số câu điền từ dùng được (≥ 3 đáp án nhiễu) vẫn là 185/185.
