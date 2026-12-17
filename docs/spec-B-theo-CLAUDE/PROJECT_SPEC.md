# PROJECT_SPEC — Gửi Gắm (bản B: phạm vi theo CLAUDE.md)

Tài liệu đặc tả cơ sở dữ liệu và quy tắc nghiệp vụ của website **Gửi Gắm**, sàn thương mại điện tử trung gian kết nối khách hàng với các đơn vị cung cấp dịch vụ chăm sóc người cao tuổi tại nhà. Bản này bám theo phạm vi, vai trò, trạng thái đơn và luồng nghiệp vụ trong `CLAUDE.md`, bổ sung phần hoa hồng và đối soát đã thống nhất.

Phiên bản 1.0 · 17/12/2026

Tài liệu liên quan:
- `ERD-tong-quan.png`, `ERD-chi-tiet.png`: ảnh sơ đồ ERD (mục 9).
- `ERD.drawio`: sơ đồ ERD, gồm trang *Tổng quan* (khóa chính, khóa ngoại) và trang *Chi tiết* (đủ cột).
- `ERD.dbml`: định nghĩa ERD dạng DBML. Bản trực tuyến: https://dbdiagram.io/d/ERD_GuiGam_B-6b23aad5571207135aa98e5a

---

## 1. Phạm vi và giả định thiết kế

| # | Nội dung |
|---|---|
| 1 | Phạm vi gồm 21 trang như `CLAUDE.md`. Không có giỏ hàng: mỗi lần đặt tạo **một lịch đặt** (`bookings`) gồm một gói dịch vụ, một nhân viên, một khung thời gian. |
| 2 | Khách hàng **chọn nhân viên** khi đặt, hoặc để đơn vị phân công. Đơn vị **bắt buộc chọn nhân viên trước khi xác nhận** và là bên bấm "Đánh dấu hoàn thành". |
| 3 | **Một trang đăng nhập chung** cho ba vai trò, tự chuyển hướng theo vai trò. Đăng ký tách riêng cho khách hàng và đơn vị. Tài khoản admin tạo sẵn bằng dữ liệu khởi tạo. |
| 4 | Thanh toán **mô phỏng**: khách bấm "Thanh toán" thì lịch đặt được ghi nhận đã thanh toán, không tích hợp cổng thanh toán. |
| 5 | Hoa hồng **10% toàn sàn** trên giá trị dịch vụ, trừ vào phần đơn vị nhận. Quy tắc hoa hồng được tham số hóa (mục 5E). Sàn **đối soát và chi trả cho đơn vị vào Thứ Hai hằng tuần** (mục 7.8). |
| 6 | Địa chỉ lưu theo bảng đơn vị hành chính dạng cây, hỗ trợ cả cơ cấu **ba cấp** (Tỉnh – Quận/Huyện – Phường/Xã) và **hai cấp** (Tỉnh – Phường/Xã, áp dụng từ 01/07/2025). Dữ liệu khởi tạo theo cơ cấu hai cấp. |
| 7 | Công nghệ: Next.js (App Router, TypeScript) + Tailwind CSS; PostgreSQL (Neon); Prisma ORM; đăng nhập email + mật khẩu (bcrypt); triển khai trên Vercel. |

---

## 2. Quy ước đặt tên

| Thứ | Quy ước | Ví dụ |
|---|---|---|
| Tên bảng | tiếng Anh, `snake_case`, số nhiều | `bookings` |
| Tên cột trong database | `snake_case` | `total_amount` |
| Tên trong code TypeScript/Prisma | `camelCase`, ánh xạ sang cột bằng `@map` | `totalAmount` ↔ `total_amount` |
| Model Prisma | `PascalCase` số ít, đúng tên trong `CLAUDE.md` | `User`, `Provider`, `ServiceCategory`, `Service`, `Caregiver`, `Booking`, `Review` |
| Khóa chính | `id` kiểu `uuid`, tự sinh | |
| Khóa ngoại | `<tên bảng số ít>_id` | `provider_id` |
| Thời gian | `timestamptz` (lưu giờ UTC, hiển thị theo `Asia/Ho_Chi_Minh`), tên đuôi `_at` | `created_at` |
| Tiền | số nguyên **VND** (`integer`), tên đuôi `_amount` hoặc `price` | `total_amount = 1250000` |
| Cờ đúng/sai | tiền tố `is_` / `has_` | `is_active` |
| Giá trị cố định (vai trò, trạng thái, loại) | `varchar` + `CHECK`, viết **HOA**, **không dùng enum PostgreSQL** | `role IN ('CUSTOMER','PROVIDER','ADMIN')` |

Mọi bảng chính đều có `created_at`, `updated_at`. Bảng nhật ký chỉ cần `created_at`.

---

## 3. Vai trò và quyền

