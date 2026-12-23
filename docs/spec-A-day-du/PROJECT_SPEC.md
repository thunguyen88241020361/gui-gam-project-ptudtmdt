# PROJECT_SPEC — Gửi Gắm (bản A: phạm vi đầy đủ)

Tài liệu đặc tả cơ sở dữ liệu và quy tắc nghiệp vụ của website **Gửi Gắm**, sàn thương mại điện tử trung gian kết nối khách hàng với các đơn vị cung cấp dịch vụ chăm sóc người cao tuổi tại nhà. Bản này dùng khung của `CLAUDE.md` (vai trò, tên model, luồng lịch đặt) và bổ sung các chức năng theo yêu cầu học phần: giỏ hàng, thanh toán qua cổng sandbox, mã giảm giá, giá khuyến mãi, danh sách yêu thích, thống kê.

Phiên bản 1.0 · 17/12/2026

Tài liệu liên quan:
- `ERD-tong-quan.png`, `ERD-chi-tiet.png`: ảnh sơ đồ ERD (mục 9).
- `ERD.drawio`: sơ đồ ERD, gồm trang *Tổng quan* (khóa chính, khóa ngoại) và trang *Chi tiết* (đủ cột).
- `ERD.dbml`: định nghĩa ERD dạng DBML. Bản trực tuyến: https://dbdiagram.io/d/ERD_GuiGam_A-6b2386ec571207135aa747e4

---

## 1. Phạm vi và giả định thiết kế

| # | Nội dung |
|---|---|
| 1 | Phạm vi gồm 21 trang trong `CLAUDE.md` và các trang bổ sung ở mục 4. |
| 2 | Khách thêm các lịch cần đặt vào **giỏ hàng**. Mỗi giỏ chỉ gồm gói của **một đơn vị**. Thanh toán giỏ tạo **một đơn** (`orders`) gồm nhiều **lịch đặt** (`bookings`); mỗi lịch đặt là một gói, một nhân viên, một khung thời gian. |
| 3 | Mỗi đơn phục vụ **một người được chăm sóc** tại **một địa chỉ**. Thông tin người được chăm sóc nhập trực tiếp khi đặt. |
| 4 | Khách **chọn nhân viên** cho từng lịch đặt, hoặc để đơn vị phân công. Đơn vị **bắt buộc chọn nhân viên trước khi xác nhận** và là bên bấm "Đánh dấu hoàn thành". Đơn vị xác nhận, từ chối, hoàn thành **từng lịch đặt**. |
| 5 | **Một trang đăng nhập chung** cho ba vai trò, tự chuyển hướng theo vai trò. Đăng ký tách riêng cho khách hàng và đơn vị. Tài khoản admin tạo sẵn bằng dữ liệu khởi tạo. |
| 6 | Thanh toán trực tuyến qua cổng **VNPay** (môi trường sandbox). Khách **thanh toán toàn bộ ngay khi đặt**. |
| 7 | Giảm giá có hai hình thức: **giá khuyến mãi** do đơn vị đặt trên từng gói (hiện giá giảm, % giảm, flash sale) và **mã giảm giá** (voucher) do admin phát hành, sàn chịu. |
| 8 | Hoa hồng **10% toàn sàn** trên giá trị dịch vụ (sau giá khuyến mãi), trừ vào phần đơn vị nhận. Quy tắc hoa hồng được tham số hóa (mục 5E). Sàn **đối soát và chi trả cho đơn vị vào Thứ Hai hằng tuần** (mục 7.11). |
| 9 | Địa chỉ lưu theo bảng đơn vị hành chính dạng cây, hỗ trợ cả cơ cấu **ba cấp** (Tỉnh – Quận/Huyện – Phường/Xã) và **hai cấp** (Tỉnh – Phường/Xã, áp dụng từ 01/07/2025). Dữ liệu khởi tạo theo cơ cấu hai cấp. |
| 10 | Công nghệ: Next.js (App Router, TypeScript) + Tailwind CSS; PostgreSQL (Neon); Prisma ORM; Auth.js; triển khai trên Vercel. |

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
| Khách vãng lai | (chưa đăng nhập) | Xem trang chủ, tìm kiếm, lọc, so sánh, xem chi tiết đơn vị/nhân viên/đánh giá. Không thêm giỏ, không đặt, **không thấy SĐT nhân viên**. "Đã xem" lưu ở trình duyệt (localStorage). |
| Khách hàng | `CUSTOMER` | Như trên, cộng: hồ sơ cá nhân, giỏ hàng, mã giảm giá, thanh toán, xem lịch hẹn, hủy lịch hẹn, đánh giá, danh sách yêu thích. |
| Đơn vị cung cấp | `PROVIDER` | Đăng ký và chờ duyệt; quản lý hồ sơ đơn vị và tài khoản nhận tiền, khu vực phục vụ, dịch vụ & bảng giá (gồm giá khuyến mãi), nhân viên + lịch rảnh; quản lý lịch đặt (xác nhận, từ chối, chọn nhân viên, đánh dấu hoàn thành); xem các kỳ đối soát. Trước khi được duyệt chỉ xem được trạng thái "Đang chờ duyệt". |
| Admin | `ADMIN` | Duyệt đơn vị, quản lý đơn vị (xem, khóa, mở khóa), quản lý khách hàng (xem, khóa); CRUD (thêm/xem/sửa/xóa) loại dịch vụ và mã giảm giá; quản lý mọi đơn và lịch đặt (hủy, ghi nhận hoàn tiền); đối soát và xác nhận chi trả cho đơn vị; dashboard thống kê. |

