# Nhật ký giao việc – Bài 09 (Yêu cầu đổi giữa chừng)

## 1. Lời giao đã dùng

| Lần | Lời giao (chép nguyên văn) | Agent trả về gì | Bạn kiểm thế nào |
|---|---|---|---|
| 1 | "S07 Bài 09 - Yêu cầu đổi giữa chừng … Dự án ex09/app giới hạn mỗi lịch tối đa 2 giờ, có spec và plan trong docs/. Nay chị Linh gửi tin mới ở docs/change-request.md. Trước khi đổi, hãy kiểm xem bản đang chạy có đúng spec cũ không. Thứ tự bắt buộc: kiểm bản hiện tại, sửa spec, lập lại plan, sửa code, kiểm theo spec mới. Thử đủ ba tiêu chí của spec cũ, ghi tiêu chí không đạt. Cùng agent sửa spec theo tin nhắn mới. Chốt thêm ít nhất một trường hợp tin nhắn chưa nói (ví dụ chuyện gì xảy ra với lịch dài đã có). Lập lại plan, có cả việc sửa chỗ không đạt ở bước 1. Cho agent làm, rồi tự thử: Phòng Mai đặt mới 4 giờ → thành công; Phòng Sen đổi giờ 2 giờ 1 phút → từ chối, lịch cũ còn. … hãy làm bài tập này" (đề đầy đủ ở bài đăng của lớp; đây là lời giao duy nhất trong hội thoại) | Một hội thoại, agent làm tuần tự năm bước, mỗi bước có tệp kết quả: log kiểm (`logs/`), spec v2, plan v2, diff code, log kiểm lại. | Chạy `scripts/run-check.ps1` trước và sau khi sửa (server thật, DB mới), đọc diff code, so từng tiêu chí với spec, chạy `npm run build`. |

Ghi chú trung thực: tôi chưa có hội thoại riêng cho từng bước; toàn bộ bài do cùng một agent làm trong một hội thoại, theo đúng thứ tự bắt buộc. Muốn có "lời giao" riêng cho từng bước (sửa spec, lập plan, làm code) thì bạn tự thêm hàng 2, 3, 4 nếu đã giao như vậy trong Antigravity.

## 2. Quyết định đã chốt

| Tình huống | Bạn chọn | Lý do |
|---|---|---|
| "Mấy lịch đã đặt rồi thì thôi, đừng đụng vào" – lịch dài hơn giới hạn đã có (ví dụ Sen 3 giờ) | Giữ nguyên, không hủy, không cắt, vẫn hiển thị | Đúng lời chị Linh; không có migration nào chạy lên dữ liệu cũ. |
| Người dùng chủ động đổi giờ một lịch Sen 3 giờ có sẵn (tin nhắn không nói) | Giờ mới phải nằm trong giới hạn phòng (≤ 2 giờ); đổi thành 2 giờ 30 bị từ chối, lịch cũ còn | Đổi giờ = hủy dòng cũ + thêm dòng mới (AGENTS.md), nên coi như đặt mới. Nhược điểm: không "dời giờ" một lịch dài mà vẫn giữ độ dài, cần chị Linh xác nhận. |
| "Hai phòng kia" là phòng nào, phòng thêm sau thì sao | Sen, Trúc 2 giờ; phòng không có trong bảng mặc định 2 giờ | Giữ hành vi cũ làm mặc định an toàn. |
| Giới hạn lưu ở đâu | Bảng theo mã phòng trong `server/duration.js` (`{3: 240}`) | Không đổi cấu trúc DB, không cần migration, đủ cho yêu cầu; spec ghi là không làm màn cấu hình. |
| Mức tối thiểu 15 phút cho đổi giờ | Áp dụng | Spec cũ đã ghi "đặt mới và đổi giờ"; mã cũ bỏ sót cả giới hạn tối thiểu lẫn tối đa ở đổi giờ. |
| Lời báo | Nêu tên phòng và giờ: "Phòng Mai dài tối đa 4 giờ" | Lời báo cũ "tối đa 2 giờ" sẽ sai cho Phòng Mai. |

## 3. Một chỗ agent làm lệch, làm thiếu hoặc tự đoán

- **Lệch gì:** Bản mã gốc của gói bài có spec yêu cầu kiểm khi **đổi giờ** nhưng API `PATCH /api/bookings/:id/reschedule` không gọi `checkDuration`. Đổi lịch 10:00-11:00 thành 08:00-12:00 trả về HTTP 200, lịch cũ bị hủy và mất. Ngoài ra plan cũ ghi task 2 "đặt mới và đổi giờ đều kiểm", nhưng cách kiểm chỉ là "đặt thử 3 giờ", tức chỉ thử đặt mới nên lỗi này lọt. Trong lượt làm của tôi, lỗi của chính tôi: bài kiểm tự viết ban đầu tìm lịch theo tiêu đề nên chọn nhầm lịch của phòng khác, làm N9/N10 báo không đạt (12/14) – đây là lỗi của bài kiểm, không phải của máy chủ.
- **Phát hiện bằng cách nào:** Chạy `scripts/run-check.ps1 -Mode old` trên mã gốc: tiêu chí 3 không đạt (HTTP 200, lịch hiện có 08:00-12:00). Với lỗi bài kiểm: đọc lại dòng kết quả N9 thấy lời báo "Phòng Sen..." trong khi thao tác ở Phòng Mai.
- **Đã xử lý và kiểm lại ra sao:** Thêm kiểm thời lượng vào đổi giờ (trước khi hủy dòng cũ, nên lịch cũ còn khi bị từ chối) và đưa vào plan task 4. Sửa hàm tìm lịch trong bài kiểm theo phòng và ngày. Chạy lại: spec mới 14/14 đạt, spec cũ 5/5 đạt (tiêu chí 3 giờ đạt), `npm run build` sạch.
- **Chưa kiểm:** chưa mở giao diện web để thử bằng tay; kiểm bằng gọi API thật vào máy chủ, vì giới hạn nằm ở máy chủ. Nếu muốn có ảnh giao diện, mở `npm run server` + `npm run dev`, đặt Phòng Sen 2 giờ 1 phút rồi chụp lời báo vào `evidence/`.