| Vai trò | `users.role` | Được làm |
|---|---|---|
| Khách vãng lai | (chưa đăng nhập) | Xem trang chủ, tìm kiếm, lọc, so sánh, xem chi tiết đơn vị/nhân viên/đánh giá. Không đặt lịch, **không thấy SĐT nhân viên**. |
| Khách hàng | `CUSTOMER` | Như trên, cộng: đặt lịch, thanh toán (mô phỏng), xem lịch hẹn, xem chi tiết và hủy lịch hẹn, đánh giá. |
| Đơn vị cung cấp | `PROVIDER` | Đăng ký và chờ duyệt; quản lý hồ sơ đơn vị và tài khoản nhận tiền, dịch vụ & bảng giá, nhân viên + lịch rảnh; quản lý lịch đặt (xác nhận, từ chối, chọn nhân viên, đánh dấu hoàn thành); xem các kỳ đối soát. Trước khi được duyệt chỉ xem được trạng thái "Đang chờ duyệt". |
| Admin | `ADMIN` | Duyệt đơn vị, quản lý đơn vị (xem, khóa, mở khóa), quản lý khách hàng (xem, khóa); đối soát và xác nhận chi trả cho đơn vị. |

Quy tắc bảo mật:
- Mật khẩu được băm bằng bcrypt. Phiên đăng nhập lưu trong cookie HttpOnly.
- **Mọi API đều kiểm tra quyền ở server.** Đơn vị chỉ đọc/sửa được dữ liệu có `provider_id` của mình. Khách chỉ đọc/sửa được dữ liệu có `customer_id` của mình. Người dùng không truy cập được trang của vai trò khác.
- Tài khoản `LOCKED` không đăng nhập được. Đơn vị chưa `APPROVED` hoặc có tài khoản bị khóa không hiện trên sàn.
- Chuỗi kết nối cơ sở dữ liệu và khóa bí mật chỉ lưu trong biến môi trường, không đưa vào mã nguồn.

---

## 4. Danh sách bảng (15 bảng, 5 nhóm)

| Nhóm | Bảng |
|---|---|
| A. Tài khoản & địa chỉ | `users`, `administrative_units` |
| B. Đơn vị & dịch vụ | `providers`, `provider_service_areas`, `service_categories`, `services` |
| C. Nhân viên chăm sóc | `caregivers`, `caregiver_services`, `caregiver_weekly_availability` |
| D. Đặt lịch & đánh giá | `bookings`, `booking_status_history`, `reviews` |
| E. Hoa hồng, đối soát, cấu hình | `commission_rules`, `provider_payouts`, `system_settings` |

### Ánh xạ trang – bảng dữ liệu

| Trang (theo `CLAUDE.md`) | Bảng dữ liệu |
|---|---|
| 01 Trang chủ, 02 Kết quả tìm kiếm | `providers`, `services`, `service_categories`, `provider_service_areas`, `caregivers`, `caregiver_weekly_availability` (mục 7.1) |
| 03 So sánh giá | `providers`, `services` (mục 7.2) |
| 04 Chi tiết nhà cung cấp (+ hồ sơ nhân viên) | `providers`, `services`, `caregivers`, `reviews` |
| 09 Đăng nhập, 10a Đăng ký khách, 10b Đăng ký đơn vị | `users`, `providers` |
| 05 Đặt lịch, 17 Thanh toán (mô phỏng), 12 Đặt lịch thành công | `bookings` (mục 7.3–7.5) |
| 06 Lịch hẹn của tôi, 18 Chi tiết lịch hẹn (hủy), 13 Popup đánh giá | `bookings`, `booking_status_history`, `reviews` |
| 08.2 Hồ sơ đơn vị | `providers`, `provider_service_areas` |
| 08.3 Dịch vụ & bảng giá | `services` |
| 08.4 Nhân viên chăm sóc | `caregivers`, `caregiver_services`, `caregiver_weekly_availability` |
| 08.5 Quản lý lịch đặt | `bookings`, `booking_status_history` |
| 07.2 Duyệt đối tác, 07.3 Quản lý đối tác, 07.4 Quản lý khách hàng | `providers`, `users` |
| Đối soát (admin và đơn vị) | `provider_payouts`, `bookings.payout_id`, `commission_rules` |

---

## 5. Chi tiết từng bảng

Ký hiệu: **PK** khóa chính · **FK** khóa ngoại · **UQ** không trùng · **NN** bắt buộc · `?` được để trống.

### A. Tài khoản & địa chỉ

