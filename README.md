# gui-gam-project-ptudtmdt

**Gửi Gắm** · sàn thương mại điện tử đặt dịch vụ chăm sóc người lớn tuổi tại nhà. Khách hàng tìm kiếm, so sánh giá giữa các đơn vị cung cấp, xem nhân viên chăm sóc và đánh giá, thêm vào giỏ, thanh toán qua VNPay và theo dõi lịch hẹn. Đơn vị cung cấp quản lý dịch vụ, nhân viên, lịch đặt và đối soát; admin duyệt đơn vị, quản lý hệ thống và thống kê.

Đồ án học phần Phát triển ứng dụng Web / Thương mại điện tử.

## Tài liệu
| Tài liệu | Nội dung |
|---|---|
| [`CLAUDE.md`](CLAUDE.md) | Bối cảnh dự án, phạm vi 30 trang, luồng nghiệp vụ, cách làm việc |
| [`docs/DESIGN.md`](docs/DESIGN.md) | Quy tắc thiết kế UI/UX (tone Calm Blue) |
| [`docs/gui-gam-design-guide.html`](docs/gui-gam-design-guide.html) | Hướng dẫn thiết kế bản trực quan |
| [`docs/DANH_SACH_TRANG.md`](docs/DANH_SACH_TRANG.md) | Danh sách 30 trang, URL, nội dung và mức ưu tiên |
| [`docs/spec-A-day-du/PROJECT_SPEC.md`](docs/spec-A-day-du/PROJECT_SPEC.md) | Đặc tả cơ sở dữ liệu (20 bảng) và quy tắc nghiệp vụ |
| [`docs/spec-A-day-du/ERD.dbml`](docs/spec-A-day-du/ERD.dbml) | Sơ đồ ERD (DBML, kèm ảnh và file draw.io) |
| [`docs/mock_data.json`](docs/mock_data.json) | Dữ liệu mẫu cho seed |
| Figma | https://www.figma.com/design/o3wgXdbbUehoM0Jx6kdky0 |

## Công nghệ
Next.js (App Router, TypeScript) · Tailwind CSS · lucide-react · PostgreSQL (Supabase) · Prisma · Auth.js · VNPay sandbox · Vercel.

## Cài đặt và chạy thử
Yêu cầu: Git, Node.js bản LTS (20 trở lên).

```bash
git clone https://github.com/thunguyen88241020361/gui-gam-project-ptudtmdt.git
cd gui-gam-project-ptudtmdt
npm install
cp .env.example .env      # rồi điền các biến bên dưới (chuỗi kết nối do trưởng nhóm gửi riêng)
npx prisma generate
npm run dev               # mở http://localhost:3000
```

Cả nhóm dùng **chung một database Supabase** đã có sẵn bảng và dữ liệu mẫu, nên thành viên chỉ cần các lệnh trên. Hai lệnh `npx prisma migrate deploy` và `npm run db:seed` **chỉ trưởng nhóm chạy** (xem mục *Database Supabase*), vì seed xóa toàn bộ dữ liệu của mọi người.

Nếu `npm install` báo script cài đặt bị chặn (npm 11), chạy `npm install-scripts approve` rồi `npm rebuild`.

### Biến môi trường (`.env`)
| Biến | Ý nghĩa |
|---|---|
| `DATABASE_URL` | Supabase **Transaction pooler** (cổng 6543), thêm `?pgbouncer=true&connection_limit=1` |
| `DIRECT_URL` | Supabase **Session pooler** (cổng 5432), Prisma dùng khi chạy migrate |
| `AUTH_SECRET` | Chuỗi ngẫu nhiên, mỗi người tự tạo bằng `npx auth secret` |
| `AUTH_URL` | `http://localhost:3000` khi chạy máy; **không đặt** trên Vercel |
| `NEXT_PUBLIC_SITE_URL` | `http://localhost:3000` khi chạy máy, `https://<tên-project>.vercel.app` trên Vercel |
| `VNP_TMN_CODE`, `VNP_HASH_SECRET`, `VNP_URL` | Khóa VNPay sandbox (gửi riêng, để trống thì dùng nút giả lập) |

Không commit file `.env`, không dán chuỗi kết nối hay khóa vào code, không gửi lên nhóm chat đông người.

### Database Supabase (trưởng nhóm làm một lần)
1. Tạo project Supabase, vùng **Singapore**. Vào **Settings → Data API**, **tắt Data API** (web dùng Prisma, không dùng API này; để bật thì người ngoài có thể đọc bảng qua REST).
2. Bấm **Connect**, lấy chuỗi Transaction pooler (6543) cho `DATABASE_URL` và Session pooler (5432) cho `DIRECT_URL`, dán vào `.env`.
3. Chạy `npx prisma migrate deploy` (tạo 20 bảng, gồm extension `btree_gist`, `pgcrypto`) rồi `npm run db:seed`.
4. Gửi 2 chuỗi kết nối cho từng thành viên qua tin nhắn riêng.

