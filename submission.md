# PHIẾU NỘP BÀI – HACKATHON 01

- **Mã đề:** 02
- **Họ và tên:** Nguyễn Dương PHương Trang
- **Lớp:** CNTT2
- **Link repository GitHub:** https://github.com/NguyenDuongPhuongTrang/HN-KS24-CNTT2_AIDD_Hackathon01
- **Hệ điều hành:** (Windows / macOS)
- **Phiên bản Java, Node.js:**

---

## 1. Tài liệu chuẩn bị trước khi giao việc cho agent (mục 4.5)

Ghi đường dẫn các tệp quy ước dự án, đặc tả và kế hoạch trong repository (giảng viên chấm trực tiếp trên các tệp này). Ghi rõ tệp và mục chứa quyết định của bạn về trường hợp trả máy sớm (mục 4.3):

```text
Quy ước dự án cho agent: AGENTS.md
Đặc tả (trường hợp biên, phạm vi không làm): docs/spec.md
Kế hoạch chia bước, mỗi bước có cách kiểm: docs/plan.md
Quyết định trả máy trước ngày kết thúc: docs/spec.md, mục 4.3, phần "Quy tắc tự quyết: trả máy trước endDate"
(câu hỏi, quyết định không hoàn tiền ngày chưa dùng, lý do, ca kiểm đơn #7)
```

---

## 2. Bằng chứng chạy thật – mục 4.1 (Lọc theo ngày, theo loại, nhận máy)

Ghi đầu vào và kết quả chạy thật: ca thành công và ca lỗi (VD: lọc ngày `2026-12-22`, ngày sai, loại sai, nhận máy chưa tới ngày, nhận máy đơn không tồn tại).

Các lệnh đã chạy:
```shell
curl.exe -i "http://localhost:8080/api/rentals?date=2026-12-22"
curl.exe -i "http://localhost:8080/api/rentals?date=2026-13-01"
curl.exe -i "http://localhost:8080/api/rentals?category=LENS&status=RESERVED&date=2026-12-24"
curl.exe -i "http://localhost:8080/api/rentals?category=ABC"
curl.exe -i "http://localhost:8080/api/rentals?status=RESERVED"
curl.exe -i -X POST "http://localhost:8080/api/rentals/2/pickup"
curl.exe -i -X POST "http://localhost:8080/api/rentals/3/pickup"
curl.exe -i -X POST "http://localhost:8080/api/rentals/12/pickup"
curl.exe -i -X POST "http://localhost:8080/api/rentals/999/pickup"
curl.exe -i -X POST "http://localhost:8080/api/rentals/1/pickup"
curl.exe -i -X POST "http://localhost:8080/api/rentals/1/pickup"
```

