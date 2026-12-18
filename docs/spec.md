# Đặc tả LensHub

TODAY = `LENSHUB_TODAY`. Số ngày thuê = endDate − startDate + 1.

## 4.1. Lọc và nhận máy
`GET /api/rentals?status=&date=&category=` — các bộ lọc dùng đồng thời, sắp tăng theo id. Tham số rỗng = không lọc.
- `date`: trả đơn có startDate ≤ date ≤ endDate (mọi trạng thái nếu không lọc status). Sai định dạng hoặc ngày không có thật (`2026-13-01`, `2026-02-30`) → 400.
- `category`: `CAMERA` hoặc `LENS`; khác → 400. `status` sai → 400.

`POST /api/rentals/{id}/pickup` → `{"rental": ...}`
- Không tồn tại → 404. Không phải `RESERVED` → 409.
- TODAY < startDate hoặc TODAY > endDate → 409. Đúng ngày đầu hoặc ngày cuối thì nhận được.

## 4.2. Gia hạn
`POST /api/rentals/{id}/extensions`, body `{"newEndDate":"YYYY-MM-DD"}` → `{"rental":..., "fee":..., "history":[...]}`
`GET /api/rentals/{id}/extensions` → `{"history":[...]}` (đơn không tồn tại → 404).

Thứ tự kiểm:
1. Đơn không tồn tại → 404.
2. Trạng thái không phải `RESERVED`/`PICKED_UP` → 409.
3. endDate < TODAY → 409 (endDate = TODAY vẫn gia hạn được).
4. extensionCount ≥ 2 → 409.
5. newEndDate thiếu, không phải chuỗi, sai, không sau endDate, hoặc thêm hơn 7 ngày → 400.
6. Khoảng [endDate + 1, newEndDate] trùng đơn **khác** đang giữ cùng thiết bị → 409.

Phí mỗi lần: n = newEndDate − endDate; phí = min(n,3) × giá ngày + max(n−3,0) × round(giá ngày × 0,8). Đếm lại từ đầu ở mỗi lần gia hạn.

Thành công: cập nhật endDate, extensionCount + 1, extensionFee += phí; `rentalFee`, `deposit` không đổi. Lưu bảng `rental_extensions`: id, rental_id, old_end_date, new_end_date, added_days, fee, performed_date (= TODAY). Cập nhật đơn và lưu lịch sử trong một transaction.

## 4.3. Trả máy
`POST /api/rentals/{id}/return`, body `{"damageFee": 0}` (body và trường đều không bắt buộc) → `{"rental": ...}`
- Không tồn tại → 404. Không phải `PICKED_UP` → 409.
- damageFee: thiếu hoặc null → 0. Phải là số nguyên JSON ≥ 0; số âm, số lẻ, chuỗi → 400. Số vượt giới hạn int → 400.
- lateDays = max(0, TODAY − endDate).
- lateFee = min(lateDays,2) × round(giá ngày × 0,5) + max(lateDays−2,0) × giá ngày; tối đa bằng `deposit` của đơn.
- total = lateFee + damageFee; refundAmount = max(0, deposit − total); extraCharge = max(0, total − deposit). Trần cọc chỉ áp cho lateFee, không áp cho damageFee.
- Lưu các số tiền, status = `RETURNED`, returnedDate = TODAY.

### Quy tắc tự quyết: trả máy trước endDate
- **Câu hỏi:** có hoàn tiền những ngày chưa dùng không?
- **Quyết định:** không. Giữ nguyên rentalFee, extensionFee, endDate; lateFee = 0; cọc hoàn sau khi trừ phí hư hỏng. Sau khi trả, thiết bị được đặt lại ngay vì đơn `RETURNED` không giữ máy.
- **Lý do:** thiết bị đã được giữ cho khách suốt kỳ, cửa hàng đã từ chối người khác; cách tính đơn giản, rõ ràng.
- **Ca kiểm (dữ liệu gốc):** trả đơn #7 (endDate 12-23) ngày 12-21, damageFee 0 → rentalFee 600000, lateFee 0, refundAmount 400000, extraCharge 0.

## Báo cáo
`GET /api/reports/returns?from=&to=` → `{"returnedCount", "lateCount", "lateRate", "revenue"}`
- Thiếu from/to, ngày sai, from > to → 400. from = to hợp lệ.
- Lấy đơn `RETURNED` có from ≤ returnedDate ≤ to.
- Đơn trễ: returnedDate > endDate (không dựa vào lateFee).
- lateRate = round(lateCount × 100 / returnedCount); không có đơn → 0.
- revenue = tổng rentalFee + extensionFee + lateFee + damageFee (dùng long).

## Giao diện
Ô chọn loại; nút Nhận máy (đơn RESERVED đang trong kỳ); nút Gia hạn và Lịch sử; nút Trả máy có ô phí hư hỏng; khu báo cáo from/to. Backend luôn kiểm lại; lỗi hiện ở banner. Sau mỗi thao tác tải lại danh sách theo bộ lọc hiện tại.

## Phạm vi không làm
Đăng nhập, phân quyền; huỷ, sửa, xoá đơn; quản lý thiết bị; thanh toán online; đổi ngày hệ thống; thiết kế lại giao diện; thêm thư viện mới.
Giới hạn 14 ngày khi tạo đơn không áp cho tổng thời gian sau gia hạn (đề không quy định).