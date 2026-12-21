# gui-gam-project-ptudtmdt

**Gửi Gắm** · sàn thương mại điện tử đặt dịch vụ chăm sóc người lớn tuổi tại nhà. Khách hàng tìm kiếm, so sánh giá giữa các đơn vị cung cấp, xem nhân viên chăm sóc và đánh giá, thêm vào giỏ, thanh toán qua VNPay và theo dõi lịch hẹn. Đơn vị cung cấp quản lý dịch vụ, nhân viên, lịch đặt và đối soát; admin duyệt đơn vị, quản lý hệ thống và thống kê.

Đồ án học phần Phát triển ứng dụng Web / Thương mại điện tử.

## Tài liệu
| Tài liệu | Nội dung |
|---|---|
| [`CLAUDE.md`](CLAUDE.md) | Bối cảnh dự án, phạm vi 30 trang, luồng nghiệp vụ, cách làm việc |
| [`DESIGN.md`](DESIGN.md) | Quy tắc thiết kế UI/UX (tone Calm Blue) |
| [`gui-gam-design-guide.html`](gui-gam-design-guide.html) | Hướng dẫn thiết kế bản trực quan |
| [`docs/DANH_SACH_TRANG.md`](docs/DANH_SACH_TRANG.md) | Danh sách 30 trang, URL, nội dung và mức ưu tiên |
| [`docs/spec-A-day-du/PROJECT_SPEC.md`](docs/spec-A-day-du/PROJECT_SPEC.md) | Đặc tả cơ sở dữ liệu (20 bảng) và quy tắc nghiệp vụ |
| [`docs/spec-A-day-du/ERD.dbml`](docs/spec-A-day-du/ERD.dbml) | Sơ đồ ERD (DBML, kèm ảnh và file draw.io) |
| [`docs/mock_data.json`](docs/mock_data.json) | Dữ liệu mẫu cho seed |
| Figma | https://www.figma.com/design/o3wgXdbbUehoM0Jx6kdky0 |

## Công nghệ
Next.js (App Router, TypeScript) · Tailwind CSS · lucide-react · PostgreSQL (Neon) · Prisma · Auth.js · VNPay sandbox · Vercel.

## Cài đặt và chạy thử
Yêu cầu: Git, Node.js bản LTS (20 trở lên).

```bash
git clone https://github.com/thunguyen88241020361/gui-gam-project-ptudtmdt.git
cd gui-gam-project-ptudtmdt
npm install
cp .env.example .env      # rồi điền các biến bên dưới
npx prisma generate
npx prisma migrate deploy # tạo bảng (khi database còn trống hoặc có migration mới)
npx prisma db seed        # XÓA dữ liệu cũ rồi nạp dữ liệu mẫu — chỉ chạy trên database dev
npm run dev               # mở http://localhost:3000
```

Nếu `npm install` báo script cài đặt bị chặn (npm 11), chạy `npm install-scripts approve` rồi `npm rebuild`.

### Biến môi trường (`.env`)
| Biến | Ý nghĩa |
|---|---|
| `DATABASE_URL` | Chuỗi kết nối Neon **có pooler** (`...-pooler...`) |
| `DIRECT_URL` | Chuỗi kết nối Neon **không pooler**, Prisma dùng khi chạy migrate |
| `AUTH_SECRET` | Chuỗi ngẫu nhiên, tạo bằng `npx auth secret` |
| `AUTH_URL`, `NEXT_PUBLIC_SITE_URL` | `http://localhost:3000` khi chạy máy, tên miền Vercel khi deploy |
| `VNP_TMN_CODE`, `VNP_HASH_SECRET`, `VNP_URL` | Khóa VNPay sandbox (trưởng nhóm cung cấp riêng) |

Không commit file `.env`, không dán chuỗi kết nối hay khóa vào code.

### Tài khoản demo
Mật khẩu chung: `Demo@123`.

