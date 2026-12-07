# Kết quả UI-12

- Nhóm HSK dùng `details`/`summary`, hiển thị số điểm đã học và mũi tên xoay; hỗ trợ focus bàn phím và giảm chuyển động.
- Mặc định mở cấp đầu tiên còn điểm mới, hoặc cấp cuối nếu đã học hết. Tìm kiếm/lọc mở mọi nhóm phù hợp; lựa chọn đóng/mở được nhớ trong phiên, không ghi đè bởi trạng thái mở ban đầu.
- Khi quay lại từ chi tiết, mở nhóm chứa điểm trước khi trả focus về dòng; giữ nguyên dòng, danh mục và thứ tự trước/tiếp.
- Claude kiểm tra trên điện thoại/máy tính: cấp mặc định, chuyển cấp khi học hết, tiến độ, tìm kiếm/lọc rồi xóa, nhớ thao tác đóng/mở sau refresh, quay lại từ chi tiết và điều hướng qua cấp đang đóng.
- Kiểm tra cú pháp bằng `node --check views/grammar/grammar.js`; giao diện để Claude duyệt. Không commit, không tăng cache.
