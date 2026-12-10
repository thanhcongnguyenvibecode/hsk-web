# P4-7: Chủ đề "Du lịch và danh thắng" (kết quả)

Chủ repo muốn có bài hội thoại về đi du lịch thật: mua đồ ở các điểm tham quan, nói chuyện về văn hoá, di tích, danh lam thắng cảnh. Claude soạn trực tiếp bằng `tools/dialogue-from-text.mjs` (cách làm như P4-6).

## Bài mới
Chủ đề `du-lich` nằm sau "Dịch vụ và khiếu nại" trong `data/dialogues/index.json`. Nhân vật và lời thoại đều tự soạn; địa danh và phong tục là thông tin thật (chi tiết dễ thay đổi như giờ tắt đèn ở Bến Thượng Hải thì nhân vật nói "nghe nói").

| Bài | HSK | Mức | Nơi | Nội dung |
|---|---|---|---|---|
| du-lich-1 | 3 | Dễ | Cố Cung, Bắc Kinh | Phải đặt vé trước trên mạng bằng số hộ chiếu, 60 tệ mùa cao điểm, vào Ngọ Môn ra cổng bắc, đóng cửa thứ hai |
| du-lich-2 | 3 | Vừa | Tây Hồ, Hàng Châu | Mua trà Long Tỉnh: trà minh tiền và vũ tiền, mặc cả, đóng gói chân không, pha nước 80 độ |
| du-lich-3 | 3 | Dễ | Bến Thượng Hải | Nhờ chụp ảnh, nhà cũ trăm năm từng là ngân hàng, đi thuyền 2 tệ sang Lục Gia Chuỷ |
| du-lich-4 | 4 | Vừa | (lên kế hoạch) | Đi Tây An dịp Quốc khánh: tàu cao tốc, thuê hướng dẫn viên, đạp xe trên tường thành, phố Hồi Dân |
| du-lich-5 | 4 | Vừa | Trường Thành Bát Đạt Lĩnh | "不到长城非好汉", tuyến bắc và tuyến nam, giấy chứng nhận hảo hán, nam châm tủ lạnh mua năm tặng một |
| du-lich-6 | 4 | Khó | Binh mã dũng, Tây An | Hướng dẫn viên kể: hố số 1, nông dân đào giếng năm 1974, Tần Thuỷ Hoàng, màu phai khi gặp không khí, không dùng đèn flash |
| du-lich-7 | 4 | Khó | Chùa Linh Ẩn, Hàng Châu | Vé núi Phi Lai và vé chùa, ba nén hương miễn phí, không giẫm ngưỡng cửa, không chỉ tay vào tượng, tượng Di Lặc |
| du-lich-8 | 4 | Vừa | Phố Hồi Dân, Tây An | Bánh kẹp thịt bò (người Hồi không ăn thịt lợn), tự bẻ bánh chan canh thịt dê cỡ hạt đậu, tỏi ngâm đường |
| du-lich-9 | 5 | Khó | Đồn công an, Tây An | Mất hộ chiếu: biên nhận trình báo, giấy xác nhận mất ở phòng xuất nhập cảnh để đi tàu, làm lại hộ chiếu ở đại sứ quán, làm lại thị thực |

Vai phụ nam dùng giọng mới `zh-CN-YunyangNeural` (ông chủ quán, cảnh sát).

Tổng: 16 chủ đề, 109 bài (HSK 1: 15, HSK 2: 15, HSK 3: 34, HSK 4: 41, HSK 5: 4).

## Kiểm tra
- `node tools/check-dialogues.mjs`: sạch; tỉ lệ từ trong danh sách của 9 bài mới từ 83% đến 98%.
- Âm thanh: `node tools/build-dialogue-audio.mjs du-lich-1 … du-lich-9`, 192 tệp mới.
- Localhost khung 375×812: chủ đề hiện trong nhóm HSK 3/4/5, bài mở được, âm thanh tải 200, console sạch.
- `CACHE_NAME` lên `hsk-web-v42`.