| Tài khoản | Vai trò | Sau khi đăng nhập |
|---|---|---|
| `khachhang@demo.vn` | Khách hàng (đủ các trạng thái lịch đặt, có lịch chờ đánh giá) | Trang chủ |
| `doitac@demo.vn` | Đối tác Tâm An Care (đã duyệt) | `/doi-tac/lich-dat` |
| `admin@demo.vn` | Admin | `/admin/duyet-doi-tac` |
| `doitac11@demo.vn`, `doitac12@demo.vn` | Đối tác chờ duyệt | `/dang-ky-doi-tac` (màn hình chờ duyệt) |
| `doitac13@demo.vn` | Đối tác bị từ chối | `/dang-ky-doi-tac` (lý do + gửi lại) |
| `khoa@demo.vn` | Khách bị khóa | Báo tài khoản bị khóa |

Mã giảm giá mẫu: `CHAOBAN50K`, `GIAM10`, `TAMAN20` (chỉ Tâm An), `THANG12`, `HETHAN` (đã hết hạn).

### Thanh toán VNPay
- Kết quả thanh toán chỉ ghi nhận qua IPN `GET /api/vnpay/ipn`. Trên VNPay sandbox khai báo IPN URL là `<tên miền>/api/vnpay/ipn` (máy local không nhận được IPN, cần deploy hoặc dùng tunnel).
- Khi chạy `npm run dev`, trang `/dat-lich/thanh-cong` có nút **Giả lập thanh toán thành công / thất bại** để thử luồng mà không cần VNPay. Nút này không có trên bản production.

### Lệnh hay dùng
| Lệnh | Việc |
|---|---|
| `npm run dev` | Chạy máy chủ phát triển |
| `npm run lint` | Kiểm tra kiểu TypeScript |
| `npm run build` | Build như trên Vercel |
| `npm run db:migrate` | Tạo migration mới sau khi sửa `prisma/schema.prisma` (chỉ trưởng nhóm) |
| `npm run db:seed` | Nạp lại dữ liệu mẫu |

## Cấu trúc thư mục
```
prisma/
  schema.prisma        20 bảng theo PROJECT_SPEC
  migrations/          SQL tạo bảng + CHECK + ràng buộc không trùng lịch nhân viên
  seed.ts, data/       dữ liệu mẫu, đơn vị hành chính 2 cấp (34 tỉnh)
src/
  app/(site)/          trang khách hàng + trang tĩnh (Header/Footer chung)
  app/(auth)/          đăng nhập, đăng ký khách, đăng ký đối tác
  app/doi-tac/         khu vực đối tác (08.x), layout có sidebar
  app/admin/           khu vực admin (07.x), layout có sidebar
  app/api/             Auth.js, địa chỉ hành chính, VNPay IPN
  actions/             server actions (giỏ hàng, thanh toán, lịch đặt, tài khoản…)
  components/          ui/, layout/, provider/, booking/
  lib/                 nghiệp vụ dùng chung: giá, lịch rảnh, trạng thái, VNPay, cài đặt hệ thống
  proxy.ts             chặn truy cập theo vai trò
```

- **Trang tĩnh** (giới thiệu, hỏi đáp, cẩm nang, chính sách…) đã có URL và layout; sửa nội dung ở `src/app/(site)/<url>/page.tsx`, ví dụ `src/app/(site)/hoi-dap/page.tsx`.
- **Khu vực đối tác và admin** hiện là trang chờ; làm tiếp trong `src/app/doi-tac/...` và `src/app/admin/...`, dùng lại `getBookings`, `changeBookingStatus` (`src/lib/bookings.ts`), `canTransition` (`src/lib/booking-status.ts`) và các component `BookingStatusBadge`, `BookingStatusTabs`, `BookingSummary`.
- Các tham số (hạn thanh toán 15 phút, hạn xác nhận 24 giờ, mức hoàn tiền…) đọc từ bảng `system_settings` qua `getSettings()`, không ghi cố định trong code.
