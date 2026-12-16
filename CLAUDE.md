# Gửi Gắm · Bối cảnh dự án (đọc trước khi làm bất cứ việc gì)

## Dự án
- **Gửi Gắm**: website đặt dịch vụ chăm sóc người lớn tuổi từ các đơn vị bên thứ 3. Khách tìm theo khu vực, loại dịch vụ, ngày giờ; **so sánh giá** giữa các đơn vị; xem nhân viên chăm sóc, đánh giá; đặt lịch như đặt khách sạn/vé xe.
- Đồ án môn học, nhóm 4 người, **hạn 3 tuần**. AI viết code chính; nhóm lên ý tưởng, cài môi trường, chạy thử, giám sát.
- Giao diện **tiếng Việt**, responsive (desktop + điện thoại).
- **Quy tắc thiết kế: đọc `DESIGN.md` trước khi làm bất kỳ giao diện nào.** Bản trực quan: `docs/gui-gam-design-guide.html`.
- Thiết kế Figma: https://www.figma.com/design/o3wgXdbbUehoM0Jx6kdky0 (desktop 01–05, điện thoại 01–05, các trang 09, 17, 12, 06, 13, 08.5, 07.2, khung Components).

## Công nghệ
- Next.js (App Router, TypeScript) + Tailwind CSS + lucide-react + font Be Vietnam Pro (next/font).
- PostgreSQL trên **Neon** + **Prisma** ORM. Hai database: `dev` (cả nhóm dùng) và `production` (Vercel, chỉ trưởng nhóm sửa).
- Đăng nhập: email + mật khẩu (bcrypt), phân quyền theo `role`: `CUSTOMER`, `PROVIDER`, `ADMIN`. Admin được tạo sẵn bằng seed, không có trang đăng ký.
- Deploy: **Vercel Hobby** (miễn phí), repo GitHub **public**. Không commit `.env`.
- Thanh toán **mô phỏng** (không tích hợp cổng thật): bấm "Thanh toán" thì đơn chuyển sang đã thanh toán.

## Vai trò & luồng chính
- Khách hàng: tìm kiếm → so sánh → chi tiết → đặt lịch (chọn dịch vụ, ngày giờ, nhân viên → thông tin người được chăm sóc → thanh toán → thành công) → lịch hẹn của tôi → đánh giá.
- Đối tác (nhà cung cấp): đăng ký → chờ admin duyệt → quản lý hồ sơ, dịch vụ & giá, nhân viên, lịch đặt.
- Admin: duyệt đối tác, quản lý đối tác, quản lý khách hàng.
- **Trạng thái đơn:** `PENDING` (Chờ xác nhận) → `CONFIRMED` (Đã xác nhận) → `COMPLETED` (Hoàn thành). Nhánh: `REJECTED` (đối tác từ chối), `CANCELLED` (khách hủy). Đối tác phải chọn nhân viên trước khi xác nhận; đối tác bấm "Đánh dấu hoàn thành".
- **Đánh giá:** chỉ đơn `COMPLETED` mới được đánh giá, mỗi đơn 1 lần; chấm sao 1–5 + nhận xét cho **cả đơn vị và nhân viên**. Điểm trung bình hiển thị ở trang tìm kiếm, chi tiết, so sánh.
- So sánh giá: tối đa 3 đơn vị, cùng loại dịch vụ; tô xanh đơn vị rẻ nhất.