Quy tắc bảo mật:
- Mật khẩu được băm bằng bcrypt. Phiên đăng nhập quản lý bằng Auth.js theo cơ chế JWT, lưu trong cookie HttpOnly.
- **Mọi API đều kiểm tra quyền ở server.** Đơn vị chỉ đọc/sửa được dữ liệu có `provider_id` của mình. Khách chỉ đọc/sửa được dữ liệu có `customer_id` của mình. Người dùng không truy cập được trang của vai trò khác.
- Tài khoản `LOCKED` không đăng nhập được. Đơn vị chưa `APPROVED` hoặc có tài khoản bị khóa không hiện trên sàn.
- Khóa bí mật của cổng thanh toán và chuỗi kết nối cơ sở dữ liệu chỉ lưu trong biến môi trường, không đưa vào mã nguồn.

---

## 4. Danh sách bảng (20 bảng, 6 nhóm)

| Nhóm | Bảng |
|---|---|
| A. Tài khoản & địa chỉ | `users`, `administrative_units` |
| B. Đơn vị & dịch vụ | `providers`, `provider_service_areas`, `service_categories`, `services` |
| C. Nhân viên chăm sóc | `caregivers`, `caregiver_services`, `caregiver_weekly_availability` |
| D. Giỏ hàng, đơn & lịch đặt | `cart_items`, `orders`, `bookings`, `booking_status_history` |
| E. Thanh toán, hoa hồng, đối soát | `payments`, `commission_rules`, `provider_payouts` |
| F. Mã giảm giá, đánh giá, cấu hình | `vouchers`, `reviews`, `wishlists`, `system_settings` |

### Ánh xạ trang – bảng dữ liệu

Trang có số là trang trong `CLAUDE.md`. Trang ghi *(bổ sung)* là trang thêm để đáp ứng yêu cầu học phần.

| Trang | Bảng dữ liệu |
|---|---|
| 01 Trang chủ (slider, flash sale, gói đang giảm giá, đơn vị nổi bật) | `services` (giá khuyến mãi), `providers` (`rating_avg`, `completed_booking_count`) |
| 02 Kết quả tìm kiếm | `providers`, `services`, `service_categories`, `provider_service_areas`, `caregivers`, `caregiver_weekly_availability` (mục 7.1) |
| 03 So sánh giá | `providers`, `services` (mục 7.2) |
| 04 Chi tiết nhà cung cấp (+ hồ sơ nhân viên, gói liên quan) | `providers`, `services`, `caregivers`, `reviews` |
| 09 Đăng nhập, 10a Đăng ký khách, 10b Đăng ký đơn vị | `users`, `providers` |
| 05 Đặt lịch → Giỏ hàng *(bổ sung)* | `cart_items`, `vouchers` (mục 7.9) |
| 17 Thanh toán → chuyển sang VNPay, 12 Đặt lịch thành công | `orders`, `bookings`, `payments` (mục 7.3–7.7) |
| 06 Lịch hẹn của tôi, 18 Chi tiết lịch hẹn (hủy), 13 Popup đánh giá | `bookings`, `orders`, `booking_status_history`, `reviews` |
| Hồ sơ cá nhân *(bổ sung)* | `users` |
| Yêu thích *(bổ sung)* | `wishlists` |
| 08.2 Hồ sơ đơn vị | `providers`, `provider_service_areas` |
| 08.3 Dịch vụ & bảng giá | `services` |
| 08.4 Nhân viên chăm sóc | `caregivers`, `caregiver_services`, `caregiver_weekly_availability` |
| 08.5 Quản lý lịch đặt | `bookings`, `orders`, `booking_status_history` |
| Đối soát của đơn vị *(bổ sung)* | `provider_payouts`, `bookings` |
| 07.2 Duyệt đối tác, 07.3 Quản lý đối tác, 07.4 Quản lý khách hàng | `providers`, `users` |
| Dashboard thống kê *(bổ sung)* | `orders`, `bookings`, `providers`, `services` (mục 7.10) |
| Quản lý loại dịch vụ *(bổ sung)* | `service_categories` |
| Quản lý mã giảm giá *(bổ sung)* | `vouchers` |
| Quản lý đơn và lịch đặt *(bổ sung)* | `orders`, `bookings`, `payments`, `booking_status_history` |
| Đối soát của admin *(bổ sung)* | `provider_payouts`, `bookings`, `commission_rules` |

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
| cancellation_policy | text | ? | mô tả chính sách hủy, hiển thị ở trang chi tiết và so sánh |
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
| completed_booking_count | int | mặc định 0 | dùng cho "nổi bật" và sắp xếp "phổ biến" |
| created_at, updated_at | | | |

Khóa/mở khóa đơn vị thực hiện qua `users.status` của tài khoản chủ.

#### `provider_service_areas`: khu vực đơn vị phục vụ
| Cột | Kiểu | Ràng buộc | Ghi chú |
|---|---|---|---|
| id | uuid | PK | |
| provider_id | uuid | FK → providers, NN | |
| area_code | varchar(10) | FK → administrative_units, NN | đơn vị phục vụ, ở cấp bất kỳ: tỉnh = cả tỉnh, quận/huyện = cả quận/huyện, phường/xã = riêng phường/xã đó |
| | | UQ (provider_id, area_code) | |

