# Kế hoạch

Mỗi bước: agent trình kế hoạch → duyệt → sửa → đọc diff → chạy kiểm → ghi `submission.md` → commit.
Trước mỗi nhóm kiểm: dừng backend, chạy `init.sql`, bật lại.

| Bước | Việc | Cách kiểm |
|---|---|---|
| 1 | Sửa lọc ngày (gồm endDate, ngày sai → 400) | date=2026-12-22 có #3, #6; 2026-13-01 → 400; ngày trả về khớp init.sql |
| 2 | Lọc theo loại (API + ô chọn) | LENS + RESERVED + date=2026-12-24 → đúng #4, #8; category=ABC → 400 |
| 3 | Nhận máy (API + nút) | #1 được; #2, #3 → 409; #999 → 404 |
| 4 | Gia hạn, bảng lịch sử (API) | #1 → 12-28: 1380000; #4 → 12-27: 300000; init lại, #4 → 12-28: 409; #9, #10 → 409; #1 → 12-31 (thêm 8 ngày): 400 |
| 5 | Giao diện gia hạn và lịch sử | Gia hạn trên trang, tải lại vẫn thấy lịch sử |
| 6 | Trả máy (API + nút) | #10: lateFee 300000, hoàn 700000; #11: 1200000, hoàn 0; #7: hoàn 400000; damageFee −1 → 400; #1 → 409; trả xong gia hạn → 409 |
| 7 | Báo cáo (API + giao diện) | 12-01..12-20: 5 đơn, 3 trễ, 60%, 4280000; from > to → 400 |
| 8 | Kiểm tổng và bàn giao | Tạo đơn, chặn trùng, lọc trạng thái vẫn đúng; `npm run build`; Console sạch; `git status` sạch |