Kết quả:
```text
PS C:\WINDOWS\system32> curl.exe -i "http://localhost:8080/api/rentals?date=2026-12-22"
HTTP/1.1 200
Vary: Origin
Vary: Access-Control-Request-Method
Vary: Access-Control-Request-Headers
Content-Type: application/json
Transfer-Encoding: chunked
Date: Fri, 18 Dec 2026 01:51:01 GMT

{"rentals":[{"id":1,"device":{"id":1,"name":"Canon EOS R6","category":"CAMERA","dailyRate":300000,"deposit":1000000},"customerName":"Nguyen Minh Anh","startDate":"2026-12-21","endDate":"2026-12-23","rentalFee":900000,"deposit":1000000,"status":"RESERVED","extensionCount":0,"extensionFee":0,"lateFee":0,"damageFee":0,"refundAmount":0,"extraCharge":0,"returnedDate":null},{"id":3,"device":{"id":3,"name":"Fujifilm X-T5","category":"CAMERA","dailyRate":250000,"deposit":800000},"customerName":"Le Thu Ha","startDate":"2026-12-19","endDate":"2026-12-22","rentalFee":1000000,"deposit":800000,"status":"PICKED_UP","extensionCount":0,"extensionFee":0,"lateFee":0,"damageFee":0,"refundAmount":0,"extraCharge":0,"returnedDate":null},{"id":6,"device":{"id":5,"name":"Sony FE 85mm","category":"LENS","dailyRate":120000,"deposit":500000},"customerName":"Vo Lan Chi","startDate":"2026-12-20","endDate":"2026-12-22","rentalFee":360000,"deposit":500000,"status":"PICKED_UP","extensionCount":0,"extensionFee":0,"lateFee":0,"damageFee":0,"refundAmount":0,"extraCharge":0,"returnedDate":null},{"id":7,"device":{"id":6,"name":"Sigma 35mm Art","category":"LENS","dailyRate":100000,"deposit":400000},"customerName":"Hoang Duc Anh","startDate":"2026-12-18","endDate":"2026-12-23","rentalFee":600000,"deposit":400000,"status":"PICKED_UP","extensionCount":0,"extensionFee":0,"lateFee":0,"damageFee":0,"refundAmount":0,"extraCharge":0,"returnedDate":null}]}
PS C:\WINDOWS\system32> curl.exe -i "http://localhost:8080/api/rentals?date=2026-13-01"
HTTP/1.1 400
Vary: Origin
Vary: Access-Control-Request-Method
Vary: Access-Control-Request-Headers
Content-Type: application/json
Transfer-Encoding: chunked
Date: Fri, 18 Dec 2026 01:51:10 GMT
Connection: close

{"error":"date is not a valid calendar date"}

PS C:\WINDOWS\system32> curl.exe -i "http://localhost:8080/api/rentals?category=LENS&status=RESERVED&date=2026-12-24"
HTTP/1.1 200
Vary: Origin
Vary: Access-Control-Request-Method
Vary: Access-Control-Request-Headers
Content-Type: application/json
Transfer-Encoding: chunked
Date: Fri, 18 Dec 2026 01:57:13 GMT

{"rentals":[{"id":4,"device":{"id":4,"name":"Canon RF 24-70mm","category":"LENS","dailyRate":150000,"deposit":600000},"customerName":"Pham Gia Huy","startDate":"2026-12-23","endDate":"2026-12-25","rentalFee":450000,"deposit":600000,"status":"RESERVED","extensionCount":0,"extensionFee":0,"lateFee":0,"damageFee":0,"refundAmount":0,"extraCharge":0,"returnedDate":null},{"id":8,"device":{"id":6,"name":"Sigma 35mm Art","category":"LENS","dailyRate":100000,"deposit":400000},"customerName":"Bui Thanh Mai","startDate":"2026-12-24","endDate":"2026-12-25","rentalFee":200000,"deposit":400000,"status":"RESERVED","extensionCount":0,"extensionFee":0,"lateFee":0,"damageFee":0,"refundAmount":0,"extraCharge":0,"returnedDate":null}]}
PS C:\WINDOWS\system32> curl.exe -i "http://localhost:8080/api/rentals?category=ABC"
HTTP/1.1 400
Vary: Origin
Vary: Access-Control-Request-Method
Vary: Access-Control-Request-Headers
Content-Type: application/json
Transfer-Encoding: chunked
Date: Fri, 18 Dec 2026 01:57:24 GMT
Connection: close

{"error":"Invalid category filter"}
PS C:\WINDOWS\system32> curl.exe -i "http://localhost:8080/api/rentals?status=RESERVED"
HTTP/1.1 200
Vary: Origin
Vary: Access-Control-Request-Method
Vary: Access-Control-Request-Headers
Content-Type: application/json
Transfer-Encoding: chunked
Date: Fri, 18 Dec 2026 01:57:29 GMT

{"rentals":[{"id":1,"device":{"id":1,"name":"Canon EOS R6","category":"CAMERA","dailyRate":300000,"deposit":1000000},"customerName":"Nguyen Minh Anh","startDate":"2026-12-21","endDate":"2026-12-23","rentalFee":900000,"deposit":1000000,"status":"RESERVED","extensionCount":0,"extensionFee":0,"lateFee":0,"damageFee":0,"refundAmount":0,"extraCharge":0,"returnedDate":null},{"id":2,"device":{"id":2,"name":"Sony A7 IV","category":"CAMERA","dailyRate":350000,"deposit":1200000},"customerName":"Tran Quoc Bao","startDate":"2026-12-24","endDate":"2026-12-26","rentalFee":1050000,"deposit":1200000,"status":"RESERVED","extensionCount":0,"extensionFee":0,"lateFee":0,"damageFee":0,"refundAmount":0,"extraCharge":0,"returnedDate":null},{"id":4,"device":{"id":4,"name":"Canon RF 24-70mm","category":"LENS","dailyRate":150000,"deposit":600000},"customerName":"Pham Gia Huy","startDate":"2026-12-23","endDate":"2026-12-25","rentalFee":450000,"deposit":600000,"status":"RESERVED","extensionCount":0,"extensionFee":0,"lateFee":0,"damageFee":0,"refundAmount":0,"extraCharge":0,"returnedDate":null},{"id":5,"device":{"id":4,"name":"Canon RF 24-70mm","category":"LENS","dailyRate":150000,"deposit":600000},"customerName":"Do Hai Nam","startDate":"2026-12-28","endDate":"2026-12-30","rentalFee":450000,"deposit":600000,"status":"RESERVED","extensionCount":0,"extensionFee":0,"lateFee":0,"damageFee":0,"refundAmount":0,"extraCharge":0,"returnedDate":null},{"id":8,"device":{"id":6,"name":"Sigma 35mm Art","category":"LENS","dailyRate":100000,"deposit":400000},"customerName":"Bui Thanh Mai","startDate":"2026-12-24","endDate":"2026-12-25","rentalFee":200000,"deposit":400000,"status":"RESERVED","extensionCount":0,"extensionFee":0,"lateFee":0,"damageFee":0,"refundAmount":0,"extraCharge":0,"returnedDate":null},{"id":9,"device":{"id":3,"name":"Fujifilm X-T5","category":"CAMERA","dailyRate":250000,"deposit":800000},"customerName":"Dang Quang Vinh","startDate":"2026-12-26","endDate":"2026-12-29","rentalFee":500000,"deposit":800000,"status":"RESERVED","extensionCount":2,"extensionFee":500000,"lateFee":0,"damageFee":0,"refundAmount":0,"extraCharge":0,"returnedDate":null},{"id":19,"device":{"id":2,"name":"Sony A7 IV","category":"CAMERA","dailyRate":350000,"deposit":1200000},"customerName":"Lam Quoc Viet","startDate":"2026-12-28","endDate":"2026-12-31","rentalFee":1400000,"deposit":1200000,"status":"RESERVED","extensionCount":0,"extensionFee":0,"lateFee":0,"damageFee":0,"refundAmount":0,"extraCharge":0,"returnedDate":null},{"id":20,"device":{"id":5,"name":"Sony FE 85mm","category":"LENS","dailyRate":120000,"deposit":500000},"customerName":"To Gia Bao","startDate":"2026-12-26","endDate":"2026-12-27","rentalFee":240000,"deposit":500000,"status":"RESERVED","extensionCount":0,"extensionFee":0,"lateFee":0,"damageFee":0,"refundAmount":0,"extraCharge":0,"returnedDate":null}]}

PS C:\WINDOWS\system32> curl.exe -i -X POST "http://localhost:8080/api/rentals/2/pickup"
HTTP/1.1 409
Vary: Origin
Vary: Access-Control-Request-Method
Vary: Access-Control-Request-Headers
Content-Type: application/json
Transfer-Encoding: chunked
Date: Fri, 18 Dec 2026 02:02:41 GMT

{"error":"Rental can only be picked up during its rental period"}
PS C:\WINDOWS\system32> curl.exe -i -X POST "http://localhost:8080/api/rentals/3/pickup"
HTTP/1.1 409
Vary: Origin
Vary: Access-Control-Request-Method
Vary: Access-Control-Request-Headers
Content-Type: application/json
Transfer-Encoding: chunked
Date: Fri, 18 Dec 2026 02:02:47 GMT

{"error":"Only RESERVED rentals can be picked up"}
PS C:\WINDOWS\system32> curl.exe -i -X POST "http://localhost:8080/api/rentals/12/pickup"
HTTP/1.1 409
Vary: Origin
Vary: Access-Control-Request-Method
Vary: Access-Control-Request-Headers
Content-Type: application/json
Transfer-Encoding: chunked
Date: Fri, 18 Dec 2026 02:02:52 GMT

{"error":"Only RESERVED rentals can be picked up"}
PS C:\WINDOWS\system32> curl.exe -i -X POST "http://localhost:8080/api/rentals/999/pickup"
HTTP/1.1 404
Vary: Origin
Vary: Access-Control-Request-Method
Vary: Access-Control-Request-Headers
Content-Type: application/json
Transfer-Encoding: chunked
Date: Fri, 18 Dec 2026 02:02:57 GMT

{"error":"Rental not found"}
PS C:\WINDOWS\system32> curl.exe -i -X POST "http://localhost:8080/api/rentals/1/pickup"
HTTP/1.1 409
Vary: Origin
Vary: Access-Control-Request-Method
Vary: Access-Control-Request-Headers
Content-Type: application/json
Transfer-Encoding: chunked
Date: Fri, 18 Dec 2026 02:03:02 GMT

{"error":"Only RESERVED rentals can be picked up"}
PS C:\WINDOWS\system32> curl.exe -i -X POST "http://localhost:8080/api/rentals/1/pickup"
HTTP/1.1 409
Vary: Origin
Vary: Access-Control-Request-Method
Vary: Access-Control-Request-Headers
Content-Type: application/json
Transfer-Encoding: chunked
Date: Fri, 18 Dec 2026 02:03:07 GMT

{"error":"Only RESERVED rentals can be picked up"}
```

