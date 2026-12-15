# Spec: Giới hạn thời lượng một lịch (v2, theo tin nhắn chị Linh)

## Vấn đề
Có người giữ phòng cả ngày rồi chỉ dùng một tiếng. Phòng Mai hay dùng cho đào tạo nên cần cho đặt dài hơn.

## Phạm vi
- Làm: mỗi lịch dài từ 15 phút đến giới hạn **theo phòng**, áp dụng khi **đặt mới** và khi **đổi giờ**:
  - Phòng Mai: tối đa 4 giờ.
  - Phòng Sen, Phòng Trúc: tối đa 2 giờ (như cũ).
  - Mức tối thiểu 15 phút giữ nguyên cho mọi phòng.
- Không làm: hạn mức theo người; tự động sửa, cắt hay hủy các lịch đã đặt trước đây; màn cấu hình giới hạn.

## Hành vi
- Kiểm ở máy chủ, cho cả đặt mới và đổi giờ. Lịch quá ngắn hoặc quá dài thì không lưu.
- Lời báo (tiếng Việt) nêu tên phòng và giới hạn của phòng đó, ví dụ: "Phòng Sen dài tối đa 2 giờ", "Phòng Mai dài tối đa 4 giờ", "Mỗi lịch cần dài ít nhất 15 phút".
- Giới hạn tính theo phòng của lịch. Đổi giờ không đổi phòng nên dùng đúng giới hạn của phòng đó.
- Đổi giờ bị từ chối thì lịch cũ giữ nguyên, không bị hủy, không có dòng mới.
- Lịch đã đặt từ trước giữ nguyên, không đụng vào, kể cả khi dài hơn giới hạn của phòng (ví dụ lịch 3 giờ ở Phòng Sen): vẫn hiển thị và vẫn giữ chỗ.

## Trường hợp biên
- Đúng giới hạn thì được: Mai 4 giờ, Sen/Trúc 2 giờ; hơn 1 phút thì bị từ chối.
- Đổi giờ một lịch cũ đang dài hơn giới hạn (ví dụ Sen 3 giờ): giờ mới phải nằm trong giới hạn của phòng. Chỉ khi người dùng chủ động đổi giờ mới kiểm; không đổi thì lịch giữ nguyên.
- Phòng không có trong bảng giới hạn (phòng thêm sau này) dùng mức mặc định 2 giờ.
- Giới hạn là cấu hình trong mã máy chủ, không phải dữ liệu người dùng sửa được.

## Tiêu chí nghiệm thu
1. Phòng Sen: đặt 09:00-11:00 thành công; đặt 09:00-11:01 bị từ chối, lời báo nêu 2 giờ. (như cũ)
2. Mọi phòng: đặt 09:00-09:15 thành công; đặt 09:00-09:14 bị từ chối. (như cũ)
3. Phòng Sen: đổi giờ một lịch thành 08:00-12:00 (hoặc bất kỳ khoảng quá giới hạn) bị từ chối, lịch cũ giữ nguyên. (như cũ; bản hiện tại chưa đạt)
4. Phòng Mai: đặt mới 4 giờ thành công; 4 giờ 1 phút bị từ chối, lời báo nêu 4 giờ.
5. Phòng Trúc: đặt mới 2 giờ 1 phút bị từ chối.
6. Phòng Sen: đổi giờ thành 2 giờ 1 phút bị từ chối, lịch cũ còn; đổi thành đúng 2 giờ thành công.
7. Phòng Mai: đổi giờ thành 4 giờ thành công; 4 giờ 1 phút bị từ chối, lịch cũ còn.
8. Đổi giờ thành khoảng ngắn hơn 15 phút bị từ chối.
9. Lịch Sen 3 giờ đã đặt từ trước vẫn hiển thị nguyên 3 giờ; đổi giờ nó thành 2 giờ 30 bị từ chối (lịch cũ còn), đổi thành 2 giờ thành công.

## Quyết định tự chốt (tin nhắn chưa nói, cần chị Linh xác nhận)
- Lịch dài đã có: giữ nguyên (theo "đừng đụng vào"). Nếu người dùng chủ động đổi giờ thì áp giới hạn mới của phòng. Lý do: đổi giờ tạo một dòng lịch mới (AGENTS.md), nên coi là một lần đặt mới.
- "Hai phòng kia" = Phòng Sen và Phòng Trúc; phòng thêm sau mặc định 2 giờ.
- Mức tối thiểu 15 phút áp dụng cho cả đổi giờ (spec cũ đã ghi, mã cũ bỏ sót).