#### `service_categories`: loại dịch vụ (admin quản lý)
| Cột | Kiểu | Ràng buộc | Ghi chú |
|---|---|---|---|
| id | uuid | PK | |
| name | varchar(100) | NN | |
| slug | varchar(120) | UQ | |
| description | text | ? | |
| icon_url | text | ? | |
| sort_order | int | mặc định 0 | |
| is_active | boolean | mặc định true | ẩn loại dịch vụ thay vì xóa khi đã có gói |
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
| price | int | NN, ≥ 0 | giá gốc mỗi đơn vị tính |
| duration_minutes | int | ? | bắt buộc với `SESSION` và `VISIT`: thời lượng 1 buổi/lượt |
| min_quantity | smallint | NN, mặc định 1 | số đơn vị tối thiểu mỗi lịch đặt (ví dụ tối thiểu 2 giờ) |
| max_quantity | smallint | ? | số đơn vị tối đa mỗi lịch đặt |
| **Giá khuyến mãi** | | | |
| sale_price | int | ? , CHECK < price | giá sau giảm mỗi đơn vị |
| sale_starts_at | timestamptz | ? | bắt buộc khi có `sale_price` |
| sale_ends_at | timestamptz | ? , > sale_starts_at | bắt buộc khi có `sale_price` |
| is_flash_sale | boolean | mặc định false | hiện ở mục flash sale trang chủ, có đồng hồ đếm ngược |
| **Thống kê** | | | |
| sold_count | int | mặc định 0 | số lịch đặt đã hoàn thành, dùng cho "bán chạy" |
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

### D. Giỏ hàng, đơn & lịch đặt

#### `cart_items`: giỏ hàng (mỗi khách 1 giỏ, mọi dòng cùng 1 đơn vị)
| Cột | Kiểu | Ràng buộc | Ghi chú |
|---|---|---|---|
| id | uuid | PK | |
| customer_id | uuid | FK → users, NN | |
| provider_id | uuid | FK → providers, NN | dùng để chặn giỏ có 2 đơn vị |
| service_id | uuid | FK → services, NN | |
| caregiver_id | uuid | FK → caregivers, ? | trống = để đơn vị phân công |
| start_at | timestamptz | NN | ngày giờ bắt đầu |
| quantity | smallint | NN, mặc định 1 | số giờ / buổi / lượt / tháng (mục 7.3) |
| created_at, updated_at | | | |

#### `orders`: đơn (1 lần thanh toán giỏ = 1 đơn)
| Cột | Kiểu | Ràng buộc | Ghi chú |
|---|---|---|---|
| id | uuid | PK | |
| order_code | varchar(20) | UQ, NN | ví dụ `GG261217-A7K2` |
| customer_id | uuid | FK → users, NN | |
| provider_id | uuid | FK → providers, NN | |
| payment_status | varchar(30) | NN, CHECK, mặc định `UNPAID` | `UNPAID` · `PAID` · `EXPIRED` · `PARTIALLY_REFUNDED` · `REFUNDED` (mục 7.6) |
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
| **Tiền (bản sao lúc đặt)** | | | |
| list_amount | int | NN | tổng theo giá gốc |
| sale_discount_amount | int | NN, mặc định 0 | tổng giảm do giá khuyến mãi |
| voucher_id | uuid | FK → vouchers, ? | |
| voucher_code | varchar(50) | ? | |
| voucher_discount_amount | int | NN, mặc định 0 | |
| total_amount | int | NN | khách phải trả = Σ `bookings.total_amount` |
| **Chính sách hủy (bản sao lúc đặt)** | | | |
| free_cancel_hours | smallint | NN | |
| late_cancel_refund_percent | smallint | NN | |
| **Theo dõi** | | | |
| payment_expires_at | timestamptz | NN | quá hạn chưa trả thì đơn hết hạn |
| paid_at | timestamptz | ? | |
| refunded_amount | int | NN, mặc định 0 | |
| created_at, updated_at | | | |

#### `bookings`: lịch đặt (nơi chặn trùng lịch)
| Cột | Kiểu | Ràng buộc | Ghi chú |
|---|---|---|---|
| id | uuid | PK | |
| booking_code | varchar(24) | UQ, NN | `<order_code>-<số thứ tự>`, ví dụ `GG261217-A7K2-1` |
| order_id | uuid | FK → orders, NN | |
| customer_id | uuid | FK → users, NN | bằng `orders.customer_id`, lưu thêm để truy vấn nhanh |
| provider_id | uuid | FK → providers, NN | bằng `orders.provider_id` |
| service_id | uuid | FK → services, NN | |
| caregiver_id | uuid | FK → caregivers, ? | khách chọn, hoặc đơn vị chọn trước khi xác nhận |
| **Dịch vụ (bản sao lúc đặt)** | | | |
| service_name | varchar(150) | NN | |
| pricing_unit | varchar(20) | NN | |
| list_unit_price | int | NN | giá gốc mỗi đơn vị |
| unit_price | int | NN | giá áp dụng (giá khuyến mãi nếu đang có) |
| quantity | smallint | NN | số giờ / buổi / lượt / tháng (mục 7.3) |
| subtotal_amount | int | NN | `unit_price × quantity` |
| sale_discount_amount | int | NN, mặc định 0 | `(list_unit_price − unit_price) × quantity` |
| voucher_discount_amount | int | NN, mặc định 0 | phần mã giảm giá chia cho lịch đặt này |
| total_amount | int | NN | `subtotal_amount − voucher_discount_amount` |
| **Thời gian** | | | |
| start_at | timestamptz | NN | |
| end_at | timestamptz | NN, > start_at | |
| blocked_until | timestamptz | NN, ≥ end_at | `end_at + booking.buffer_minutes` |
| time_range | tstzrange | cột tự sinh từ `[start_at, blocked_until)` | |
| **Trạng thái** | | | |
| status | varchar(20) | NN, CHECK, mặc định `PENDING_PAYMENT` | `PENDING_PAYMENT` · `PENDING` · `CONFIRMED` · `COMPLETED` · `REJECTED` · `CANCELLED` · `EXPIRED` (mục 7.6) |
| **Hoa hồng (bản sao lúc đặt)** | | | |
| commission_rule_id | uuid | FK → commission_rules, ? | |
| commission_type | varchar(20) | NN | `PERCENT` · `FIXED` |
| commission_value | numeric(12,2) | NN | |
| commission_amount | int | NN | |
| provider_payout_amount | int | NN | đơn vị thực nhận = `subtotal_amount − commission_amount` |
| payout_id | uuid | FK → provider_payouts, ? | kỳ đối soát chứa lịch đặt này |
| **Theo dõi** | | | |
| refund_amount | int | NN, mặc định 0 | |
| confirmed_at, completed_at, cancelled_at, refunded_at | timestamptz | ? | |
| cancelled_by | uuid | FK → users, ? | |
| cancel_reason, reject_reason | text | ? | |
| created_at, updated_at | | | |