#### `users`: tài khoản của cả 3 vai trò
| Cột | Kiểu | Ràng buộc | Ghi chú |
|---|---|---|---|
| id | uuid | PK | |
| email | varchar(255) | UQ, NN | lưu chữ thường |
| password_hash | text | NN | bcrypt |
| full_name | varchar(120) | NN | |
| phone | varchar(20) | ? | |
| avatar_url | text | ? | |
| role | varchar(20) | NN, CHECK | `CUSTOMER` · `PROVIDER` · `ADMIN` |
| status | varchar(20) | NN, CHECK, mặc định `ACTIVE` | `ACTIVE` · `LOCKED` |
| locked_reason | text | ? | |
| created_at, updated_at | timestamptz | NN | |

#### `administrative_units`: đơn vị hành chính (dạng cây)
| Cột | Kiểu | Ràng buộc | Ghi chú |
|---|---|---|---|
| code | varchar(10) | PK | mã đơn vị hành chính |
| name | varchar(100) | NN | |
| level | varchar(20) | NN, CHECK | `PROVINCE` (tỉnh/thành phố) · `DISTRICT` (quận/huyện) · `WARD` (phường/xã) |
| parent_code | varchar(10) | FK → administrative_units, ? | đơn vị cấp trên; trống với cấp tỉnh |

Bảng hỗ trợ cả cơ cấu **ba cấp** (Tỉnh → Quận/Huyện → Phường/Xã) và **hai cấp** (Tỉnh → Phường/Xã, phường/xã trỏ thẳng lên tỉnh). Dữ liệu khởi tạo theo cơ cấu hai cấp (mục 8).

### B. Đơn vị & dịch vụ

#### `providers`: đơn vị cung cấp dịch vụ (bên thứ 3)
| Cột | Kiểu | Ràng buộc | Ghi chú |
|---|---|---|---|
| id | uuid | PK | |
| owner_user_id | uuid | FK → users, UQ, NN | tài khoản role `PROVIDER` |
| name | varchar(150) | NN | |
| slug | varchar(170) | UQ | chuỗi không dấu dùng trên URL |
| logo_url, cover_image_url | text | ? | |
| description | text | ? | |
| phone, email | varchar | ? | liên hệ đơn vị |
| head_office_address | varchar(255) | ? | |
| province_code | varchar(10) | FK → administrative_units, ? | tỉnh/thành phố đặt trụ sở |
| cancellation_policy | text | ? | chính sách hủy, hiển thị ở trang chi tiết và so sánh |
| has_insurance | boolean | mặc định false | so sánh: bảo hiểm |
| bank_name | varchar(100) | ? | ngân hàng nhận tiền đối soát |
| bank_account_number | varchar(30) | ? | |
| bank_account_name | varchar(120) | ? | |
| status | varchar(20) | NN, CHECK, mặc định `PENDING` | `PENDING` · `APPROVED` · `REJECTED` |
| rejection_reason | text | ? | |
| approved_at | timestamptz | ? | |
| approved_by | uuid | FK → users, ? | admin duyệt |
| rating_avg | numeric(2,1) | mặc định 0 | điểm trung bình, cập nhật khi có đánh giá |
| rating_count | int | mặc định 0 | |
| completed_booking_count | int | mặc định 0 | dùng cho sắp xếp "phổ biến" |
| created_at, updated_at | | | |

Khóa/mở khóa đơn vị thực hiện qua `users.status` của tài khoản chủ.

#### `provider_service_areas`: khu vực đơn vị phục vụ
| Cột | Kiểu | Ràng buộc | Ghi chú |
|---|---|---|---|
| id | uuid | PK | |
| provider_id | uuid | FK → providers, NN | |
| area_code | varchar(10) | FK → administrative_units, NN | đơn vị phục vụ, ở cấp bất kỳ: tỉnh = cả tỉnh, quận/huyện = cả quận/huyện, phường/xã = riêng phường/xã đó |
| | | UQ (provider_id, area_code) | |

#### `service_categories`: loại dịch vụ (nạp sẵn bằng dữ liệu khởi tạo)
| Cột | Kiểu | Ràng buộc | Ghi chú |
|---|---|---|---|
| id | uuid | PK | |
| name | varchar(100) | NN | |
| slug | varchar(120) | UQ | |
| description | text | ? | |
| icon_url | text | ? | |
| sort_order | int | mặc định 0 | |
| is_active | boolean | mặc định true | |
| created_at, updated_at | | | |

