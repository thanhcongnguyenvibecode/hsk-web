// Cấu hình web công khai của project Firebase "hsk-web" (không phải mật khẩu).
// Dữ liệu được bảo vệ bằng quy tắc trong firestore.rules: mỗi người chỉ đọc/ghi users/{uid} của mình.
// Đặt về null để tắt đồng bộ và chỉ lưu trên máy.
export const firebaseConfig = {
  apiKey: 'AIzaSyAKYliapfPxLpjJlFNmRTc0F0WvfI0iJNo',
  // Trên tên miền chính, trang đăng nhập chạy ngay tại /__/auth/ (bản sao trong thư mục __/auth)
  // để đăng nhập kiểu chuyển trang không bị trình duyệt chặn vì khác tên miền.
  authDomain: location.hostname === 'easyhanyu.io.vn' ? 'easyhanyu.io.vn' : 'hsk-web-99383.firebaseapp.com',
  projectId: 'hsk-web-99383',
  storageBucket: 'hsk-web-99383.firebasestorage.app',
  messagingSenderId: '713011640170',
  appId: '1:713011640170:web:2c4d393d81be318f215713'
};