Ràng buộc chống trùng lịch, khai báo bằng SQL trong migration:
```sql
CREATE EXTENSION IF NOT EXISTS btree_gist;
ALTER TABLE bookings ADD CONSTRAINT no_caregiver_overlap
  EXCLUDE USING gist (caregiver_id WITH =, time_range WITH &&)
  WHERE (status NOT IN ('CANCELLED','REJECTED','EXPIRED') AND caregiver_id IS NOT NULL);
```
Ràng buộc này bảo đảm ở mức cơ sở dữ liệu rằng một nhân viên không có hai lịch đặt còn hiệu lực có khung thời gian giao nhau (toán tử `&&`), kể cả khi các yêu cầu đặt lịch diễn ra đồng thời.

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

### E. Thanh toán, hoa hồng, đối soát

#### `payments`: giao dịch thanh toán và hoàn tiền
| Cột | Kiểu | Ràng buộc | Ghi chú |
|---|---|---|---|
| id | uuid | PK | |
| order_id | uuid | FK → orders, NN | |
| booking_id | uuid | FK → bookings, ? | lịch đặt được hoàn tiền (với `type = 'REFUND'`) |
| gateway | varchar(20) | NN, CHECK | `VNPAY` · `MANUAL` (ghi nhận thủ công) |
| type | varchar(20) | NN, CHECK | `PAYMENT` (thanh toán) · `REFUND` (hoàn tiền) |
| amount | int | NN, > 0 | |
| status | varchar(20) | NN, CHECK, mặc định `PENDING` | `PENDING` · `SUCCEEDED` · `FAILED` |
| txn_ref | varchar(50) | UQ, NN | mã giao dịch hệ thống gửi sang cổng (`vnp_TxnRef`) |
| gateway_txn_no | varchar(50) | ? | mã giao dịch cổng trả về (`vnp_TransactionNo`) |
| bank_code | varchar(20) | ? | |
| response_code | varchar(10) | ? | `00` = thành công |
| raw_response | jsonb | ? | dữ liệu cổng gửi về, phục vụ tra soát |
| paid_at | timestamptz | ? | |
| created_at, updated_at | | | |

Một đơn có thể có nhiều giao dịch: các lần thanh toán thất bại trước khi thành công, và các lần hoàn tiền cho từng lịch đặt.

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
| gross_amount | int | NN | tổng `subtotal_amount` |
| commission_amount | int | NN | tổng hoa hồng sàn |
| payout_amount | int | NN | tổng `provider_payout_amount`, số tiền chuyển cho đơn vị |
| status | varchar(20) | NN, CHECK, mặc định `PENDING` | `PENDING` (chờ chuyển) · `PAID` (đã chuyển) |
| paid_at | timestamptz | ? | |
| paid_by | uuid | FK → users, ? | admin xác nhận đã chuyển |
| transfer_reference | varchar(100) | ? | mã giao dịch chuyển khoản |
| created_at, updated_at | | | |
| | | UQ (provider_id, period_start) | mỗi đơn vị 1 kỳ đối soát cho mỗi chu kỳ |

### F. Mã giảm giá, đánh giá, cấu hình

#### `vouchers`: mã giảm giá (admin phát hành, sàn chịu)
| Cột | Kiểu | Ràng buộc | Ghi chú |
|---|---|---|---|
| id | uuid | PK | |
| code | varchar(50) | UQ, NN | lưu chữ HOA |
| name | varchar(150) | NN | |
| description | text | ? | |
| discount_type | varchar(20) | NN, CHECK | `PERCENT` · `FIXED` |
| discount_value | numeric(12,2) | NN, > 0 | |
| max_discount_amount | int | ? | trần giảm khi tính theo % |
| min_order_amount | int | NN, mặc định 0 | giá trị đơn tối thiểu (tính sau giá khuyến mãi) |
| provider_id | uuid | FK → providers, ? | trống = dùng cho mọi đơn vị |
| usage_limit_total | int | ? | tổng lượt; trống = không giới hạn |
| usage_limit_per_user | int | NN, mặc định 1 | |
| starts_at, ends_at | timestamptz | NN, ends > starts | |
| is_active | boolean | mặc định true | |
| created_by | uuid | FK → users, NN | admin tạo |
| created_at, updated_at | | | |

Số lượt đã dùng = số đơn có `voucher_id` này và `payment_status` **không** thuộc `EXPIRED`, `REFUNDED`. Số lượt được tính khi áp mã, không lưu thành cột riêng.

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

