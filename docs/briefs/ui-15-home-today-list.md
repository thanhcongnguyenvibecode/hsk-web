# UI-15: Tổng quan gộp 5 thẻ thành một danh sách "Hôm nay"

## Vấn đề
Tab Tổng quan có 5 thẻ (Từ vựng, Ngữ pháp, Sổ từ, Luyện câu, Hội thoại). Mỗi thẻ có 3 lớp: viền thẻ → ô số `num-box` → nút. Khoảng 15 khối có viền trên một màn hình, thẻ không có việc nổi ngang thẻ có việc, 5 nút chỉ lặp lại thanh tab, và thẻ thứ 5 để trống một ô của lưới 2 cột. Chủ repo đã chọn hướng: **một thẻ "Hôm nay", mỗi mục là một hàng bấm được, một nút chính "Bắt đầu" mở việc gấp nhất.**

## Bố cục mới (thay 5 thẻ cũ, các phần khác giữ nguyên)
```
┌───────────────────────────────────────┐
│ Hôm nay: 18 việc                      │  ← tiêu đề thẻ
│ [ Ôn 15 từ ]                          │  ← nút .btn.pri, cả chiều ngang trên điện thoại
├───────────────────────────────────────┤
│ 字 Từ vựng      15 từ cần ôn        › │  ← có việc: số đậm màu --red
│                 4 từ mới · 120 đã học │     dòng phụ nhỏ, màu --mut
│ 法 Ngữ pháp      3 điểm cần ôn       › │
│ 话 Hội thoại     2 mẫu câu cần ôn    › │
│ 听 Luyện câu     0 câu hôm nay       › │  ← không có việc: chữ --mut
│ 本 Sổ từ         5 từ đã lưu         › │
└───────────────────────────────────────┘
```
- **Một** `article.card.home-card.home-wide#home-today` thay cho `#home-words`, `#home-grammar`, `#home-book`, `#home-practice`, `#home-dialogue`. Giữ nguyên `#home-greeting`, `#home-progress`, `#home-activity`, `#home-nudges`.
- **Đầu thẻ:** `h2` "Hôm nay: N việc" (N = tổng việc có hạn hôm nay, xem dưới). Khi không còn việc: "Xong hết việc hôm nay 🎉" (bỏ dòng `home-done` trong greeting để không lặp).
- **Nút chính** (`button.btn.pri`, có `data-go`), chọn theo thứ tự ưu tiên, việc đầu tiên còn > 0:
  1. Từ đến hạn (`wordDue + bookDue`) → `learn`, nhãn "Ôn N từ"
  2. Ngữ pháp đến hạn (`grammar.due`) → `grammar-review`, "Ôn N điểm ngữ pháp"
  3. Mẫu câu hội thoại đến hạn (`dialogue.due`) → `dialogue-review`, "Ôn N mẫu câu"
  4. Từ mới (`words.newLeft`) → `learn`, "Học N từ mới"
  5. Điểm ngữ pháp mới (`grammar.fresh`) → `grammar-review`, "Học N điểm ngữ pháp"
  6. Không còn gì → `practice`, "Luyện 10 câu" (gợi ý luyện thêm)
- **N (tổng việc)** = `wordDue + bookDue + words.newLeft + grammar.due + (grammar.fresh ?? 0) + dialogue.due`. Khi `grammar.fresh` còn `null` (chỉ mục ngữ pháp chưa tải) vẫn hiện số đã biết, không hiện "…" ở tiêu đề.
- **Danh sách:** 5 hàng `button.home-row` (không thêm class `.btn`), mỗi hàng có `data-go`, theo thứ tự Từ vựng, Ngữ pháp, Hội thoại, Luyện câu, Sổ từ. Cấu trúc một hàng: biểu tượng chữ Hán (`.home-icon.hz` như hiện có), tên, cột phải gồm số chính + dòng phụ, mũi tên `›` (`aria-hidden`). Cả hàng bấm được, cao tối thiểu 56px, `aria-label` đọc đủ "Từ vựng: 15 từ cần ôn, 4 từ mới, 120 đã học".

  | Hàng | Số chính (có việc → `.hot`) | Dòng phụ | `data-go` |
  |---|---|---|---|
  | Từ vựng | `wordDue` > 0: "N từ cần ôn" (hot); `newLeft` > 0: "N từ mới" (hot); còn lại: "Xong hôm nay" | "N từ mới · N đã học" (bỏ phần đã nằm ở số chính) | `learn` |
  | Ngữ pháp | `due` > 0: "N điểm cần ôn" (hot); `fresh` > 0: "N điểm mới" (hot); còn lại: "Xong hôm nay" | "N điểm mới" nếu số chính là ôn | `grammar-review` khi có việc, ngược lại `grammar` |
  | Hội thoại | `due` > 0: "N mẫu câu cần ôn" (hot); còn lại: "N / T bài đã xong" | "N / T bài đã xong" khi số chính là mẫu câu | `dialogue-review` khi `due` > 0, ngược lại `dialogue` |
  | Luyện câu | "N câu hôm nay" (`meta.days[d]?.p`), không bao giờ hot | "10 câu mỗi lượt" | `practice` |
  | Sổ từ | `bookDue` > 0: "N từ cần ôn" (hot); còn lại: "N từ đã lưu" | khi chưa lưu từ nào: "Chạm vào từ trong câu để lưu" | `wordbook` |
- **Kiểu:** hàng không có viền riêng, chỉ có đường kẻ mảnh `var(--line)` giữa các hàng (không kẻ trên hàng đầu). Nền trong suốt, khi hover/nhấn dùng nền nhẹ như các hàng bấm được khác (`--glass-row` nếu hợp), focus-visible rõ ràng. Số chính đậm; `.hot` dùng `var(--red)` (giữ màu số theo theme đang dùng ở `--stat-*` nếu có trong tokens.css), không hot thì `var(--mut)`. Không dùng `num-box` trong thẻ này. Không ghi mã màu, chỉ token (docs/design-system.md).
- **Máy tính:** thẻ "Hôm nay" rộng hết lưới (`home-wide`); các hàng vẫn xếp dọc. Điện thoại (khối `@media(max-width:600px)` cuối `home.css`): nút chính rộng 100%, padding thẻ vừa phải, chữ không bị ép.

## Dọn dẹp
- Xoá CSS/JS chỉ phục vụ 5 thẻ cũ trong `views/home/` (`nums()`, `setButton()`, `.home-actions`, `.home-hint`, `.home-suggest`… nếu không còn ai dùng). Không xoá `.num-box` trong `css/components.css` (view khác còn dùng).
- `initHome` vẫn bắt click qua `[data-go]` như cũ; các giá trị `go` ở trên đã có sẵn trong `js/app.js`.

## Phạm vi
Chỉ sửa `views/home/home.html`, `views/home/home.css`, `views/home/home.js`. Không tăng `CACHE_NAME`, không commit. Chạy `node --check views/home/home.js`. Ghi kết quả ngắn vào `docs/briefs/ui-15-home-today-list.result.md`.
