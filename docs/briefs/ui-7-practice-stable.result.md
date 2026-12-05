# Kết quả UI-7: nút Kiểm tra / Tiếp giữ vị trí

## Đã thay đổi

- `views/practice/practice.js`: đặt hàng nút chính trước kết quả và chi tiết câu; giữ nguyên câu điền từ, nghĩa, lựa chọn và thứ tự các chip sau khi kiểm tra. Khóa các chip đã trả lời. Kết quả đúng/sai nằm ngay dưới nút.
- `views/practice/practice.css`: giữ chiều rộng tối thiểu của nút khi đổi nhãn; trên điện thoại, giới hạn chiều cao phần bài tập và cho cuộn khi nội dung dài để chừa chỗ cho nút, kết quả và thanh tab. Giữ vị trí cuộn phần bài tập khi render lại; sang câu mới bắt đầu ở đầu phần bài tập.
- CSS mới đều nằm trong `:where(#v-practice)`, dùng thành phần/token hiện có, không thêm màu hay chuyển động.
- Không sửa tệp dùng chung, cache, service worker hay view khác. Không commit.

## Đã kiểm tra

- `node --check views/practice/practice.js`: đạt.
- `node tools/check-practice-meta.mjs`: đạt.
- `git diff --check -- views/practice`: đạt.
- Chromium localhost: 180 câu ở 375×812, 360×812 và 1280×812, gồm nghe, điền từ, sắp xếp; đáp án đúng, sai và sắp xếp chưa đủ từ. Độ lệch `getBoundingClientRect().top` trước/sau kiểm tra: **0 px**. Không tràn ngang, nút điện thoại nằm trên vùng 90 px cuối màn hình; focus chuyển sang Tiếp.
- Thử riêng bốn nghĩa dài nhất trong dữ liệu HSK 1–4, câu điền dài và câu sắp xếp chín chip ở 375×812. Độ lệch nút **0 px**; đáy nút tối đa 666,33 px, đáy kết quả tối đa 719,13 px. Vị trí cuộn nội bộ được giữ nguyên (nghe: 137 px; điền: 16 px).
- Thử phím chọn đáp án, Enter để kiểm tra, Space để nghe lại, khóa lựa chọn/chip, gợi ý chạm từ và các nút từ trong câu. Hoàn thành mười câu vẫn hiện Kết quả và nút đưa từ sai vào ôn; bộ đếm luyện câu tăng đúng 10.
- Đã xem ảnh giao diện điện thoại sau khi trả lời câu sắp xếp.

## Chưa kiểm tra được / Claude nên xem

- Chưa thử cảm ứng, vùng an toàn và âm thanh nghe được trên điện thoại/PWA thật hoặc Safari. Trên máy thật, kiểm tra câu dài có thể cuộn hết lựa chọn, chọn xong vị trí cuộn vẫn giữ nguyên và có thể bấm Tiếp ngay.
- Kiểm tra lại ba dạng bài trong giao diện thường và giảm chuyển động, các theme, phát âm tự động, Space nghe lại và chạm từ mở nghĩa/lưu từ.
- Claude tăng cache khi phát hành như brief yêu cầu.
