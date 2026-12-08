# UI-17 — Kết quả

- Đã bỏ cấp tắt khỏi thanh Từ vựng và các tổng; tắt hết cấp thì không vẽ thanh.
- Cấp chưa tới mờ `.45`; cấp hiện tại và cấp đã hoàn thành hiện rõ. Bỏ dòng ghi chú và tham số `note`.
- Thêm trục số `aria-hidden`, mũi tên theo `pos`, nhãn đã học đậm được kẹp trong thanh; số đầu trục tự ẩn khi không đủ chỗ. Giữ tiêu đề và `aria-label` đầy đủ.
- `node --check views/home/home.js` và `git diff --check`: đạt.
- Đã kiểm tra bằng mắt ở 375px tại 0%, ~3%, 50%, 97%, 100% cho cả hai thanh: không tràn/đè nhãn, chỉ một số 0 khi chưa học. Kiểm tra thêm giao diện tối, desktop 1280px, cấp bật không liên tiếp, tắt hết cấp và cấp hoàn thành trước cấp hiện tại; không có lỗi JavaScript.
- Ảnh kiểm tra: `tools/.cache/ui-17/`. Không đổi `CACHE_NAME`, không commit.
