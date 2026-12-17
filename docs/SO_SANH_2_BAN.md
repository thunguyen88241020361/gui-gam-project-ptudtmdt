# So sánh 2 bản thiết kế database — Gửi Gắm

Hai bản đặc tả cùng phiên bản 1.0, cùng nền tảng kỹ thuật (Next.js, PostgreSQL trên Neon, Prisma, Vercel). Nhóm chọn **một** bản để triển khai.

| Bản | Thư mục | Số bảng | Hướng thiết kế |
|---|---|---|---|
| A | `docs/spec-A-day-du/` | 23 | Phủ đầy đủ yêu cầu của học phần: giỏ hàng, mã giảm giá, khuyến mãi, cổng thanh toán sandbox, thống kê |
| B | `docs/spec-B-theo-CLAUDE/` | 15 | Bám theo phạm vi 21 trang trong `CLAUDE.md`, thanh toán mô phỏng |

Mỗi thư mục có `PROJECT_SPEC.md`, `ERD.dbml`, `ERD.drawio` và 2 ảnh ERD (tổng quan, chi tiết).

---

## 1. Phần giống nhau

- Ba vai trò: khách hàng, đơn vị cung cấp (đối tác), admin. Một trang đăng nhập chung, đăng ký tách riêng.
- Đơn vị đăng ký phải chờ admin duyệt (`PENDING` / `APPROVED` / `REJECTED`).
- Nhân viên chăm sóc thuộc đơn vị, có lịch rảnh hằng tuần, gắn với các gói làm được.
- **Chặn trùng lịch nhân viên** bằng exclusion constraint của PostgreSQL, có tính thời gian nghỉ giữa 2 lịch.
- Đơn vị là bên xác nhận và đánh dấu hoàn thành.
- So sánh tối đa 3 đơn vị cùng loại dịch vụ, tô xanh giá thấp nhất.
- Đánh giá sau khi hoàn thành, gồm sao + nhận xét cho đơn vị và nhân viên.
- **Hoa hồng 10%** trên giá trị dịch vụ, trừ vào phần đơn vị nhận. Đối soát Thứ Hai hằng tuần, admin chuyển khoản thủ công rồi xác nhận trên hệ thống.
- Địa chỉ: một bảng `administrative_units` dạng cây (thay cho `District` trong `CLAUDE.md`), hỗ trợ cả 3 cấp và 2 cấp, dữ liệu khởi tạo 2 cấp.
- Giá trị cố định dùng `varchar` + `CHECK`. Tham số nghiệp vụ lưu trong `system_settings`. Lịch đặt lưu bản sao giá và hoa hồng lúc đặt.

## 2. Phần khác nhau

| Nội dung | Bản A | Bản B |
|---|---|---|
| Tên gọi | `partners`, `orders`, `order_items` | `providers`, `bookings` (đúng tên model trong `CLAUDE.md`) |
| Giá trị trạng thái | chữ thường (`pending`, `confirmed`…) | chữ HOA (`PENDING`, `CONFIRMED`…) |
| Đặt lịch | Giỏ hàng → 1 đơn gồm nhiều buổi của 1 đối tác | Mỗi lần đặt 1 gói, 1 khung thời gian, không có giỏ hàng |
| Đơn vị tính giá | theo buổi (mỗi dòng đơn là 1 buổi) | `HOUR`, `SESSION`, `VISIT`, `MONTH`; gói tháng giữ lịch nhân viên suốt thời gian đặt |
| Người được chăm sóc | Bảng riêng `care_recipients`, khách lưu nhiều hồ sơ người thân | Nhập trực tiếp trong lịch đặt |
| Thanh toán | VNPay sandbox, bảng `payments` + `payment_gateways`, xử lý IPN, hết hạn thanh toán | Mô phỏng: bấm "Thanh toán" là ghi nhận đã trả |
| Hoàn tiền khi hủy | Theo chính sách: hủy sớm hoàn 100%, hủy muộn hoàn theo tỉ lệ cấu hình | Hoàn 100% (mô phỏng) |
| Phí di chuyển | Theo khu vực phục vụ của đối tác | Không có |
| Mã giảm giá, khuyến mãi | `vouchers`, `promotions` | Không có |
| Danh sách yêu thích | `wishlists` | Không có |
| Email thông báo | Có (Nodemailer) | Không có |
| Thống kê cho admin | Có | Không có |
| Trang đối soát | Có | Có (bổ sung ngoài 21 trang của `CLAUDE.md`) |

## 3. Đối chiếu yêu cầu của học phần

✓ đáp ứng · ✗ chưa đáp ứng

| Yêu cầu | Bản A | Bản B |
|---|---|---|
| Trang chủ có khuyến mãi / flash sale, thẻ có giá giảm, % giảm | ✓ | ✗ |
| Trang chi tiết: thông tin, sản phẩm liên quan, đánh giá | ✓ | ✓ |
| Tìm kiếm theo từ khóa, danh mục, sắp xếp, ≥ 5 thuộc tính lọc | ✓ | ✓ |
| Giỏ hàng: đổi số lượng, xóa, cập nhật tổng tiền | ✓ | ✗ |
| Mã giảm giá (voucher) | ✓ | ✗ |
| Khách hàng: thông tin cá nhân, đã mua, trạng thái đơn | ✓ | ✓ một phần (có lịch hẹn và trạng thái, chưa có trang thông tin cá nhân) |
| Danh sách yêu thích (wishlist) | ✓ | ✗ |
| Admin: CRUD sản phẩm / danh mục / khuyến mãi | ✓ | ✗ (có duyệt và quản lý đơn vị, khách hàng) |
| Admin: quản lý đơn, thống kê, dashboard | ✓ | ✗ |
| ≥ 1 cổng thanh toán sandbox | ✓ (VNPay) | ✗ (mô phỏng) |
| API địa chỉ hoặc tính phí | ✓ (địa chỉ + phí di chuyển) | ✓ (địa chỉ) |
| Bảo mật (băm mật khẩu, phân quyền ở server) | ✓ | ✓ |
| So sánh giá (nhóm tự chọn) | ✓ | ✓ |

## 4. Khối lượng triển khai

| | Bản A | Bản B |
|---|---|---|
| Số bảng | 23 | 15 |
| Phần tích hợp bên ngoài | VNPay sandbox, SMTP gửi email | Không có |
| Phần khó nhất | Luồng thanh toán VNPay (IPN, hết hạn, hoàn tiền), giỏ hàng nhiều buổi, áp mã giảm giá | Chặn trùng lịch (bao gồm gói tháng), đối soát |

Bản A đáp ứng đầy đủ danh sách yêu cầu nhưng khối lượng lớn hơn. Bản B gọn, khớp 21 trang trong `CLAUDE.md`, nhưng còn thiếu các mục đánh ✗ ở mục 3. Nếu chọn bản B, các mục thiếu phần lớn bổ sung được bằng cách thêm bảng tương ứng của bản A (mã giảm giá, khuyến mãi, yêu thích, thanh toán). Riêng giỏ hàng nhiều buổi cần tách lịch đặt thành đơn và các dòng đơn như bản A.