#### `wishlists`: đơn vị yêu thích
| Cột | Kiểu | Ràng buộc |
|---|---|---|
| customer_id | uuid | FK → users, PK (ghép) |
| provider_id | uuid | FK → providers, PK (ghép) |
| created_at | timestamptz | NN |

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
| `booking.payment_expire_minutes` | 15 | Đơn chưa thanh toán sau bao lâu thì hết hạn, nhả lịch nhân viên |
| `booking.min_lead_hours` | 12 | Lịch phải bắt đầu sau thời điểm đặt ít nhất bao nhiêu giờ |
| `booking.max_advance_days` | 90 | Đặt trước tối đa bao nhiêu ngày |
| `booking.buffer_minutes` | 30 | Khoảng nghỉ/di chuyển bắt buộc giữa 2 lịch của 1 nhân viên |
| `booking.provider_confirm_hours` | 24 | Đơn vị phải xác nhận trong bao lâu, quá hạn thì lịch tự chuyển `REJECTED` và hoàn tiền |
| `cancel.free_cancel_hours` | 24 | Hủy trước giờ bắt đầu ≥ bao nhiêu giờ thì hoàn 100% |
| `cancel.late_refund_percent` | 50 | Hủy muộn hơn mức trên thì hoàn bao nhiêu % |
| `cart.max_items` | 10 | Số dòng tối đa trong giỏ |
| `compare.max_items` | 3 | Số đơn vị so sánh tối đa |
| `review.allow_days_after_completed` | 30 | Được đánh giá trong bao nhiêu ngày sau khi hoàn thành |
| `order.code_prefix` | "GG" | Tiền tố mã đơn |
| `payout.cycle` | "WEEKLY" | Chu kỳ đối soát: `WEEKLY` · `MONTHLY` |
| `payout.weekday` | 1 | Ngày đối soát trong tuần (1 = Thứ Hai) |

---

## 7. Quy tắc nghiệp vụ

### 7.1. Tìm kiếm, lọc, sắp xếp (trang 01, 02)

Một đơn vị **được hiện** khi `providers.status = 'APPROVED'`, tài khoản chủ không bị `LOCKED`, và có ít nhất 1 gói `ACTIVE` thuộc loại dịch vụ đang `is_active`.

**Giá áp dụng** của một gói = `sale_price` nếu thời điểm hiện tại nằm trong [`sale_starts_at`, `sale_ends_at`), ngược lại = `price`.

| # | Bộ lọc | Điều kiện |
|---|---|---|
| 1 | Từ khóa | tên đơn vị, tên gói hoặc tên loại dịch vụ chứa từ khóa (không phân biệt hoa thường, không dấu) |
| 2 | Khu vực | khách chọn đơn vị hành chính X (cấp bất kỳ); đơn vị khớp khi có dòng `provider_service_areas` với `area_code` = X, hoặc là đơn vị cấp trên của X, hoặc là đơn vị cấp dưới của X |
| 3 | Loại dịch vụ | có gói `ACTIVE` thuộc loại chọn |
| 4 | Ngày giờ | có ít nhất 1 nhân viên rảnh khung giờ đó (mục 7.4, bước 2–3) |
| 5 | Khoảng giá | giá áp dụng thấp nhất của các gói phù hợp nằm trong [min, max] |
| 6 | Số sao | `providers.rating_avg ≥` mức chọn |
| 7 | Giới tính nhân viên | có nhân viên `ACTIVE` đúng giới tính, làm được gói phù hợp |
| 8 | Kinh nghiệm nhân viên | có nhân viên `years_experience ≥` mức chọn |
| 9 | Có bảo hiểm | `has_insurance = true` |
| 10 | Đang giảm giá | có gói phù hợp đang trong thời gian giá khuyến mãi |

Sắp xếp: đánh giá cao nhất (mặc định) · giá tăng dần · giá giảm dần · phổ biến (`completed_booking_count`) · mới nhất.
Phân trang 12 đơn vị/trang. Không có kết quả thì gợi ý bỏ bớt bộ lọc.

**Trang chủ:**
- Slider và mục **flash sale**: các gói `is_flash_sale = true` đang trong thời gian khuyến mãi, kèm đồng hồ đếm ngược tới `sale_ends_at`.
- Thẻ gói đang giảm giá hiển thị giá gốc gạch ngang, giá áp dụng và % giảm = `round((price − sale_price) / price × 100)`.
- **Đơn vị nổi bật:** `rating_avg` cao. **Gói bán chạy:** `sold_count` cao.

### 7.2. So sánh giá (trang 03)
- Chọn **2 đến `compare.max_items`** đơn vị, bắt buộc **cùng một loại dịch vụ**. Danh sách so sánh lưu ở trình duyệt.
- Các dòng so sánh: giá theo giờ · giá theo buổi/lượt · gói tháng · dịch vụ kèm (`included_features`, hiện ✓/✗) · chính sách hủy · bảo hiểm · điểm sao + số đánh giá. Giá hiển thị là giá áp dụng, kèm giá gốc nếu đang giảm.
- Đơn vị có giá theo giờ áp dụng thấp nhất được **tô xanh**. Bằng nhau thì tô cả hai.

### 7.3. Cách tính tiền

**Bước 1. Số lượng và thời gian giữ lịch nhân viên**

| pricing_unit | quantity | Khoảng thời gian giữ lịch nhân viên |
|---|---|---|
| `HOUR` | số giờ, trong [`min_quantity`, `max_quantity`] | `start_at` → `start_at + quantity giờ` |
| `SESSION`, `VISIT` | 1 | `start_at` → `start_at + duration_minutes` |
| `MONTH` | số tháng | `start_at` → `start_at + quantity tháng` (nhân viên chăm sóc liên tục trong thời gian này) |

**Bước 2. Giá khuyến mãi (từng lịch đặt)**
```
unit_price           = giá áp dụng của gói (mục 7.1)
subtotal_amount      = unit_price × quantity
sale_discount_amount = (list_unit_price − unit_price) × quantity
```

**Bước 3. Mã giảm giá (tối đa 1 mã/đơn)**
- Mã hợp lệ khi thỏa hết:
  - đang `is_active` và thời điểm hiện tại nằm trong [`starts_at`, `ends_at`);
  - còn lượt tổng và còn lượt của khách (cách đếm ở mục 5F);
  - `provider_id` trống hoặc trùng đơn vị của giỏ;
  - Σ `subtotal_amount` ≥ `min_order_amount`.
