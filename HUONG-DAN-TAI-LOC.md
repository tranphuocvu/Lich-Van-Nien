# Tài lộc trong Lịch Vạn Niên (bản 2: tính theo mệnh)

## Trong app (tab "Tài lộc")
1. Mở tab **Tài lộc**, nhập ngày giờ sinh dương lịch rồi bấm Lưu (chỉ lưu trên máy bằng localStorage).
2. Mỗi ngày là một dòng, thanh ngang dài/ngắn theo điểm 0-100: xanh = tốt (từ 62), đỏ = xấu (đến 42).
3. Bấm vào ngày để xem chi tiết. Thẻ "Tài lộc của bạn" có: Mệnh (nạp âm), Hành tài, quan hệ của ngày, hướng Tài thần, giờ cầu tài, lý do.
4. Mở app bằng `https://<tên-miền>/#tl` sẽ vào thẳng tab Tài lộc.

## Cách tính (đổi so với bản 1)
1. **Mệnh** = hành của nạp âm *năm sinh âm lịch* (Canh Thân → Thạch Lựu Mộc → Mộc). Bản 1 dùng nhật chủ nên cùng một người ra hành khác với các video mẫu.
2. Mỗi ngày so hành của **Thiên Can ngày (75%)** và **Địa Chi ngày (25%)** với mệnh:

| Quan hệ với mệnh | Ví dụ mệnh Mộc | Điểm gốc |
|---|---|---|
| Tài (mệnh khắc) | Can Mậu, Kỷ (Thổ) | 100 (đỉnh) |
| Ấn (sinh mệnh) | Can Nhâm, Quý (Thủy) | 70 (đỉnh nhỏ) |
| Tỷ (cùng hành) | Can Giáp, Ất | 58 |
| Thực thương (mệnh sinh ra) | Can Bính, Đinh | 42 |
| Quan sát (khắc mệnh) | Can Canh, Tân | 15 (đáy) |

3. Làm mượt với 2 ngày liền kề (15% + 70% + 15%) để ra đường cong giống biểu đồ.
4. Hoàng đạo, Trực, sao, ngày kỵ, hợp/xung chỉ hiển thị, **không** cộng trừ điểm.

Hành tài: Mộc→Thổ, Hỏa→Kim, Thổ→Thủy, Kim→Mộc, Thủy→Hỏa.
Ngày Can hành tài: Mộc: Mậu Kỷ · Hỏa: Canh Tân · Thổ: Nhâm Quý · Kim: Giáp Ất · Thủy: Bính Đinh.

## Widget iPhone (Scriptable)
1. Cài app **Scriptable** (App Store), tạo script mới, dán toàn bộ nội dung `widget.js` (đã có bản mới).
2. Thêm widget Scriptable lên màn hình chính, chọn script này.
3. Nhấn giữ widget → Sửa widget → ô **Parameter** nhập ngày giờ sinh, ví dụ `1980-08-20 02:00` hoặc `20/08/1980 2h`.
4. Không nhập Parameter thì widget vẫn hiện như cũ (không có Tài lộc).

## Kiểm thử
`node tests/verify.js` đối chiếu âm lịch, Can Chi, Trực, sao, Hoàng đạo, Tài thần/Hỷ thần, mệnh theo năm âm lịch và vị trí đỉnh tài của 5 mệnh với biểu đồ mẫu.

## Lưu ý
Điểm tài lộc là công thức dân gian, chỉ để tham khảo, không có cơ sở khoa học để dự đoán tài chính. Hệ số (100/70/58/42/15, 75/25, 15-70-15) do mình chọn cho khớp hình dáng biểu đồ mẫu, chưa phải công thức gốc của bên nào.
