# Gửi Gắm · Bối cảnh dự án (đọc trước khi làm bất cứ việc gì)

## Dự án
- **Gửi Gắm**: sàn thương mại điện tử đặt dịch vụ chăm sóc người lớn tuổi từ các đơn vị bên thứ 3. Khách tìm theo khu vực, loại dịch vụ, ngày giờ; **so sánh giá** giữa các đơn vị; xem nhân viên chăm sóc, đánh giá; thêm vào giỏ và đặt lịch như đặt khách sạn/vé xe.
- Đồ án môn học, nhóm 4 người, **hạn 3 tuần**. AI viết code chính; nhóm lên ý tưởng, cài môi trường, chạy thử, giám sát.
- Giao diện **tiếng Việt**, responsive (desktop + điện thoại).
- **Đặc tả dữ liệu và nghiệp vụ: `docs/spec-A-day-du/PROJECT_SPEC.md`** (bản A, 20 bảng). Khi tài liệu này và đặc tả khác nhau, làm theo đặc tả.
- **Quy tắc thiết kế: đọc `docs/DESIGN.md` trước khi làm bất kỳ giao diện nào.** Bản trực quan: `docs/gui-gam-design-guide.html`. Danh sách trang: `docs/DANH_SACH_TRANG.md`.
- Thiết kế Figma: https://www.figma.com/design/o3wgXdbbUehoM0Jx6kdky0 (tone Calm Blue; trang Design System gồm Màu sắc, Kiểu chữ, Components; đủ 30 trang bên dưới, mỗi trang có bản desktop 1440 và điện thoại 390).

## Công nghệ
- Next.js (App Router, TypeScript) + Tailwind CSS + lucide-react + font Be Vietnam Pro (next/font). Bảng màu Calm Blue ghi đè trong `tailwind.config` (xem `DESIGN.md`).
- PostgreSQL trên **Neon** + **Prisma** ORM. Hai database: `dev` (cả nhóm dùng) và `production` (Vercel, chỉ trưởng nhóm sửa).
- Đăng nhập: **Auth.js** (JWT, cookie HttpOnly), email + mật khẩu (bcrypt), phân quyền theo `role`: `CUSTOMER`, `PROVIDER`, `ADMIN`. Admin được tạo sẵn bằng seed, không có trang đăng ký.
- Deploy: **Vercel Hobby** (miễn phí), repo GitHub **public**. Không commit `.env`.
- Thanh toán qua **VNPay sandbox**: khách thanh toán toàn bộ ngay khi đặt. Kết quả thanh toán chỉ ghi nhận qua **IPN** (máy chủ VNPay gọi về), trang trả về chỉ hiển thị kết quả. Khóa `vnp_TmnCode`, `vnp_HashSecret` để trong `.env`.