- Mức giảm: `PERCENT` → `floor(Σ subtotal × value / 100)`, không vượt `max_discount_amount` · `FIXED` → `value`. Mức giảm không vượt Σ `subtotal_amount`.
- Chia mức giảm cho các lịch đặt theo tỉ lệ `subtotal_amount`, phần lẻ dồn vào lịch đặt cuối, lưu vào `bookings.voucher_discount_amount`.

**Bước 4. Hoa hồng (từng lịch đặt)**
- Chọn quy tắc đang hiệu lực, **cụ thể nhất** thắng: đơn vị + loại dịch vụ → chỉ đơn vị → chỉ loại dịch vụ → toàn sàn. Cùng mức cụ thể thì lấy quy tắc có `effective_from` mới nhất.
- Hoa hồng tính trên `subtotal_amount` (giá sau khuyến mãi của đơn vị, trước mã giảm giá). Mã giảm giá do sàn chịu nên không làm giảm phần của đơn vị.
```
commission_amount      = floor(subtotal_amount × rate_value / 100)   (PERCENT)
                       = min(rate_value, subtotal_amount)            (FIXED)
provider_payout_amount = subtotal_amount − commission_amount
total_amount           = subtotal_amount − voucher_discount_amount
```

**Bước 5. Tổng đơn**
```
orders.list_amount             = Σ list_unit_price × quantity
orders.sale_discount_amount    = Σ bookings.sale_discount_amount
orders.voucher_discount_amount = Σ bookings.voucher_discount_amount
orders.total_amount            = Σ bookings.total_amount
```
- Doanh thu sàn = Σ `commission_amount` − Σ `voucher_discount_amount` (của các lịch đặt `COMPLETED`).
- Ví dụ: gói 100.000đ/giờ đang giảm còn 90.000đ, đặt 4 giờ → `subtotal_amount` = 360.000đ. Mã giảm 50.000đ → khách trả 310.000đ. Hoa hồng 10% = 36.000đ, đơn vị nhận 324.000đ, sàn thu 36.000 − 50.000 = −14.000đ (sàn chịu chi phí mã giảm giá).

Mọi số tiền là số nguyên VND, làm tròn **xuống**. Server **tính lại toàn bộ** khi tạo đơn, không tin số tiền trình duyệt gửi lên.

### 7.4. Chặn trùng lịch
Khi thêm vào giỏ, khi tạo đơn và khi đơn vị chọn nhân viên, server kiểm tra từng lịch đặt theo thứ tự:
1. **Thời gian hợp lệ:** `start_at` ≥ hiện tại + `booking.min_lead_hours` và ≤ hiện tại + `booking.max_advance_days`. Thời lượng theo mục 7.3 bước 1.
2. **Nhân viên hợp lệ** (nếu đã chọn): thuộc đúng đơn vị, `ACTIVE`, có trong `caregiver_services` của gói. Với `HOUR`, `SESSION`, `VISIT`: khung giờ nằm trọn trong một khung `caregiver_weekly_availability` của thứ đó (giờ Việt Nam). Với `MONTH`: không áp dụng lịch rảnh hằng tuần.
3. **Không trùng lịch khác:** không giao với lịch đặt còn hiệu lực nào của nhân viên đó, tính cả `buffer_minutes`. Tầng ứng dụng kiểm tra trước để trả thông báo lỗi rõ ràng. **Exclusion constraint** (mục 5D) là lớp bảo vệ cuối cùng trước các yêu cầu đặt lịch đồng thời.
4. **Không trùng trong cùng giỏ:** 2 dòng chọn cùng nhân viên mà giao giờ thì báo lỗi. Hai dòng của cùng giỏ giao giờ nhau cũng báo lỗi, vì cùng một người được chăm sóc.
5. **Giữ chỗ khi chờ thanh toán:**
   - lịch đặt được tạo ở trạng thái `PENDING_PAYMENT` ngay khi tạo đơn, nên đã giữ lịch nhân viên trong lúc khách thanh toán;
   - đơn quá `payment_expires_at` chưa thanh toán thì `payment_status` chuyển `EXPIRED`, các lịch đặt chuyển `EXPIRED` để nhả lịch;
   - đơn hết hạn được xử lý ngay trước mỗi lần kiểm tra lịch trống (lazy expiration), không phụ thuộc tác vụ chạy định kỳ.
6. Lịch đặt **chưa chọn nhân viên** thì bỏ qua bước 2–3 lúc đặt. Đơn vị chọn nhân viên trước khi xác nhận, lúc đó chạy lại bước 2–3.

Trên giao diện, bộ chọn giờ chỉ hiển thị các khung còn trống của nhân viên đã chọn, dùng chung hàm kiểm tra ở bước 2–3.

### 7.5. Hủy và hoàn tiền
Hủy và hoàn tiền tính theo **từng lịch đặt**:
- **Khách hủy:** được hủy khi lịch ở `PENDING` hoặc `CONFIRMED` và chưa tới `start_at`.
  - hủy trước `start_at` ≥ `free_cancel_hours` giờ (bản sao trong đơn) → hoàn 100% `total_amount` của lịch đặt;
  - hủy muộn hơn → hoàn `late_cancel_refund_percent`%.