#### `services`: gói dịch vụ
| Cột | Kiểu | Ràng buộc | Ghi chú |
|---|---|---|---|
| id | uuid | PK | |
| provider_id | uuid | FK → providers, NN | |
| category_id | uuid | FK → service_categories, NN | |
| name | varchar(150) | NN | |
| description | text | ? | |
| image_url | text | ? | |
| included_features | text[] | mặc định rỗng | "Hỗ trợ tắm gội", "Nấu ăn"… để so sánh ✓/✗ |
| pricing_unit | varchar(20) | NN, CHECK | `HOUR` (giờ) · `SESSION` (buổi) · `VISIT` (lượt) · `MONTH` (tháng) |
| price | int | NN, ≥ 0 | giá mỗi đơn vị tính |
| duration_minutes | int | ? | bắt buộc với `SESSION` và `VISIT`: thời lượng 1 buổi/lượt |
| min_quantity | smallint | NN, mặc định 1 | số đơn vị tối thiểu mỗi lần đặt (ví dụ tối thiểu 2 giờ) |
| max_quantity | smallint | ? | số đơn vị tối đa mỗi lần đặt |
| status | varchar(20) | NN, CHECK, mặc định `ACTIVE` | `ACTIVE` · `HIDDEN` |
| created_at, updated_at | | | |

### C. Nhân viên chăm sóc

#### `caregivers`
| Cột | Kiểu | Ràng buộc | Ghi chú |
|---|---|---|---|
| id | uuid | PK | |
| provider_id | uuid | FK → providers, NN | |
| full_name | varchar(120) | NN | |
| avatar_url | text | ? | |
| gender | varchar(10) | NN, CHECK | `MALE` · `FEMALE` · `OTHER` |
| birth_year | smallint | ? | |
| years_experience | smallint | NN, mặc định 0 | |
| bio | text | ? | |
| skills | text[] | mặc định rỗng | |
| certificates | text[] | mặc định rỗng | tên các chứng chỉ |
| phone | varchar(20) | ? | **chỉ hiện** cho khách có lịch đặt đã xác nhận với nhân viên này |
| status | varchar(20) | NN, CHECK, mặc định `ACTIVE` | `ACTIVE` · `INACTIVE` |
| rating_avg | numeric(2,1) | mặc định 0 | |
| rating_count | int | mặc định 0 | |
| created_at, updated_at | | | |

#### `caregiver_services`: nhân viên làm được gói nào (bảng nối nhiều–nhiều)
| Cột | Kiểu | Ràng buộc |
|---|---|---|
| caregiver_id | uuid | FK → caregivers, PK (ghép) |
| service_id | uuid | FK → services, PK (ghép) |

#### `caregiver_weekly_availability`: khung giờ rảnh lặp lại hằng tuần
| Cột | Kiểu | Ràng buộc | Ghi chú |
|---|---|---|---|
| id | uuid | PK | |
| caregiver_id | uuid | FK → caregivers, NN | |
| weekday | smallint | NN, CHECK 0–6 | 0 = Chủ nhật, 1 = Thứ hai… |
| start_time | time | NN | giờ Việt Nam |
| end_time | time | NN, > start_time | |

### D. Đặt lịch & đánh giá

#### `bookings`: lịch đặt
| Cột | Kiểu | Ràng buộc | Ghi chú |
|---|---|---|---|
| id | uuid | PK | |
| booking_code | varchar(20) | UQ, NN | ví dụ `GG261217-A7K2` |
| customer_id | uuid | FK → users, NN | |
| provider_id | uuid | FK → providers, NN | |
| service_id | uuid | FK → services, NN | |
| caregiver_id | uuid | FK → caregivers, ? | khách chọn, hoặc đơn vị chọn trước khi xác nhận |
| **Dịch vụ (bản sao lúc đặt)** | | | |
| service_name | varchar(150) | NN | |
| pricing_unit | varchar(20) | NN | |
| unit_price | int | NN | |
| quantity | smallint | NN | số giờ / buổi / lượt / tháng (mục 7.3) |
| total_amount | int | NN | `unit_price × quantity` |
| **Thời gian** | | | |
| start_at | timestamptz | NN | |
| end_at | timestamptz | NN, > start_at | |
| blocked_until | timestamptz | NN, ≥ end_at | `end_at + booking.buffer_minutes` |
| time_range | tstzrange | cột tự sinh từ `[start_at, blocked_until)` | |
| **Người được chăm sóc** | | | |
| recipient_name | varchar(120) | NN | |
| recipient_birth_year | smallint | ? | |
| recipient_gender | varchar(10) | ? | |
| recipient_mobility_level | varchar(20) | ? | `INDEPENDENT` · `ASSISTED` · `BEDRIDDEN` |
| recipient_medical_notes | text | ? | bệnh nền, lưu ý |
| **Địa chỉ chăm sóc** | | | |
| province_code | varchar(10) | FK → administrative_units, NN | |
| district_code | varchar(10) | FK → administrative_units, ? | trống với cơ cấu hai cấp |
| ward_code | varchar(10) | FK → administrative_units, NN | |
| street_address | varchar(255) | NN | |
| full_address | text | NN | chuỗi đầy đủ để hiển thị |
| **Liên hệ** | | | |
| contact_name | varchar(120) | NN | |
| contact_phone | varchar(20) | NN | |
| customer_note | text | ? | |
| **Trạng thái** | | | |
| status | varchar(20) | NN, CHECK, mặc định `PENDING` | `PENDING` · `CONFIRMED` · `COMPLETED` · `REJECTED` · `CANCELLED` (mục 7.5) |
| payment_status | varchar(20) | NN, CHECK, mặc định `PAID` | `PAID` · `REFUNDED` |
| paid_at | timestamptz | NN | |
| refunded_at | timestamptz | ? | |
| **Hoa hồng (bản sao lúc đặt)** | | | |
| commission_rule_id | uuid | FK → commission_rules, ? | |
| commission_type | varchar(20) | NN | `PERCENT` · `FIXED` |
| commission_value | numeric(12,2) | NN | |
| commission_amount | int | NN | |
| provider_payout_amount | int | NN | đơn vị thực nhận |
| payout_id | uuid | FK → provider_payouts, ? | kỳ đối soát chứa lịch đặt này |
| **Theo dõi** | | | |
| confirmed_at, completed_at, cancelled_at | timestamptz | ? | |
| cancel_reason, reject_reason | text | ? | |
| created_at, updated_at | | | |