## Vai trò & luồng chính
- Khách hàng: tìm kiếm → so sánh → chi tiết → đặt lịch (chọn gói, số lượng, ngày giờ, nhân viên) → **giỏ hàng** (mã giảm giá) → thanh toán (thông tin người được chăm sóc, địa chỉ → VNPay) → kết quả → lịch hẹn của tôi → chi tiết / hủy lịch → đánh giá. Có thêm hồ sơ cá nhân và danh sách yêu thích.
- Đối tác (đơn vị cung cấp): đăng ký → chờ admin duyệt → quản lý hồ sơ và tài khoản nhận tiền, khu vực phục vụ, dịch vụ & giá (gồm giá khuyến mãi, flash sale), nhân viên + lịch rảnh, lịch đặt; xem các kỳ đối soát.
- Admin: dashboard thống kê, duyệt đối tác, quản lý đối tác, khách hàng, loại dịch vụ, mã giảm giá, đơn và lịch đặt; đối soát và xác nhận chi trả cho đối tác.
- **Giỏ hàng:** mỗi giỏ chỉ gồm gói của **một đơn vị**. Thanh toán giỏ tạo **một đơn** (`Order`) gồm nhiều **lịch đặt** (`Booking`); mỗi lịch đặt là một gói, một nhân viên, một khung thời gian. "Đặt ngay" ở trang 05 thêm vào giỏ rồi chuyển thẳng tới trang 19.
- **Trạng thái lịch đặt:** `PENDING_PAYMENT` (Chờ thanh toán) → `PENDING` (Chờ xác nhận) → `CONFIRMED` (Đã xác nhận) → `COMPLETED` (Hoàn thành). Nhánh: `EXPIRED` (quá 15 phút chưa thanh toán, nhả lịch nhân viên), `REJECTED` (đối tác từ chối hoặc quá 24 giờ chưa xác nhận), `CANCELLED` (khách hoặc admin hủy). Đối tác phải chọn nhân viên trước khi xác nhận; đối tác bấm "Đánh dấu hoàn thành" sau giờ kết thúc. Mỗi lần đổi trạng thái ghi lịch sử.
- **Hủy và hoàn tiền** theo từng lịch đặt: hủy trước giờ bắt đầu ≥ 24 giờ hoàn 100%, muộn hơn hoàn 50%; bị từ chối hoàn 100%. Hoàn tiền do admin ghi nhận.
- **Không trùng lịch:** một nhân viên không có 2 lịch đặt chồng giờ (tính cả 30 phút nghỉ giữa 2 lịch); bộ chọn giờ chỉ hiện khung còn trống.
- **Sau khi đặt:** trang 12 có nút "Xem lịch hẹn của tôi" dẫn tới `/tai-khoan/lich-hen?don=<mã đơn>`. Trang 06 mặc định tab "Tất cả", xếp mới nhất lên đầu; các lịch đặt của đơn trên URL được tô viền xanh, gắn nhãn "Vừa đặt" và cuộn tới. Bấm vào một lịch đặt → trang 18 (chi tiết, hủy lịch). Nút **Hủy lịch** chỉ hiện khi `PENDING`/`CONFIRMED`, có hỏi xác nhận và ghi rõ số tiền được hoàn; nút **Đánh giá** chỉ hiện khi `COMPLETED` và chưa đánh giá, mở popup 13.
- **Đánh giá:** chỉ lịch đặt `COMPLETED` mới được đánh giá, mỗi lịch 1 lần, trong 30 ngày; chấm sao 1–5 + nhận xét cho **cả đơn vị và nhân viên**. Điểm trung bình hiển thị ở trang tìm kiếm, chi tiết, so sánh.
- So sánh giá: tối đa 3 đơn vị, cùng loại dịch vụ; tô xanh đơn vị rẻ nhất; hiện giá gốc gạch ngang khi đang giảm giá.
- **Giảm giá:** giá khuyến mãi do đối tác đặt trên từng gói (có thời gian, bật flash sale) và mã giảm giá do admin phát hành (sàn chịu). Không thu phí dịch vụ của khách.
- **Hoa hồng và đối soát:** hoa hồng 10% toàn sàn trên giá trị dịch vụ sau khuyến mãi, chỉ tính khi lịch đặt `COMPLETED`. Mỗi Thứ Hai sàn lập kỳ đối soát cho tuần trước và chuyển khoản cho đối tác.
- **06 (Lịch hẹn của tôi) và 08.5 (Quản lý lịch đặt) giữ 2 trang riêng nhưng dùng chung code:** `BookingStatusBadge`, `BookingStatusTabs` (lọc theo trạng thái), `BookingSummary` (dịch vụ, ngày giờ, người được chăm sóc, tổng tiền), hàm truy vấn `getBookings({ customerId | providerId, status })` và hàm `canTransition(from, to, role)` kiểm tra chuyển trạng thái. Mỗi trang chỉ khác phần nút thao tác: khách có Hủy/Đánh giá; đối tác có Chọn nhân viên/Xác nhận/Từ chối/Đánh dấu hoàn thành. C làm phần dùng chung trước, D dùng lại.

