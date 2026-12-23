# So sánh 2 bản thiết kế database — Gửi Gắm

Hai bản đặc tả cùng phiên bản 1.0, cùng nền tảng kỹ thuật (Next.js, PostgreSQL trên Neon, Prisma, Vercel) và cùng khung theo `CLAUDE.md`. Nhóm chọn **một** bản để triển khai.

| Bản | Thư mục | Số bảng | Hướng thiết kế |
|---|---|---|---|
| A | `docs/spec-A-day-du/` | 20 | Khung của bản B, bổ sung các chức năng còn thiếu so với yêu cầu học phần |
| B | `docs/spec-B-theo-CLAUDE/` | 15 | Đúng phạm vi 21 trang trong `CLAUDE.md`, thanh toán mô phỏng |

Mỗi thư mục có `PROJECT_SPEC.md`, `ERD.dbml`, `ERD.drawio` và 2 ảnh ERD (tổng quan, chi tiết).

---

## 1. Phần giống nhau

- Tên bảng và model theo `CLAUDE.md` (`users`, `providers`, `service_categories`, `services`, `caregivers`, `bookings`, `reviews`), giá trị trạng thái viết HOA.
- Ba vai trò: khách hàng, đơn vị cung cấp, admin. Một trang đăng nhập chung, đăng ký tách riêng. Đơn vị đăng ký phải chờ admin duyệt.
- Gói dịch vụ tính theo giờ, buổi, lượt hoặc tháng. Gói tháng giữ lịch nhân viên suốt thời gian đặt.
- Nhân viên có lịch rảnh hằng tuần, gắn với các gói làm được. Đơn vị phải chọn nhân viên trước khi xác nhận và là bên đánh dấu hoàn thành.
- **Chặn trùng lịch nhân viên** bằng exclusion constraint của PostgreSQL trên bảng `bookings`, có tính thời gian nghỉ giữa 2 lịch.
- Tìm kiếm theo từ khóa và nhiều bộ lọc; so sánh tối đa 3 đơn vị cùng loại dịch vụ, tô xanh giá thấp nhất.
- Đánh giá 1 lần cho mỗi lịch đặt đã hoàn thành, gồm sao và nhận xét cho cả đơn vị và nhân viên.
- **Hoa hồng 10%**, trừ vào phần đơn vị nhận. Đối soát Thứ Hai hằng tuần, admin chuyển khoản thủ công rồi xác nhận trên hệ thống. Trang đối soát là trang bổ sung ngoài 21 trang của `CLAUDE.md`.
- Địa chỉ: một bảng `administrative_units` dạng cây (thay cho `District` trong `CLAUDE.md`), hỗ trợ cả 3 cấp và 2 cấp, dữ liệu khởi tạo 2 cấp.

## 2. Phần bản A bổ sung so với bản B

| Nội dung | Bản B | Bản A |
|---|---|---|
| Đặt lịch | Mỗi lần đặt 1 lịch | **Giỏ hàng** (`cart_items`): thanh toán giỏ tạo 1 đơn (`orders`) gồm nhiều lịch đặt (`bookings`) của cùng 1 đơn vị |
| Thanh toán | Mô phỏng | **VNPay sandbox**, bảng `payments`; đơn chưa thanh toán tự hết hạn sau 15 phút |
| Hủy và hoàn tiền | Hoàn 100% | Hủy trước 24 giờ hoàn 100%, muộn hơn hoàn 50% (đặt trong cấu hình); đơn vị từ chối thì hoàn 100% |
| Giá khuyến mãi | Không có | Đơn vị đặt giá giảm trên từng gói; trang chủ có flash sale, thẻ hiện giá giảm và % giảm |
| Mã giảm giá | Không có | `vouchers`, admin phát hành, sàn chịu |
| Yêu thích | Không có | `wishlists` |
| Khách hàng | Lịch hẹn, đánh giá | Thêm hồ sơ cá nhân, danh sách yêu thích |
| Admin | Duyệt và quản lý đơn vị, khách hàng | Thêm CRUD loại dịch vụ và mã giảm giá, quản lý đơn và lịch đặt, dashboard thống kê |
| Số trang | 21 + đối soát | 21 + 9 trang bổ sung (giỏ hàng, hồ sơ cá nhân, yêu thích, đối soát của đơn vị, dashboard, quản lý loại dịch vụ, quản lý mã giảm giá, quản lý đơn, đối soát của admin) |
| Bộ lọc tìm kiếm | 8 | 10 (thêm "có bảo hiểm", "đang giảm giá") |

## 3. Đối chiếu yêu cầu của học phần

✓ đáp ứng · ✗ chưa đáp ứng

| Yêu cầu | Bản B | Bản A |
|---|---|---|
| Trang chủ có khuyến mãi / flash sale, thẻ có giá giảm, % giảm | ✗ | ✓ |
| Sản phẩm nổi bật / bán chạy | ✓ một phần (đơn vị phổ biến) | ✓ |
| Trang chi tiết: thông tin, sản phẩm liên quan, đánh giá | ✓ | ✓ |
| Tìm kiếm theo từ khóa, danh mục, sắp xếp, ≥ 5 thuộc tính lọc | ✓ | ✓ |
| Giỏ hàng: đổi số lượng, xóa, gợi ý bổ sung, cập nhật tổng tiền | ✗ | ✓ |
| Mã giảm giá (voucher) | ✗ | ✓ |
| Khách hàng: thông tin cá nhân, đã xem / đã mua, trạng thái đơn | ✓ một phần (chưa có trang thông tin cá nhân) | ✓ |
| Danh sách yêu thích (wishlist) | ✗ | ✓ |
| Admin: CRUD sản phẩm / danh mục / khuyến mãi | ✗ (có duyệt và quản lý đơn vị) | ✓ (loại dịch vụ, mã giảm giá; giá khuyến mãi do đơn vị đặt trên gói) |
| Admin: quản lý đơn, thống kê, dashboard | ✗ | ✓ |
| ≥ 1 cổng thanh toán sandbox | ✗ (mô phỏng) | ✓ (VNPay) |
| API địa chỉ hoặc tính phí | ✓ (địa chỉ) | ✓ (địa chỉ) |
| Bảo mật (băm mật khẩu, phân quyền ở server) | ✓ | ✓ |
| So sánh giá (nhóm tự chọn) | ✓ | ✓ |

## 4. Khối lượng triển khai

| | Bản B | Bản A |
|---|---|---|
| Số bảng | 15 | 20 |
| Tích hợp bên ngoài | Không có | VNPay sandbox |
| Phần khó nhất | Chặn trùng lịch (bao gồm gói tháng), đối soát | Như bản B, cộng luồng thanh toán VNPay (IPN, hết hạn, hoàn tiền từng lịch đặt), giỏ hàng, áp mã giảm giá |

Bản B gọn nhưng còn thiếu các mục đánh ✗ ở mục 3. Bản A đáp ứng đủ danh sách yêu cầu, khối lượng lớn hơn.

Cả 15 bảng của bản B đều có trong bản A. Khác nhau nhiều nhất là bảng `bookings`: ở bản A, thông tin người được chăm sóc, địa chỉ và trạng thái thanh toán chuyển lên bảng `orders` vì một đơn gồm nhiều lịch đặt. Vì vậy nên chọn bản trước khi viết schema Prisma, để không phải đổi cấu trúc `bookings` giữa chừng.
