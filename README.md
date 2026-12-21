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
Yêu cầu: Git, Node.js bản LTS.

```bash
git clone https://github.com/thunguyen88241020361/gui-gam-project-ptudtmdt.git
cd gui-gam-project-ptudtmdt
npm install
cp .env.example .env      # điền DATABASE_URL, AUTH_SECRET, khóa VNPay sandbox
npx prisma generate
npx prisma migrate dev
npx prisma db seed
npm run dev               # mở http://localhost:3000
```

Tài khoản demo sau khi seed: `khachhang@demo.vn`, `doitac@demo.vn`, `admin@demo.vn`.

Không commit file `.env`.