## Phạm vi: 30 trang (chỉ làm các trang này)
| Nhóm | Trang | URL |
|---|---|---|
| Khách | 01 Trang chủ (flash sale, gói giảm giá, đơn vị nổi bật) | `/` |
| Khách | 02 Kết quả tìm kiếm (+ trạng thái không có kết quả) | `/tim-kiem` |
| Khách | 03 So sánh giá | `/so-sanh` |
| Khách | 04 Chi tiết nhà cung cấp (+ popup hồ sơ nhân viên) | `/nha-cung-cap/[id]` |
| Chung | 09 Đăng nhập (chung 3 vai trò, tự chuyển hướng theo role) | `/dang-nhap` |
| Khách | 10a Đăng ký khách hàng | `/dang-ky` |
| Khách | 05 Đặt lịch (nút "Thêm vào giỏ" / "Đặt ngay") | `/dat-lich` |
| Khách | 19 Giỏ hàng (mã giảm giá) | `/gio-hang` |
| Khách | 17 Thanh toán (người được chăm sóc, địa chỉ, VNPay) | `/dat-lich/thanh-toan` |
| Khách | 12 Kết quả thanh toán (thành công / thất bại) | `/dat-lich/thanh-cong` |
| Khách | 06 Lịch hẹn của tôi | `/tai-khoan/lich-hen` (`?don=` để tô sáng đơn vừa đặt) |
| Khách | 18 Chi tiết lịch hẹn (hủy lịch) | `/tai-khoan/lich-hen/[id]` |
| Khách | 13 Popup đánh giá (mở từ 06/18) | — |
| Khách | 20 Hồ sơ cá nhân | `/tai-khoan/ho-so` |
| Khách | 21 Yêu thích | `/tai-khoan/yeu-thich` |
| Chung | 404 | — |
| Đối tác | 10b Đăng ký đối tác + trạng thái chờ duyệt / bị từ chối | `/dang-ky-doi-tac` |
| Đối tác | 08.2 Hồ sơ đơn vị (khu vực phục vụ, tài khoản ngân hàng) | `/doi-tac/ho-so` |
| Đối tác | 08.3 Dịch vụ & bảng giá (giá khuyến mãi, flash sale) | `/doi-tac/dich-vu` |
| Đối tác | 08.4 Nhân viên chăm sóc (lịch rảnh theo tuần) | `/doi-tac/nhan-vien` |
| Đối tác | 08.5 Quản lý lịch đặt (trang mặc định sau đăng nhập) | `/doi-tac/lich-dat` |
| Đối tác | 08.6 Đối soát | `/doi-tac/doi-soat` |
| Admin | 07.1 Dashboard thống kê | `/admin/tong-quan` |
| Admin | 07.2 Duyệt đối tác (trang mặc định sau đăng nhập) | `/admin/duyet-doi-tac` |
| Admin | 07.3 Quản lý đối tác | `/admin/doi-tac` |
| Admin | 07.4 Quản lý khách hàng | `/admin/khach-hang` |
| Admin | 07.5 Quản lý loại dịch vụ | `/admin/loai-dich-vu` |
| Admin | 07.6 Quản lý mã giảm giá | `/admin/ma-giam-gia` |
| Admin | 07.7 Quản lý đơn và lịch đặt | `/admin/don-hang` |
| Admin | 07.8 Đối soát | `/admin/doi-soat` |

Khách chưa đăng nhập bấm "Thêm vào giỏ", "Đặt ngay" hoặc nút yêu thích thì chuyển tới trang 09, đăng nhập xong quay lại trang đang xem.

**Không làm** (đã loại khỏi phạm vi, không để link trỏ tới): tổng quan đối tác, quên mật khẩu, hồ sơ người thân, trang giới thiệu đối tác (nút "Trở thành đối tác" dẫn thẳng tới `/dang-ky-doi-tac`). Loại dịch vụ, đơn vị hành chính và quy tắc hoa hồng nạp sẵn bằng seed.

**Trang tĩnh do thành viên khác làm**, chỉ cần chừa đúng URL và dựng sẵn layout chung (Header/Footer): `/gioi-thieu`, `/hoi-dap`, `/cam-nang`, `/cam-nang/[slug]`, `/chinh-sach-huy-lich`, `/dieu-khoan`, `/bao-mat`, `/lien-he`.

