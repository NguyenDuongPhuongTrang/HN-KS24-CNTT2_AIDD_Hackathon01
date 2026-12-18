# Quy ước dự án LensHub

## Công nghệ và lệnh
- Backend: Java 17, Spring Boot 3, JPA, MySQL; `lenshub-rental/backend`, cổng 8080. Chạy: `gradlew.bat bootRun` (đứng trong `backend/`).
- Frontend: React 18 + Vite; `lenshub-rental/frontend`, cổng 5173. Chạy `npm run dev`, kiểm `npm run build`.
- Cấu hình đọc từ `lenshub-rental/.env`.

## Cấu trúc mã (giữ nguyên)
- Package `com.lenshub`: `controller`, `service`, `repository`, `model`, `dto`, `exception`, `config`.
- Controller chỉ nhận/trả dữ liệu; quy tắc nghiệp vụ nằm ở service.
- Lỗi: ném `ApiException(status, message)`; phản hồi `{"error": "..."}`. 400 dữ liệu sai, 404 không tìm thấy, 409 vi phạm trạng thái/quy tắc.
- Kiểm ngày bằng `RentalService.parseStrictDate`; kiểm trùng bằng `periodsOverlap`.
- Ngày hiện tại lấy bằng `getToday()`. Cấm dùng `LocalDate.now()` hay `new Date()` làm ngày hiện tại.
- Frontend gọi API qua `src/api/rentalsApi.js`; chữ trên giao diện bằng tiếng Việt.

## Quy tắc
- Kỳ thuê tính cả `startDate` và `endDate`. Chỉ `RESERVED`, `PICKED_UP` giữ thiết bị.
- Tiền là số nguyên VND, làm tròn đến đồng.
- Tên tệp, lớp, biến, hàm, bảng, cột mới đặt bằng tiếng Anh có nghĩa.
- Không viết cứng id, ngày, số tiền: chương trình được chấm trên dữ liệu khác.
- Không đổi cấu trúc bảng `devices`, `rentals`. Không sửa `init.sql`, `sample-agent.diff`, `TODAY`.
- Không ghi mật khẩu vào mã. Không commit `.env`, `build/`, `.gradle/`, `node_modules/`.
- Không làm hỏng: danh sách thiết bị, lọc trạng thái, tạo đơn, chặn trùng lịch.

## Cách làm việc
- Mỗi lần chỉ làm một bước trong `docs/plan.md`, theo `docs/spec.md`.
- Trình bày kế hoạch và danh sách tệp sẽ sửa, chờ duyệt rồi mới sửa.
- Chỗ đặc tả chưa rõ thì hỏi, không tự đoán. Không tự commit.