# Tài lộc trong Lịch Vạn Niên

## Trong app (tab "Tài lộc")
1. Mở tab **Tài lộc**, nhập ngày giờ sinh dương lịch rồi bấm Lưu (chỉ lưu trên máy bằng localStorage).
2. Mỗi ngày là một dòng, thanh ngang dài/ngắn theo điểm 0-100: xanh = tốt (từ 62), đỏ = xấu (đến 42).
3. Bấm vào ngày để xem chi tiết. Trang chi tiết có thêm thẻ "Tài lộc của bạn" (điểm, hướng Tài thần, giờ cầu tài, lý do).
4. Mở app bằng `https://<tên-miền>/#tl` sẽ vào thẳng tab Tài lộc.

## Widget iPhone (Scriptable)
1. Cài app **Scriptable** (App Store), tạo script mới, dán toàn bộ nội dung `widget.js`.
2. Thêm widget Scriptable lên màn hình chính, chọn script này.
3. Nhấn giữ widget → Sửa widget → ô **Parameter** nhập ngày giờ sinh, ví dụ `1980-08-20 02:00` hoặc `20/08/1980 2h`.
4. Không nhập Parameter thì widget vẫn hiện như cũ (không có Tài lộc).
5. Widget màn hình khóa (iOS 16+, Scriptable bản mới): chọn loại Rectangular / Inline / Circular.

## Kiểm thử
`node tests/verify.js` đối chiếu âm lịch, Can Chi, Trực, sao, Hoàng đạo, Tài thần/Hỷ thần với lịch vạn niên công khai.

## Lưu ý
Điểm tài lộc là công thức tự đặt, chỉ để tham khảo, không có cơ sở khoa học để dự đoán tài chính.
Bảng tốt/xấu của 28 sao (SAO trong lunar.js) là dữ liệu có sẵn của app, chưa được đối chiếu đầy đủ.