Ràng buộc chống trùng lịch, khai báo bằng SQL trong migration:
```sql
CREATE EXTENSION IF NOT EXISTS btree_gist;
ALTER TABLE bookings ADD CONSTRAINT no_caregiver_overlap
  EXCLUDE USING gist (caregiver_id WITH =, time_range WITH &&)
  WHERE (status NOT IN ('CANCELLED','REJECTED') AND caregiver_id IS NOT NULL);
```
Ràng buộc này bảo đảm ở mức cơ sở dữ liệu rằng một nhân viên không có hai lịch đặt còn hiệu lực có khung thời gian giao nhau, kể cả khi các yêu cầu đặt lịch diễn ra đồng thời.

#### `booking_status_history`: nhật ký đổi trạng thái lịch đặt
| Cột | Kiểu | Ràng buộc | Ghi chú |
|---|---|---|---|
| id | uuid | PK | |
| booking_id | uuid | FK → bookings, NN | |
| from_status | varchar(20) | ? | |
| to_status | varchar(20) | NN | |
| changed_by | uuid | FK → users, ? | trống = hệ thống tự đổi |
| note | text | ? | |
| created_at | timestamptz | NN | |

#### `reviews`: đánh giá (1 lịch đặt – 1 đánh giá)
| Cột | Kiểu | Ràng buộc | Ghi chú |
|---|---|---|---|
| id | uuid | PK | |
| booking_id | uuid | FK → bookings, UQ, NN | |
| customer_id | uuid | FK → users, NN | |
| provider_id | uuid | FK → providers, NN | |
| caregiver_id | uuid | FK → caregivers, ? | |
| provider_rating | smallint | NN, CHECK 1–5 | điểm cho đơn vị |
| provider_comment | text | ? | |
| caregiver_rating | smallint | ? , CHECK 1–5 | điểm cho nhân viên; bắt buộc khi có `caregiver_id` |
| caregiver_comment | text | ? | |
| is_hidden | boolean | mặc định false | admin ẩn đánh giá vi phạm |
| created_at, updated_at | | | |

### E. Hoa hồng, đối soát, cấu hình

#### `commission_rules`: quy tắc hoa hồng
| Cột | Kiểu | Ràng buộc | Ghi chú |
|---|---|---|---|
| id | uuid | PK | |
| name | varchar(100) | NN | |
| provider_id | uuid | FK → providers, ? | |
| category_id | uuid | FK → service_categories, ? | cả hai trống = toàn sàn |
| calc_type | varchar(20) | NN, CHECK | `PERCENT` (theo %) · `FIXED` (số tiền cố định mỗi lịch đặt) |
| rate_value | numeric(12,2) | NN, ≥ 0 | `PERCENT`: 10 nghĩa là 10% · `FIXED`: số VND |
| effective_from | timestamptz | NN | |
| effective_to | timestamptz | ? | trống = không hết hạn |
| is_active | boolean | mặc định true | |
| created_at, updated_at | | | |

Dữ liệu mặc định: 1 dòng toàn sàn, `PERCENT`, 10.

