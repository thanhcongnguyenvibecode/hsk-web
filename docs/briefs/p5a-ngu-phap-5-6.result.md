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

## Cần rà soát lại (chưa làm)
Nội dung cấp 5–6 do Claude soạn một lượt, chưa ai đọc lại.
- Các điểm khẩu ngữ khó giải thích ngắn: 5-32 (tân ngữ là người làm hành động), 5-70/5-71 và 6-54 (cấp độ đoạn văn, câu ghép hai tầng), 6-38 (tân ngữ chỉ nơi chốn).
- Sau đó đọc lướt phần còn lại, nhất là các mẫu khẩu ngữ (5-58..5-69, 6-56..6-67), và chạy thử bài điền từ của 29 điểm có `marker` để xem đáp án nhiễu.
