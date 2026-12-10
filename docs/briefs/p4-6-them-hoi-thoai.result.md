# P4-6: Thêm 14 bài hội thoại HSK 3–5 (kết quả)

Mục tiêu: đủ 100 bài hội thoại, thêm nhiều bài từ HSK 3 trở lên. Claude soạn trực tiếp, không qua Codex.

## Bài mới
Bốn chủ đề mới, xếp trước các chủ đề "Giáo trình" trong `data/dialogues/index.json`. Nhân vật và tình tiết đều tự soạn; mỗi bài bám chủ đề và ngữ pháp của bài giáo trình ghi ở `basedOn`.

| Chủ đề | Bài | HSK | Mức | Tình huống |
|---|---|---|---|---|
| Sân bay và đi xa | san-bay-1 | 3 | Dễ | Làm thủ tục, vali quá cân, xin ghế cạnh cửa sổ |
| | san-bay-2 | 4 | Vừa | Vali không về cùng chuyến nối, khai thất lạc, hỏi hoàn tiền mua quần áo |
| | san-bay-3 | 5 | Khó | Chuyến bay huỷ vì bão, đổi vé hay trả vé, khách sạn do hãng lo (3 vai) |
| Ngân hàng và giấy tờ | ngan-hang-1 | 3 | Vừa | Làm thẻ ngân hàng để nhận lương làm thêm |
| | ngan-hang-2 | 4 | Vừa | Thẻ bị khoá vì nhập sai mật khẩu, hỏi chuyển tiền về Việt Nam |
| | ngan-hang-3 | 4 | Khó | Gia hạn giấy phép cư trú, quên đăng ký tạm trú sau khi chuyển nhà |
| Công sở | cong-so-1 | 3 | Dễ | Ngày đầu đi làm, đồng nghiệp dẫn đi một vòng |
| | cong-so-2 | 4 | Vừa | Xin nghỉ phép về dự đám cưới em gái |
| | cong-so-3 | 4 | Khó | Khách đòi nộp sớm, họp chia lại việc (3 vai) |
| | cong-so-4 | 5 | Khó | Phỏng vấn xin việc |
| Dịch vụ và khiếu nại | dich-vu-1 | 3 | Dễ | Gửi chuyển phát nhanh |
| | dich-vu-2 | 3 | Vừa | Đổi gói cước điện thoại |
| | dich-vu-3 | 4 | Vừa | Gọi thợ sửa điều hoà, xin biên lai cho chủ nhà |
| | dich-vu-4 | 5 | Khó | Khiếu nại xin hoàn tiền thẻ phòng gym |

Tổng: 15 chủ đề, 100 bài (HSK 1: 15, HSK 2: 15, HSK 3: 31, HSK 4: 36, HSK 5: 3).

## Công cụ
- `tools/dialogue-from-text.mjs`: soạn bài ở dạng chữ gọn (mỗi dòng thoại là các token `từ|pinyin|nghĩa` cách nhau bằng ` / `, sau ` = ` là câu tiếng Việt; `Q` câu hỏi với `*` trước đáp án đúng; `P` mẫu câu; `RZ`/`RV` kể lại), script ghép `zh` và `py` của cả câu từ token rồi ghi JSON. In ra các mục index để dán vào `index.json`.
- `tools/check-dialogues.mjs`: bài `hsk ≥ 5` được tính thêm danh sách từ `data/hsk2/5.json`.

## Kiểm tra
- `node tools/check-dialogues.mjs`: sạch; tỉ lệ từ trong danh sách của 14 bài mới từ 84% đến 99%.
- Âm thanh: `node tools/build-dialogue-audio.mjs <14 id>` (edge-tts), mỗi dòng có bản thường và bản chậm.
- `CACHE_NAME` lên `hsk-web-v41` (bài hội thoại tải kèm `?v=CACHE_NAME`).