Lưu ý:
- Gói miễn phí **tạm dừng project sau 7 ngày** không dùng; mở dashboard Supabase để bật lại.
- Ngày giờ trong dữ liệu mẫu tính theo lúc chạy seed. **Chạy lại `npm run db:seed` vào sáng hôm thuyết trình** để có lịch hẹn sắp tới, flash sale và đơn chờ xác nhận còn mới.
- Sau khi bảo vệ xong, đổi mật khẩu database.

### Deploy lên Vercel
1. Import repo vào Vercel. **Settings → Git → Production Branch**: chọn nhánh chạy thật. **Settings → Functions → Region**: chọn **Singapore (sin1)** cho gần database.
2. Thêm biến môi trường: `DATABASE_URL`, `DIRECT_URL`, `AUTH_SECRET` (tạo khóa mới), `NEXT_PUBLIC_SITE_URL`, `VNP_TMN_CODE`, `VNP_HASH_SECRET`, `VNP_URL`. Không đặt `AUTH_URL`.
3. Deploy (lệnh build đã gồm `prisma generate`). Đổi `NEXT_PUBLIC_SITE_URL` thì phải Redeploy vì biến này được gắn lúc build.
4. Khai báo IPN URL với VNPay sandbox: `https://<tên-project>.vercel.app/api/vnpay/ipn`.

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
Kết quả thanh toán chỉ ghi nhận qua IPN `GET /api/vnpay/ipn` (máy chủ VNPay gọi về). VNPay không gọi được về `localhost`, nên có 3 trường hợp:

| Trường hợp | Khi bấm Thanh toán |
|---|---|
| Chạy máy, **chưa có** khóa VNPay | Đi thẳng tới trang kết quả, bấm **Giả lập thanh toán thành công / thất bại** |
| Chạy máy, **có** khóa VNPay | Mở trang VNPay sandbox thật, trả bằng thẻ test, quay về trang kết quả *Đang xác nhận thanh toán*. Nếu bản Vercel đang chạy cùng database thì IPN về Vercel và tải lại trang là thấy thành công; nếu không, bấm nút giả lập |
| Trên Vercel | VNPay gọi IPN, trang kết quả hiện thành công ngay |

Nút giả lập đi qua đúng hàm ghi nhận thanh toán của IPN và chỉ có khi chạy `npm run dev`, không có trên bản production.

### Lệnh hay dùng
| Lệnh | Việc |
|---|---|
| `npm run dev` | Chạy máy chủ phát triển |
| `npm run lint` | Kiểm tra kiểu TypeScript |
| `npm run build` | Build như trên Vercel |
| `npm run db:migrate` | Tạo migration mới sau khi sửa `prisma/schema.prisma` (chỉ trưởng nhóm) |
| `npm run db:seed` | Nạp lại dữ liệu mẫu |
| `npm run db:images` | Gán ảnh trong `public/images` vào database, không xóa dữ liệu (xem [cách đặt tên](public/images/README.md)); thêm `-- --thu` để chỉ xem trước |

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
  actions/             server actions (giỏ hàng, thanh toán, lịch đặt, tài khoản, đối tác, admin)
  components/          ui/, layout/, provider/, booking/, form/ (ActionForm, ConfirmAction), charts/, payout/
  lib/                 nghiệp vụ dùng chung: giá, lịch rảnh, trạng thái, VNPay, cài đặt hệ thống
  proxy.ts             chặn truy cập theo vai trò
```

- **Trang tĩnh** (giới thiệu, hỏi đáp, cẩm nang, chính sách…) đã có URL và layout; sửa nội dung ở `src/app/(site)/<url>/page.tsx`, ví dụ `src/app/(site)/hoi-dap/page.tsx`.
- **Khu vực đối tác** (08.2–08.6) và **admin** (07.1–07.8) đã có đủ chức năng. Form quản lý dùng `ActionForm` / `ConfirmAction` (`src/components/form/ActionForm.tsx`); server action ở `src/app/actions/provider.ts` và `src/app/actions/admin.ts`, luôn kiểm tra quyền bằng `getProviderOrNull()` / `getAdminOrNull()`.
- **Kỳ đối soát** được lập tự động khi mở trang đối soát (`generatePayouts()` trong `src/lib/payouts.ts`, PROJECT_SPEC 7.11). **Hoàn tiền** do admin ghi nhận ở trang chi tiết đơn (`recordRefund()` trong `src/lib/refund.ts`).
- Lịch đặt mẫu ở trạng thái *Chờ xác nhận* tự chuyển *Bị từ chối* khi quá 24 giờ kể từ lúc thanh toán; muốn thử nút xác nhận của đối tác thì tạo đơn mới bằng tài khoản khách rồi thanh toán.
- Các tham số (hạn thanh toán 15 phút, hạn xác nhận 24 giờ, mức hoàn tiền…) đọc từ bảng `system_settings` qua `getSettings()`, không ghi cố định trong code.
