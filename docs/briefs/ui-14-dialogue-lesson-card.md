# UI-14: Thẻ bài trong danh sách Hội thoại bớt bo tròn

## Vấn đề
Ở danh sách Hội thoại, mỗi bài là `button.btn.dialogue-lesson`, nên ăn quy tắc chung `.btn,.spk{border-radius:var(--radius-pill)}` (css/components.css:163) và thành hình viên thuốc. Trên điện thoại hẹp (375px), hai đầu bo tròn ăn mất chỗ: tên bài dài xuống hai dòng, thanh 4 bước bị ép sát mép. Tiêu đề nhóm cũng bị chật: "HSK 1" bị ngắt thành hai dòng ("HSK" / "1"), "0 / 15 bài đã xong" xuống dòng.

## Yêu cầu
Chỉ sửa `views/dialogue/dialogue.css`.
1. `.dialogue-lesson` bo góc nhẹ như thẻ, không còn dạng viên thuốc: `border-radius:var(--radius-lg)` (thẻ nằm trong thẻ nhóm `--radius-card` nên dùng bán kính nhỏ hơn một bậc). Selector phải thắng `.btn` của components.css mà không dùng `!important` (`:where(#v-dialogue)` có độ ưu tiên 0, nên cần thêm `.btn` vào selector, ví dụ `:where(#v-dialogue) .btn.dialogue-lesson`).
2. Khối `@media(max-width:600px)` cuối tệp: cho thẻ bài thêm chỗ cho chữ:
   - padding thẻ bài vừa phải, chữ không sát viền (ví dụ `var(--space-3)`, như hiện tại);
   - tiêu đề nhóm không ngắt "HSK 1": `summary h2` `white-space:nowrap`; ghi chú "chương trình 3.0" và số bài đã xong được phép xuống dòng nhưng không đẩy chevron ra khỏi hàng;
   - nếu thẻ nhóm (`.card.dialogue-group`) có padding ngang quá lớn ở 375px thì giảm còn khoảng `var(--space-3)` để thẻ bài rộng hơn.
3. Nhãn mức (Dễ/Vừa/Khó) và thanh 4 bước giữ nguyên kiểu (vẫn bo tròn, không đổi).
4. Không ghi mã màu, chỉ dùng token (xem docs/design-system.md).

## Phạm vi
Chỉ sửa `views/dialogue/dialogue.css`. Không tăng `CACHE_NAME`, không commit. Ghi kết quả ngắn vào `docs/briefs/ui-14-dialogue-lesson-card.result.md`.