#### `provider_payouts`: kỳ đối soát và chi trả cho đơn vị
| Cột | Kiểu | Ràng buộc | Ghi chú |
|---|---|---|---|
| id | uuid | PK | |
| provider_id | uuid | FK → providers, NN | |
| period_start | date | NN | ngày đầu kỳ (giờ Việt Nam) |
| period_end | date | NN, ≥ period_start | ngày cuối kỳ |
| booking_count | int | NN | số lịch đặt trong kỳ |
| gross_amount | int | NN | tổng `total_amount` |
| commission_amount | int | NN | tổng hoa hồng sàn |
| payout_amount | int | NN | tổng `provider_payout_amount`, số tiền chuyển cho đơn vị |
| status | varchar(20) | NN, CHECK, mặc định `PENDING` | `PENDING` (chờ chuyển) · `PAID` (đã chuyển) |
| paid_at | timestamptz | ? | |
| paid_by | uuid | FK → users, ? | admin xác nhận đã chuyển |
| transfer_reference | varchar(100) | ? | mã giao dịch chuyển khoản |
| created_at, updated_at | | | |
| | | UQ (provider_id, period_start) | mỗi đơn vị 1 kỳ đối soát cho mỗi chu kỳ |

#### `system_settings`: cấu hình dạng khóa–giá trị
| Cột | Kiểu | Ràng buộc | Ghi chú |
|---|---|---|---|
| key | varchar(100) | PK | |
| value | jsonb | NN | |
| description | text | ? | |
| updated_at | timestamptz | NN | |

---

## 6. Cấu hình mặc định (`system_settings`)

Mã nguồn đọc các tham số dưới đây từ bảng cấu hình, không ghi cố định.

| key | Mặc định | Ý nghĩa |
|---|---|---|
| `booking.min_lead_hours` | 12 | Lịch phải bắt đầu sau thời điểm đặt ít nhất bao nhiêu giờ |
| `booking.max_advance_days` | 90 | Đặt trước tối đa bao nhiêu ngày |
| `booking.buffer_minutes` | 30 | Khoảng nghỉ/di chuyển bắt buộc giữa 2 lịch của 1 nhân viên |
| `booking.provider_confirm_hours` | 24 | Đơn vị phải xác nhận trong bao lâu, quá hạn thì lịch tự chuyển `REJECTED` |
| `cancel.free_cancel_hours` | 24 | Khách được hủy khi còn ít nhất bao nhiêu giờ trước giờ bắt đầu |
| `compare.max_items` | 3 | Số đơn vị so sánh tối đa |
| `booking.code_prefix` | "GG" | Tiền tố mã lịch đặt |
| `payout.cycle` | "WEEKLY" | Chu kỳ đối soát: `WEEKLY` · `MONTHLY` |
| `payout.weekday` | 1 | Ngày đối soát trong tuần (1 = Thứ Hai) |

---

## 7. Quy tắc nghiệp vụ

### 7.1. Tìm kiếm, lọc, sắp xếp (trang 01, 02)

Một đơn vị **được hiện** khi `providers.status = 'APPROVED'`, tài khoản chủ không bị `LOCKED`, và có ít nhất 1 gói `ACTIVE` thuộc loại dịch vụ đang `is_active`.

| # | Bộ lọc | Điều kiện |
|---|---|---|
| 1 | Từ khóa | tên đơn vị, tên gói hoặc tên loại dịch vụ chứa từ khóa (không phân biệt hoa thường, không dấu) |
| 2 | Khu vực | khách chọn đơn vị hành chính X (cấp bất kỳ); đơn vị khớp khi có dòng `provider_service_areas` với `area_code` = X, hoặc là đơn vị cấp trên của X, hoặc là đơn vị cấp dưới của X |
| 3 | Loại dịch vụ | có gói `ACTIVE` thuộc loại chọn |
| 4 | Ngày giờ | có ít nhất 1 nhân viên rảnh khung giờ đó (mục 7.4, bước 2–3) |
| 5 | Khoảng giá | giá thấp nhất của các gói phù hợp nằm trong [min, max] |
| 6 | Số sao | `providers.rating_avg ≥` mức chọn |
| 7 | Giới tính nhân viên | có nhân viên `ACTIVE` đúng giới tính, làm được gói phù hợp |
| 8 | Kinh nghiệm nhân viên | có nhân viên `years_experience ≥` mức chọn |

Sắp xếp: đánh giá cao nhất (mặc định) · giá tăng dần · giá giảm dần · phổ biến (`completed_booking_count`).

### 7.2. So sánh giá (trang 03)
- Chọn **2 đến `compare.max_items`** đơn vị, bắt buộc **cùng một loại dịch vụ**. Danh sách so sánh lưu ở trình duyệt.
- Các dòng so sánh: giá theo giờ · giá theo buổi/lượt · gói tháng · dịch vụ kèm (`included_features`, hiện ✓/✗) · chính sách hủy · bảo hiểm · điểm sao + số đánh giá.
- Đơn vị có giá theo giờ thấp nhất được **tô xanh**. Bằng nhau thì tô cả hai.

### 7.3. Cách tính tiền