## Dữ liệu (theo ERD bản A, 20 bảng)
Chi tiết cột, ràng buộc và quy tắc ở `docs/spec-A-day-du/PROJECT_SPEC.md`; sơ đồ ở `docs/spec-A-day-du/ERD.dbml`.
- Tài khoản & địa chỉ: `User` (role, trạng thái khóa) · `AdministrativeUnit` (đơn vị hành chính dạng cây, nạp theo cơ cấu 2 cấp Tỉnh – Phường/Xã).
- Đơn vị & dịch vụ: `Provider` (thuộc User; trạng thái duyệt `PENDING`/`APPROVED`/`REJECTED`; chính sách hủy; tài khoản ngân hàng) · `ProviderServiceArea` · `ServiceCategory` · `Service` (Provider + Category, giá, đơn vị tính giờ/buổi/lượt/tháng, giá khuyến mãi, flash sale).
- Nhân viên: `Caregiver` (thuộc Provider) · `CaregiverService` · `CaregiverWeeklyAvailability`.
- Giỏ, đơn & lịch đặt: `CartItem` · `Order` (người được chăm sóc, địa chỉ, tổng tiền, trạng thái thanh toán, hạn thanh toán) · `Booking` (gói, nhân viên, ngày giờ, trạng thái, tiền hoa hồng) · `BookingStatusHistory`.
- Thanh toán & đối soát: `Payment` (thanh toán VNPay, hoàn tiền) · `CommissionRule` · `ProviderPayout`.
- Khác: `Voucher` · `Review` (1–1 Booking; sao + nội dung cho Provider và cho Caregiver) · `Wishlist` · `SystemSetting` (các tham số như hạn thanh toán 15 phút, hạn xác nhận 24 giờ, mức hoàn tiền; code đọc từ bảng này, không ghi cố định).

Tên bảng tiếng Anh `snake_case` số nhiều, model Prisma `PascalCase` số ít, ánh xạ bằng `@map`. Tiền là số nguyên VND. Giá trị trạng thái viết HOA, dùng `varchar` + `CHECK`, không dùng enum PostgreSQL.
Seed: khoảng 10 đơn vị ở TP.HCM, 40–50 nhân viên, nhiều đơn, lịch đặt và đánh giá mẫu, vài gói đang giảm giá và vài mã giảm giá (dữ liệu mẫu ở `docs/mock_data.json`); tài khoản demo `khachhang@demo.vn`, `doitac@demo.vn`, `admin@demo.vn`.

## Cách làm việc
- Nhánh `main` luôn chạy được. Mỗi chức năng một branch (`feature/...`) và một Pull Request nhỏ; trưởng nhóm merge.
- Phân công: A = đăng nhập/phân quyền, thanh toán VNPay, tích hợp, deploy · B = trang 01–04, 21 · C = đặt lịch, giỏ hàng, lịch hẹn, đánh giá, hồ sơ cá nhân (05, 19, 17, 12, 06, 18, 13, 20) · D = khu vực đối tác + admin (08.x, 07.x).
- Thứ tự: (1) ERD + khung project + đăng nhập 3 vai trò + seed + layout chung → (2) luồng đặt lịch chính và các trang ưu tiên 1 trong `docs/DANH_SACH_TRANG.md` → (3) trang quản lý và trang bổ sung → (4) tuần 3 chỉ sửa lỗi, không thêm tính năng.
- Viết README hướng dẫn cài đặt (Git, Node LTS, `npm install`, `.env`, `npx prisma generate`, `npm run dev`).
- Không đưa mật khẩu/connection string/khóa VNPay vào code hay chat; chỉ để trong `.env` (có `.env.example` mẫu).
- **Commit và Pull Request không ghi tên Claude:** không thêm dòng `Co-Authored-By: Claude ...`, không thêm "Generated with Claude Code" hay link phiên Claude vào commit message, mô tả PR hoặc code.
