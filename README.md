# Bài 09 – Yêu cầu đổi giữa chừng

Thứ tự đã làm: **kiểm bản hiện tại → sửa spec → lập lại plan → sửa code → kiểm theo spec mới.**

| Bước | Kết quả | Tệp |
|---|---|---|
| 1. Kiểm bản hiện tại theo spec cũ | Tiêu chí 1, 2 đạt; **tiêu chí 3 không đạt** (đổi giờ lịch thành 08:00-12:00 được chấp nhận, lịch cũ mất) | `logs/01-kiem-ban-hien-tai.txt`, `evidence/01-...png` |
| 2. Sửa spec | Spec v2: Mai 4 giờ, Sen/Trúc 2 giờ, lịch cũ giữ nguyên, các quyết định tự chốt | `app/docs/specs/duration-limit.md` (bản cũ: `original/`) |
| 3. Lập lại plan | Có task sửa chỗ không đạt ở bước 1 (task 4) | `app/docs/plans/duration-limit.md` |
| 4. Sửa code | `server/duration.js` (giới hạn theo phòng), `server/index.js` (đặt mới + **đổi giờ** đều kiểm) | `app/server/`, `logs/04-diff-index.js.txt`, `logs/05-diff-duration.js.txt` |
| 5. Kiểm theo spec mới | 14/14 đạt; spec cũ vẫn 5/5; `npm run build` sạch | `logs/02-...`, `logs/03-...`, `evidence/02-...png` |

## Bảng tự thử theo đề

| Phòng | Thao tác | Thời lượng | Phải thấy | Thấy |
|---|---|---|---|---|
| Phòng Mai | đặt mới | 4 giờ | thành công | HTTP 201, thành công (N1) |
| Phòng Sen | đổi giờ | 2 giờ 1 phút | từ chối, lịch cũ còn | HTTP 400 "Phòng Sen dài tối đa 2 giờ"; lịch cũ 10:00-11:00 vẫn còn, không có dòng mới (N7) |

Các trường hợp thêm (Mai 4 giờ 1 phút, Trúc 2 giờ 1 phút, đổi giờ dưới 15 phút, lịch Sen 3 giờ có sẵn...) xem `logs/02-kiem-theo-spec-moi.txt`.

## Chạy lại kiểm tra

```powershell
cd app; npm install; cd ..
powershell -ExecutionPolicy Bypass -File scripts\run-check.ps1 -Mode new   # spec mới (14 ca)
powershell -ExecutionPolicy Bypass -File scripts\run-check.ps1 -Mode old   # 3 tiêu chí spec cũ
```

Script tự xóa `server/data.db`, bật server ở cổng 5191, chạy `scripts/check.mjs`, rồi tắt server. Dừng server đang chạy trước khi chạy.