| pricing_unit | quantity | Khoảng thời gian giữ lịch nhân viên |
|---|---|---|
| `HOUR` | số giờ, trong [`min_quantity`, `max_quantity`] | `start_at` → `start_at + quantity giờ` |
| `SESSION`, `VISIT` | 1 | `start_at` → `start_at + duration_minutes` |
| `MONTH` | số tháng | `start_at` → `start_at + quantity tháng` (nhân viên chăm sóc liên tục trong thời gian này) |

```
total_amount           = unit_price × quantity
commission_amount      = floor(total_amount × rate_value / 100)    (PERCENT)
                       = min(rate_value, total_amount)             (FIXED)
provider_payout_amount = total_amount − commission_amount
```
- Quy tắc hoa hồng: chọn quy tắc đang hiệu lực, **cụ thể nhất** thắng: đơn vị + loại dịch vụ → chỉ đơn vị → chỉ loại dịch vụ → toàn sàn.
- Ví dụ: 4 giờ × 100.000đ = 400.000đ → hoa hồng 40.000đ, đơn vị nhận 360.000đ.
- Mọi số tiền là số nguyên VND, làm tròn xuống. Server tính lại toàn bộ khi tạo lịch đặt, không tin số tiền trình duyệt gửi lên.

### 7.4. Chặn trùng lịch
Khi khách đặt lịch và khi đơn vị chọn nhân viên, server kiểm tra theo thứ tự:
1. **Thời gian hợp lệ:** `start_at` ≥ hiện tại + `booking.min_lead_hours` và ≤ hiện tại + `booking.max_advance_days`.
2. **Nhân viên hợp lệ** (nếu đã chọn): thuộc đúng đơn vị, `ACTIVE`, có trong `caregiver_services` của gói. Với `HOUR`, `SESSION`, `VISIT`: khung giờ nằm trọn trong một khung `caregiver_weekly_availability` của thứ đó (giờ Việt Nam). Với `MONTH`: không áp dụng lịch rảnh hằng tuần.
3. **Không trùng lịch khác:** không giao với lịch đặt còn hiệu lực nào của nhân viên đó, tính cả `buffer_minutes`. Tầng ứng dụng kiểm tra trước để trả thông báo lỗi rõ ràng. **Exclusion constraint** (mục 5D) là lớp bảo vệ cuối cùng trước các yêu cầu đặt lịch đồng thời.
4. Lịch đặt **chưa chọn nhân viên** thì bỏ qua bước 2–3 lúc đặt. Đơn vị chọn nhân viên trước khi xác nhận, lúc đó chạy lại bước 2–3.

### 7.5. Trạng thái lịch đặt và thanh toán mô phỏng

| Giá trị | Nghĩa |
|---|---|
| `PENDING` | Chờ đơn vị xác nhận |
| `CONFIRMED` | Đã xác nhận, đã có nhân viên |
| `COMPLETED` | Hoàn thành |
| `REJECTED` | Đơn vị từ chối hoặc quá hạn xác nhận |
| `CANCELLED` | Khách hủy |

```
(trang 17: bấm "Thanh toán") ──▶ PENDING ──(đơn vị chọn nhân viên + xác nhận)──▶ CONFIRMED ──(đơn vị bấm "Đánh dấu hoàn thành")──▶ COMPLETED
                                    │                                                │
                                    └─(từ chối / quá hạn)─▶ REJECTED                  └─(khách hủy)─▶ CANCELLED
                                    └─(khách hủy)─▶ CANCELLED
```
- **Thanh toán mô phỏng:** lịch đặt được tạo khi khách bấm "Thanh toán" ở trang 17, với `payment_status = 'PAID'`, `paid_at` = thời điểm bấm.
- **Hủy:** khách được hủy khi lịch ở `PENDING` hoặc `CONFIRMED` và còn ít nhất `cancel.free_cancel_hours` giờ trước `start_at`.
- **Hoàn tiền:** khi lịch chuyển `REJECTED` hoặc `CANCELLED`, `payment_status` chuyển `REFUNDED` (mô phỏng, hoàn 100%).
- Đơn vị chỉ bấm hoàn thành được sau `end_at`. Khi `COMPLETED`: tăng `providers.completed_booking_count`.
- Mỗi lần đổi trạng thái ghi 1 dòng `booking_status_history`.

### 7.6. Đánh giá
- Chỉ lịch đặt `COMPLETED` mới được đánh giá, mỗi lịch đặt 1 lần, do chính khách đã đặt.
- Một đánh giá gồm sao 1–5 + nhận xét cho **cả đơn vị và nhân viên**.
- Lưu đánh giá xong thì tính lại `rating_avg`, `rating_count` của đơn vị và nhân viên. Điểm trung bình hiển thị ở trang tìm kiếm, chi tiết, so sánh.

### 7.7. Đăng nhập và điều hướng
- Đăng nhập chung một trang. Sau khi đăng nhập: `CUSTOMER` về trang chủ, `PROVIDER` về 08.5 Quản lý lịch đặt, `ADMIN` về 07.2 Duyệt đối tác.
- Đơn vị `PENDING` hoặc `REJECTED` đăng nhập chỉ thấy trạng thái hồ sơ.