---

## 3. Bằng chứng chạy thật – mục 4.2 (Gia hạn và lịch sử)

Ghi các ca: thêm 1–3 ngày, thêm từ 4 ngày, trùng đơn khác của cùng thiết bị, gia hạn lần 3, ngày mới sai, đơn quá hạn, xem lịch sử.

```shell
curl.exe -i -X POST "http://localhost:8080/api/rentals/1/extensions" -H "Content-Type: application/json" -d '{\"newEndDate\":\"2026-12-28\"}'
curl.exe -i "http://localhost:8080/api/rentals/1/extensions"
```

```text
PS C:\WINDOWS\system32> curl.exe -i -X POST "http://localhost:8080/api/rentals/1/extensions" -H "Content-Type: application/json" -d '{\"newEndDate\":\"2026-12-28\"}'
HTTP/1.1 200
Vary: Origin
Vary: Access-Control-Request-Method
Vary: Access-Control-Request-Headers
Content-Type: application/json
Transfer-Encoding: chunked
Date: Fri, 18 Dec 2026 02:09:02 GMT

{"rental":{"id":1,"device":{"id":1,"name":"Canon EOS R6","category":"CAMERA","dailyRate":300000,"deposit":1000000},"customerName":"Nguyen Minh Anh","startDate":"2026-12-21","endDate":"2026-12-28","rentalFee":900000,"deposit":1000000,"status":"RESERVED","extensionCount":1,"extensionFee":1380000,"lateFee":0,"damageFee":0,"refundAmount":0,"extraCharge":0,"returnedDate":null},"fee":1380000,"history":[{"id":1,"rentalId":1,"oldEndDate":"2026-12-23","newEndDate":"2026-12-28","addedDays":5,"fee":1380000,"performedDate":"2026-12-21"}]}
PS C:\WINDOWS\system32> curl.exe -i "http://localhost:8080/api/rentals/1/extensions"
HTTP/1.1 200
Vary: Origin
Vary: Access-Control-Request-Method
Vary: Access-Control-Request-Headers
Content-Type: application/json
Transfer-Encoding: chunked
Date: Fri, 18 Dec 2026 02:09:26 GMT

{"history":[{"id":1,"rentalId":1,"oldEndDate":"2026-12-23","newEndDate":"2026-12-28","addedDays":5,"fee":1380000,"performedDate":"2026-12-21"}]}
```
```text
Đơn #4: bấm Gia hạn, chọn ngày mới 2026-12-26. Banner thành công, ngày kết thúc đổi thành 12-26, cột tiền thuê tăng thêm 1500.000 (cột này đang hiển thị rentalFee + extensionFee).
Đơn #1: gia hạn lên 12-28. Phí thêm 1.380.000.
Đơn #4: thử lên 12-28. Banner đỏ hiện lỗi trùng lịch, dữ liệu không đổi.
Đơn #9 (đã gia hạn 2 lần): gia hạn thì banner đỏ báo lỗi.
Bấm xem lịch sử của đơn #1: thấy dòng 12-23 → 12-28, 5 ngày, 1.380.000, ngày thực hiện 2026-12-21.
Tải lại trang (F5), xem lại lịch sử: vẫn còn.
```
---