- **Đơn vị từ chối** hoặc quá `booking.provider_confirm_hours` chưa xác nhận → `REJECTED`, hoàn 100%.
- **Admin hủy** khi có tranh chấp → `CANCELLED`, admin nhập số tiền hoàn.
- Mỗi lần hoàn tạo 1 dòng `payments` loại `REFUND` có `booking_id`, cập nhật `bookings.refund_amount` và `orders.refunded_amount`. Ở phiên bản 1.0, giao dịch hoàn tiền do admin ghi nhận (`gateway = 'MANUAL'`, `status = 'SUCCEEDED'`), không gọi API hoàn tiền của cổng thanh toán.
- Lịch đặt bị hủy hoặc từ chối không phát sinh hoa hồng và không vào kỳ đối soát.

### 7.6. Trạng thái đơn và lịch đặt

**Lịch đặt (`bookings.status`):**

| Giá trị | Nghĩa |
|---|---|
| `PENDING_PAYMENT` | Đơn chưa thanh toán, đang giữ lịch nhân viên |
| `PENDING` | Đã thanh toán, chờ đơn vị xác nhận |
| `CONFIRMED` | Đơn vị đã xác nhận, đã có nhân viên |
| `COMPLETED` | Hoàn thành |
| `REJECTED` | Đơn vị từ chối hoặc quá hạn xác nhận |
| `CANCELLED` | Khách hoặc admin hủy |
| `EXPIRED` | Đơn quá hạn thanh toán |

```
PENDING_PAYMENT ──(VNPay báo thành công)──▶ PENDING ──(đơn vị chọn nhân viên + xác nhận)──▶ CONFIRMED ──(đơn vị bấm "Đánh dấu hoàn thành")──▶ COMPLETED
      │                                        │                                                 │
      └─(quá hạn thanh toán)─▶ EXPIRED          ├─(từ chối / quá hạn)─▶ REJECTED                   └─(khách / admin hủy)─▶ CANCELLED
                                               └─(khách / admin hủy)─▶ CANCELLED
```
- Đơn vị chỉ bấm hoàn thành được sau `end_at`. Khi `COMPLETED`: tăng `providers.completed_booking_count` và `services.sold_count`.
- Mỗi lần đổi trạng thái ghi 1 dòng `booking_status_history`.
- Quy tắc "phải thanh toán mới được xác nhận" **nằm trong code**, không ràng buộc cứng trong cơ sở dữ liệu.

**Thanh toán của đơn (`orders.payment_status`):**

| Giá trị | Khi nào |
|---|---|
| `UNPAID` | Mới tạo đơn, chưa thanh toán |
| `PAID` | VNPay báo thành công |
| `EXPIRED` | Quá `payment_expires_at` chưa thanh toán |
| `PARTIALLY_REFUNDED` | Đã hoàn tiền cho một phần |
| `REFUNDED` | `refunded_amount` = `total_amount` |

### 7.7. Thanh toán VNPay sandbox (trang 17)
1. Khách bấm "Thanh toán". Server tạo dòng `payments` (`type = 'PAYMENT'`, `PENDING`, `txn_ref` mới), dựng URL VNPay có chữ ký HMAC-SHA512 (chuỗi xác thực tạo bằng `vnp_HashSecret`), rồi chuyển khách sang VNPay.
2. **IPN** (Instant Payment Notification) là lời gọi từ máy chủ VNPay tới máy chủ hệ thống, yêu cầu hệ thống được triển khai ở địa chỉ công khai. IPN là **căn cứ duy nhất** để xác nhận kết quả thanh toán. Server xử lý theo thứ tự:
   - kiểm tra chữ ký;
   - kiểm tra `txn_ref` tồn tại và số tiền khớp (VNPay gửi số tiền × 100);
   - giao dịch đã xử lý trước đó thì trả kết quả "đã xử lý", không ghi nhận lần hai;
   - thành công thì cập nhật `payments.status = 'SUCCEEDED'`, `orders.payment_status = 'PAID'`, `orders.paid_at`, và chuyển các lịch đặt của đơn từ `PENDING_PAYMENT` sang `PENDING`.
3. **Return URL** là trang khách được chuyển về sau khi thanh toán. Trang này chỉ hiển thị kết quả (trang 12), **không** cập nhật cơ sở dữ liệu.
4. Thanh toán thất bại thì `payments.status = 'FAILED'`, đơn giữ `UNPAID` để khách thanh toán lại nếu còn hạn.

### 7.8. Đánh giá
- Chỉ lịch đặt `COMPLETED` mới được đánh giá, mỗi lịch đặt 1 lần, do chính khách đã đặt, trong `review.allow_days_after_completed` ngày.
- Một đánh giá gồm sao 1–5 + nhận xét cho **cả đơn vị và nhân viên**.
- Lưu đánh giá xong thì tính lại `rating_avg`, `rating_count` của đơn vị và nhân viên. Đánh giá bị `is_hidden` không được tính.

### 7.9. Giỏ hàng
- Phải đăng nhập mới thêm vào giỏ được. Giỏ tối đa `cart.max_items` dòng.
- Thêm gói của **đơn vị khác** khi giỏ đang có hàng → hỏi khách: "Xóa giỏ hiện tại để thêm?" hoặc "Giữ giỏ".
- Đổi số lượng, đổi ngày giờ, đổi nhân viên, xóa dòng → server tính lại tổng ngay.
- Nhập mã giảm giá trong giỏ: kiểm tra theo mục 7.3 bước 3 và hiện số tiền được giảm.
- **Gợi ý bổ sung:** các gói `ACTIVE` khác của **cùng đơn vị**, ưu tiên gói đang giảm giá, rồi đến `sold_count` cao.
- Tạo đơn thành công thì xóa giỏ.