### 7.8. Ghi nhận hoa hồng và đối soát
- Tiền khách thanh toán chuyển về sàn. Sàn tạm giữ cho đến khi lịch đặt hoàn thành.
- Hoa hồng chỉ được tính là doanh thu của sàn khi lịch đặt chuyển `COMPLETED`. Lịch bị hủy hoặc từ chối được hoàn tiền và không phát sinh hoa hồng.
- **Kỳ đối soát:** theo `payout.cycle` và `payout.weekday`. Mặc định mỗi Thứ Hai, hệ thống lập kỳ đối soát cho tuần trước (Thứ Hai 00:00 đến Chủ nhật 23:59 giờ Việt Nam):
  - gom các lịch đặt `COMPLETED` có `completed_at` trong kỳ và chưa có `payout_id`;
  - tạo 1 dòng `provider_payouts` cho mỗi đơn vị có lịch đặt, gán `payout_id` cho các lịch đặt đó.
- Kỳ đối soát được lập khi admin mở trang đối soát từ ngày đối soát trở đi, không phụ thuộc tác vụ chạy định kỳ.
- **Chi trả:** admin chuyển khoản cho đơn vị ngoài hệ thống theo thông tin `bank_*`, sau đó cập nhật `status = 'PAID'`, `paid_at`, `transfer_reference`. Đơn vị xem được các kỳ đối soát của mình.

---

## 8. Địa chỉ và dữ liệu khởi tạo
- Nguồn dữ liệu địa chỉ: API công khai về đơn vị hành chính Việt Nam theo cơ cấu hai cấp, nạp **một lần** vào `administrative_units` bằng script khởi tạo dữ liệu (seed).
- Mỗi lần chỉ nạp **một bộ dữ liệu** (hai cấp hoặc ba cấp) để một địa chỉ chỉ có một cách ghi. Chuyển sang bộ ba cấp chỉ cần nạp lại dữ liệu, không thay đổi cấu trúc bảng.
- Ô địa chỉ: chọn Tỉnh → (Quận/Huyện, nếu bộ dữ liệu có cấp này) → Phường/Xã → nhập số nhà, đường.
- Dữ liệu mẫu: khoảng 10 đơn vị ở TP.HCM, 40–50 nhân viên, nhiều lịch đặt và đánh giá; tài khoản demo `khachhang@demo.vn`, `doitac@demo.vn`, `admin@demo.vn`; loại dịch vụ và quy tắc hoa hồng mặc định nạp sẵn.

---

## 9. Sơ đồ ERD

**Tổng quan** (khóa chính, khóa ngoại):

![Sơ đồ ERD Gửi Gắm – bản B – tổng quan](ERD-tong-quan.png)

**Chi tiết** (đủ cột):

![Sơ đồ ERD Gửi Gắm – bản B – chi tiết](ERD-chi-tiet.png)

Ký hiệu: PK là khóa chính, FK là khóa ngoại. Đầu nối dạng chân gà là phía "nhiều", gạch đơn là "bắt buộc một", vòng tròn là "có thể không có".
Tệp nguồn của sơ đồ: `ERD.drawio` (trang *Tổng quan* và trang *Chi tiết*), `ERD.dbml`.

---

## 10. Giới hạn của phiên bản 1.0 và hướng phát triển

| Nội dung | Phiên bản 1.0 | Hướng phát triển |
|---|---|---|
| Thanh toán | Mô phỏng | Tích hợp cổng thanh toán (VNPay, ZaloPay, MoMo) |
| Đặt lịch | Mỗi lần đặt 1 gói, 1 khung thời gian | Giỏ hàng nhiều gói, đặt lịch lặp theo tuần |
| Khuyến mãi | Chưa có | Mã giảm giá, chương trình khuyến mãi, flash sale |
| Khách hàng | Lịch hẹn, đánh giá | Hồ sơ cá nhân, hồ sơ người thân, danh sách yêu thích, đã xem |
| Quản trị | Duyệt và quản lý đơn vị, khách hàng | Quản lý loại dịch vụ, quản lý toàn bộ lịch đặt, dashboard thống kê |
| Chi trả cho đơn vị | Admin chuyển khoản thủ công, xác nhận trên hệ thống | Tích hợp API chi hộ |
| Phí | Không có phí di chuyển | Phí di chuyển theo khu vực |
| Lịch nhân viên | Lịch rảnh hằng tuần | Lịch bận đột xuất, nghỉ phép |
| Tài khoản | Đăng ký, đăng nhập | Quên mật khẩu |
| Thông báo | Hiển thị trên website | Email thông báo |