## 4. Bằng chứng chạy thật – mục 4.3 (Trả máy và báo cáo)

Ghi các ca: trả trễ 1–2 ngày, trả trễ từ 3 ngày, phí trễ chạm trần cọc, có phí hư hỏng, phí hư hỏng sai, trả đơn chưa nhận máy, trả sớm (theo quyết định của bạn), báo cáo một khoảng ngày, báo cáo sai tham số.

```shell
curl.exe -i -X POST "http://localhost:8080/api/rentals/10/return" -H "Content-Type: application/json" -d '{\"damageFee\":100000}'
 curl.exe -i "http://localhost:8080/api/reports/returns?from=2026-12-01&to=2026-12-20"
 curl.exe -i -X POST "http://localhost:8080/api/rentals/10/return"
curl.exe -i "http://localhost:8080/api/reports/returns?from=2026-12-21&to=2026-12-21"
```

```text
PS C:\WINDOWS\system32> curl.exe -i -X POST "http://localhost:8080/api/rentals/10/return" -H "Content-Type: application/json" -d '{\"damageFee\":100000}'
HTTP/1.1 200
Vary: Origin
Vary: Access-Control-Request-Method
Vary: Access-Control-Request-Headers
Content-Type: application/json
Transfer-Encoding: chunked
Date: Fri, 18 Dec 2026 02:23:23 GMT

{"rental":{"id":10,"device":{"id":1,"name":"Canon EOS R6","category":"CAMERA","dailyRate":300000,"deposit":1000000},"customerName":"Ngo Bao Chau","startDate":"2026-12-16","endDate":"2026-12-19","rentalFee":1200000,"deposit":1000000,"status":"RETURNED","extensionCount":0,"extensionFee":0,"lateFee":300000,"damageFee":100000,"refundAmount":600000,"extraCharge":0,"returnedDate":"2026-12-21"}}

PS C:\WINDOWS\system32> curl.exe -i "http://localhost:8080/api/reports/returns?from=2026-12-01&to=2026-12-20"
HTTP/1.1 200
Vary: Origin
Vary: Access-Control-Request-Method
Vary: Access-Control-Request-Headers
Content-Type: application/json
Transfer-Encoding: chunked
Date: Fri, 18 Dec 2026 02:29:33 GMT

{"returnedCount":5,"lateCount":3,"lateRate":60,"revenue":4280000}

PS C:\WINDOWS\system32> curl.exe -i -X POST "http://localhost:8080/api/rentals/10/return"
>> curl.exe -i "http://localhost:8080/api/reports/returns?from=2026-12-21&to=2026-12-21"
HTTP/1.1 200
Vary: Origin
Vary: Access-Control-Request-Method
Vary: Access-Control-Request-Headers
Content-Type: application/json
Transfer-Encoding: chunked
Date: Fri, 18 Dec 2026 02:30:58 GMT

{"rental":{"id":10,"device":{"id":1,"name":"Canon EOS R6","category":"CAMERA","dailyRate":300000,"deposit":1000000},"customerName":"Ngo Bao Chau","startDate":"2026-12-16","endDate":"2026-12-19","rentalFee":1200000,"deposit":1000000,"status":"RETURNED","extensionCount":0,"extensionFee":0,"lateFee":300000,"damageFee":0,"refundAmount":700000,"extraCharge":0,"returnedDate":"2026-12-21"}}HTTP/1.1 200
Vary: Origin
Vary: Access-Control-Request-Method
Vary: Access-Control-Request-Headers
Content-Type: application/json
Transfer-Encoding: chunked
Date: Fri, 18 Dec 2026 02:30:58 GMT

{"returnedCount":1,"lateCount":1,"lateRate":100,"revenue":1500000}
```
```text
Trả đơn #10 bằng nút Trả máy (có ô phí hư hỏng). Thấy trạng thái "Đã trả" cùng số tiền hoàn hoặc thu thêm. Thử nhập phí âm thì banner đỏ báo lỗi. Tải lại trang (F5) thì dữ liệu vẫn còn, Console không có lỗi đỏ.
```
---