### 7.10. Thống kê (dashboard admin)
| Chỉ số | Cách tính |
|---|---|
| Doanh thu tổng | Σ `bookings.total_amount` của lịch đặt `COMPLETED` |
| Doanh thu sàn | mục 7.3 bước 5 |
| Số lịch đặt theo trạng thái | đếm `bookings` theo `status` |
| Top đơn vị, top gói | theo `completed_booking_count`, `sold_count` |
| Đơn vị chờ duyệt | `providers.status = 'PENDING'` |
| Biểu đồ theo ngày/tháng | doanh thu và số lịch đặt theo `completed_at` |

### 7.11. Ghi nhận hoa hồng và đối soát
- **Thu tiền:** khách thanh toán toàn bộ qua VNPay ngay khi đặt, tiền chuyển về tài khoản của sàn. Sàn tạm giữ cho đến khi lịch đặt hoàn thành.
- **Ghi nhận doanh thu:** hoa hồng chỉ được tính là doanh thu của sàn khi lịch đặt chuyển `COMPLETED`.
- **Kỳ đối soát:** theo `payout.cycle` và `payout.weekday`. Mặc định mỗi Thứ Hai, hệ thống lập kỳ đối soát cho tuần trước (Thứ Hai 00:00 đến Chủ nhật 23:59 giờ Việt Nam):
  - gom các lịch đặt `COMPLETED` có `completed_at` trong kỳ và chưa có `payout_id`;
  - tạo 1 dòng `provider_payouts` cho mỗi đơn vị có lịch đặt, gán `payout_id` cho các lịch đặt đó;
  - `payout_amount = Σ provider_payout_amount`, `commission_amount = Σ commission_amount`.
- Kỳ đối soát được lập khi admin mở trang đối soát từ ngày đối soát trở đi, không phụ thuộc tác vụ chạy định kỳ.
- **Chi trả:** admin chuyển khoản cho đơn vị ngoài hệ thống theo thông tin `bank_*`, sau đó cập nhật `status = 'PAID'`, `paid_at`, `transfer_reference`. Đơn vị xem được các kỳ đối soát và chi tiết lịch đặt của mình.

---

## 8. API địa chỉ và dữ liệu khởi tạo
- Nguồn dữ liệu địa chỉ: API công khai về đơn vị hành chính Việt Nam theo cơ cấu hai cấp, nạp **một lần** vào `administrative_units` bằng script khởi tạo dữ liệu (seed). Hệ thống truy vấn từ cơ sở dữ liệu nội bộ, không phụ thuộc API bên ngoài khi vận hành.
- Mỗi lần chỉ nạp **một bộ dữ liệu** (hai cấp hoặc ba cấp) để một địa chỉ chỉ có một cách ghi. Chuyển sang bộ ba cấp chỉ cần nạp lại dữ liệu, không thay đổi cấu trúc bảng.
- Ô địa chỉ: chọn Tỉnh → (Quận/Huyện, nếu bộ dữ liệu có cấp này) → Phường/Xã → nhập số nhà, đường. Địa chỉ phải nằm trong khu vực phục vụ của đơn vị (mục 7.1, bộ lọc 2), ngược lại chặn đặt.
- Dữ liệu mẫu: khoảng 10 đơn vị ở TP.HCM, 40–50 nhân viên, nhiều đơn, lịch đặt và đánh giá, vài gói đang giảm giá và vài mã giảm giá; tài khoản demo `khachhang@demo.vn`, `doitac@demo.vn`, `admin@demo.vn`; loại dịch vụ và quy tắc hoa hồng mặc định nạp sẵn.

---

## 9. Sơ đồ ERD

**Tổng quan** (khóa chính, khóa ngoại):

![Sơ đồ ERD Gửi Gắm – bản A – tổng quan](ERD-tong-quan.png)

**Chi tiết** (đủ cột):

![Sơ đồ ERD Gửi Gắm – bản A – chi tiết](ERD-chi-tiet.png)

Ký hiệu: PK là khóa chính, FK là khóa ngoại. Đầu nối dạng chân gà là phía "nhiều", gạch đơn là "bắt buộc một", vòng tròn là "có thể không có".
Tệp nguồn của sơ đồ: `ERD.drawio` (trang *Tổng quan* và trang *Chi tiết*), `ERD.dbml`.

---

## 10. Giới hạn của phiên bản 1.0 và hướng phát triển

| Nội dung | Phiên bản 1.0 | Hướng phát triển |
|---|---|---|
| Khuyến mãi | Giá khuyến mãi trên từng gói; mã giảm giá do admin phát hành, sàn chịu | Chương trình khuyến mãi theo loại dịch vụ hoặc toàn sàn; mã giảm giá do đơn vị phát hành và tự chịu |
| Cổng thanh toán | VNPay | ZaloPay, MoMo: thêm giá trị vào `payments.gateway` |
| Hình thức thanh toán | Thanh toán toàn bộ khi đặt | Đặt cọc, thanh toán sau khi hoàn thành |
| Hoàn tiền | Admin ghi nhận thủ công | Gọi API hoàn tiền của VNPay |
| Chi trả cho đơn vị | Admin chuyển khoản thủ công, xác nhận trên hệ thống | Tích hợp API chi hộ |
| Phí | Không có phí di chuyển | Phí di chuyển theo khu vực phục vụ |
| Người được chăm sóc | Nhập khi đặt | Hồ sơ người thân lưu sẵn để đặt nhanh |
| Lịch đặt | Mỗi lịch đặt 1 khung thời gian | Đặt lịch lặp theo tuần |
| Lịch nhân viên | Lịch rảnh hằng tuần | Lịch bận đột xuất, nghỉ phép |
| Thông báo | Hiển thị trên website | Email thông báo |
| Tài khoản | Đăng ký, đăng nhập | Quên mật khẩu |
| Đánh giá | Khách hàng đánh giá | Đơn vị phản hồi đánh giá |
| Thống kê | Dashboard admin | Dashboard riêng cho đơn vị |