## Phạm vi: 21 trang (chỉ làm các trang này)
| Nhóm | Trang | URL |
|---|---|---|
| Khách | 01 Trang chủ | `/` |
| Khách | 02 Kết quả tìm kiếm | `/tim-kiem` |
| Khách | 03 So sánh giá | `/so-sanh` |
| Khách | 04 Chi tiết nhà cung cấp (+ popup hồ sơ nhân viên) | `/nha-cung-cap/[id]` |
| Chung | 09 Đăng nhập (chung 3 vai trò, tự chuyển hướng theo role) | `/dang-nhap` |
| Khách | 10a Đăng ký khách hàng | `/dang-ky` |
| Khách | 05 Đặt lịch (bước 1–2) | `/dat-lich` |
| Khách | 17 Thanh toán (mô phỏng) | `/dat-lich/thanh-toan` |
| Khách | 12 Đặt lịch thành công | `/dat-lich/thanh-cong` |
| Khách | 06 Lịch hẹn của tôi | `/tai-khoan/lich-hen` |
| Khách | 18 Chi tiết lịch hẹn (hủy lịch) | `/tai-khoan/lich-hen/[id]` |
| Khách | 13 Popup đánh giá (trong 06/18) | — |
| Chung | 404 | — |
| Đối tác | 10b Đăng ký đối tác + trạng thái chờ duyệt | `/dang-ky-doi-tac` |
| Đối tác | 08.2 Hồ sơ đơn vị | `/doi-tac/ho-so` |
| Đối tác | 08.3 Dịch vụ & bảng giá | `/doi-tac/dich-vu` |
| Đối tác | 08.4 Nhân viên chăm sóc | `/doi-tac/nhan-vien` |
| Đối tác | 08.5 Quản lý lịch đặt (trang mặc định sau đăng nhập) | `/doi-tac/lich-dat` |
| Admin | 07.2 Duyệt đối tác (trang mặc định sau đăng nhập) | `/admin/duyet-doi-tac` |
| Admin | 07.3 Quản lý đối tác | `/admin/doi-tac` |
| Admin | 07.4 Quản lý khách hàng | `/admin/khach-hang` |

**Không làm** (đã loại khỏi phạm vi, không để link trỏ tới): tổng quan đối tác/admin, quên mật khẩu, hồ sơ cá nhân, người thân, yêu thích, trang giới thiệu đối tác (nút "Trở thành đối tác" dẫn thẳng tới `/dang-ky-doi-tac`). Loại dịch vụ và quận/huyện nạp sẵn bằng seed.

**Trang tĩnh do thành viên khác làm**, chỉ cần chừa đúng URL và dựng sẵn layout chung (Header/Footer): `/gioi-thieu`, `/hoi-dap`, `/cam-nang`, `/cam-nang/[slug]`, `/chinh-sach-huy-lich`, `/dieu-khoan`, `/bao-mat`, `/lien-he`.

## Dữ liệu (dự kiến, cần nhóm duyệt ERD trước khi code)
`User` (role, trạng thái khóa) · `Provider` (thuộc User; trạng thái duyệt PENDING/APPROVED/REJECTED; khu vực; chính sách hủy) · `ServiceCategory` · `Service` (Provider + Category, giá, đơn vị tính giờ/buổi/lượt/tháng) · `Caregiver` (thuộc Provider) · `Booking` (khách, dịch vụ, nhân viên, ngày giờ, thông tin người được chăm sóc, tổng tiền, trạng thái, trạng thái thanh toán) · `Review` (1–1 Booking; sao + nội dung cho Provider và cho Caregiver) · `District`.
Seed: khoảng 10 đơn vị ở TP.HCM, 40–50 nhân viên, nhiều đơn và đánh giá mẫu; tài khoản demo `khachhang@demo.vn`, `doitac@demo.vn`, `admin@demo.vn`.

## Cách làm việc
- Nhánh `main` luôn chạy được. Mỗi chức năng một branch (`feature/...`) và một Pull Request nhỏ; trưởng nhóm merge.
- Phân công: A = đăng nhập/phân quyền, tích hợp, deploy · B = trang 01–04 · C = đặt lịch, lịch hẹn, đánh giá · D = khu vực đối tác + admin.
- Thứ tự: (1) ERD + khung project + đăng nhập 3 vai trò + seed + layout chung → (2) các trang theo phân công → (3) tuần 3 chỉ sửa lỗi, không thêm tính năng.
- Viết README hướng dẫn cài đặt (Git, Node LTS, `npm install`, `.env`, `npx prisma generate`, `npm run dev`).
- Không đưa mật khẩu/connection string vào code hay chat; chỉ để trong `.env` (có `.env.example` mẫu).