## 5. Phản biện mã agent – mục 4.4 (`sample-agent.diff`)

Cả ba lỗi nằm trong hàm `extendRental` của `RentalService.java`.

| STT | Đoạn mã lỗi | Hậu quả khi chạy thật (ví dụ bằng dữ liệu mẫu) | Cách sửa đúng |
|---|---|---|---|
| 1 | `if (rental.getExtensionCount() > MAX_EXTENSION_COUNT) { throw new ApiException(HttpStatus.CONFLICT, "Maximum extension limit (2) reached"); }` | Dùng `>` nên đơn đã gia hạn đúng 2 lần vẫn gia hạn được lần thứ 3. Ví dụ đơn #9 có extensionCount = 2, endDate 2026-12-29: gia hạn lên 2026-12-30 trả 200 và extensionCount thành 3, đáng ra phải trả 409. | Đổi thành `>=`: `if (rental.getExtensionCount() >= MAX_EXTENSION_COUNT)`. |
| 2 | `: (int) Math.round(dailyRate * 0.8 * addedDays);` (trong biểu thức tính `fee`) | Khi thêm từ 4 ngày trở lên, mã áp 80% cho toàn bộ số ngày thêm, trong khi đề chỉ giảm giá từ ngày thêm thứ 4. Ví dụ đơn #1 (giá ngày 300.000) thêm 5 ngày lên 2026-12-28: mã tính 300.000 × 0,8 × 5 = 1.200.000, đúng phải là 3 × 300.000 + 2 × 240.000 = 1.380.000 (thiếu 180.000). | Tính riêng hai phần: `int fullDays = Math.min(addedDays, FULL_PRICE_ADDED_DAYS); int discountedDays = addedDays - fullDays; int fee = fullDays * dailyRate + discountedDays * (int) Math.round(dailyRate * 0.8);` |
| 3 | `.anyMatch(other -> other.getStartDate().isBefore(newEndDate) && other.getEndDate().isAfter(oldEndDate));` | `isBefore(newEndDate)` loại bỏ đơn khác bắt đầu đúng ngày trả mới, dù ngày đó cũng thuộc những ngày được thêm (kỳ thuê tính cả ngày cuối). Ví dụ đơn #4 (thiết bị 4, kết thúc 12-25) gia hạn lên 2026-12-28 trong khi đơn #5 cùng thiết bị bắt đầu đúng 12-28: mã cho qua (200), gây trùng lịch ngày 12-28, đáng ra phải trả 409. | Dùng hàm kiểm trùng có sẵn cho đúng khoảng ngày được thêm: `.anyMatch(other -> periodsOverlap(oldEndDate.plusDays(1), newEndDate, other.getStartDate(), other.getEndDate()))`. |
---

