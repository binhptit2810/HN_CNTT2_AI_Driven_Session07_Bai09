# Plan: Giới hạn thời lượng (v2, theo spec v2)

| Task | File sẽ sửa | Kết quả mong đợi | Cách kiểm |
|---|---|---|---|
| 0 | không sửa (đã làm) | Biết bản hiện tại đạt/không đạt spec v1: tiêu chí 1, 2 đạt; **tiêu chí 3 không đạt** (đổi giờ không kiểm thời lượng) | `logs/01-kiem-ban-hien-tai.txt` |
| 1 | docs/specs/duration-limit.md | Spec v2 chốt giới hạn theo phòng và lịch dài đã có | Đọc lại, đối chiếu tin nhắn chị Linh |
| 2 | server/duration.js | Giới hạn theo phòng (Mai 240, còn lại 120), tối thiểu 15; lời báo nêu tên phòng và giờ | Gọi hàm với Mai 240/241, Sen 120/121, Trúc 121, 14/15 phút |
| 3 | server/index.js (đặt mới) | Đặt mới dùng giới hạn theo phòng | Phòng Mai đặt 4 giờ thành công; Sen 2 giờ 1 phút bị từ chối |
| 4 | server/index.js (đổi giờ) | **Sửa chỗ không đạt ở bước 0**: đổi giờ kiểm thời lượng theo phòng của lịch, kiểm trước khi hủy dòng cũ | Sen đổi thành 08:00-12:00 và 2 giờ 1 phút bị từ chối, lịch cũ còn; đổi thành 14 phút bị từ chối |
| 5 | không sửa dữ liệu | Lịch cũ dài hơn giới hạn không bị hủy/cắt (không có migration) | Chèn lịch Sen 3 giờ vào DB, thấy vẫn hiển thị nguyên 3 giờ |
| 6 | scripts/check.mjs | Kiểm đủ tiêu chí spec v2 bằng lệnh | `scripts/run-check.ps1 -Mode new`: tất cả đạt |
| 7 | không sửa | build sạch | `npm run build` |