## 6. Git, phạm vi sửa và build (mục 4.5)

Dán kết quả `git log --oneline`, `git diff --stat <commit đầu> HEAD`, `git status` và `npm run build` (trong `frontend/`). Ghi 1–2 câu nhận xét: có tệp nào bị sửa ngoài phạm vi không.

```text
PS D:\AI_DRIVEN\Hackathon\AIDD_Hackathon01_Exam02_starter-kit\starter-kit> git log --oneline
0a46cb1 (HEAD -> main) Add returns report API and UI
8477475 Add return flow with fees and deposit settlement
4f3476c Add extension and history UI
60b440e Add rental extension API with history
81ae41d Add pickup endpoint and button
f3d6267 Fix date filter and add category filter

git status
On branch main
Your branch is ahead of 'origin/main' by 6 commits.
  (use "git push" to publish your local commits)

Changes not staged for commit:
  (use "git add <file>..." to update what will be committed)
  (use "git restore <file>..." to discard changes in working directory)
        modified:   submission.md

no changes added to commit (use "git add" and/or "git commit -a")


npm run build

> lenshub-frontend@1.0.0 build
> vite build

vite v5.4.21 building for production...
✓ 32 modules transformed.
dist/index.html                   0.42 kB │ gzip:  0.29 kB
dist/assets/index-D5ARogeF.css    0.97 kB │ gzip:  0.47 kB
dist/assets/index-DUpaFb9-.js   153.03 kB │ gzip: 49.15 kB
✓ built in 573ms

```
