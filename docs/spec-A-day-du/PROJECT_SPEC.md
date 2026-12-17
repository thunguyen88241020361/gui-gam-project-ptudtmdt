# PROJECT_SPEC — Gửi Gắm (bản A: phạm vi đầy đủ)

Tài liệu đặc tả cơ sở dữ liệu và quy tắc nghiệp vụ của website **Gửi Gắm**, sàn thương mại điện tử trung gian kết nối khách hàng với các đơn vị cung cấp dịch vụ chăm sóc người cao tuổi tại nhà.

Phiên bản 1.0 · 17/12/2026

Tài liệu liên quan:
- `ERD-tong-quan.png`, `ERD-chi-tiet.png`: ảnh sơ đồ ERD (mục 9).
- `ERD.drawio`: sơ đồ ERD, gồm trang *Tổng quan* (khóa chính, khóa ngoại) và trang *Chi tiết* (đủ cột).
- `ERD.dbml`: định nghĩa ERD dạng DBML. Bản trực tuyến: https://dbdiagram.io/d/ERD_GuiGam_A-6b2386ec571207135aa747e4

---

## 1. Phạm vi và giả định thiết kế

| # | Nội dung |
|---|---|
| 1 | Mỗi giỏ hàng và mỗi đơn chỉ gồm các gói dịch vụ của **một đối tác**. Khách có nhu cầu với nhiều đối tác thực hiện nhiều đơn riêng. |
| 2 | Mỗi đơn phục vụ **một người được chăm sóc**. |
| 3 | Mỗi dòng giỏ hàng và mỗi dòng đơn là **một buổi chăm sóc** (một ngày, một khung giờ). Khách cần nhiều buổi thì thêm nhiều dòng. |
| 4 | Khách hàng **chọn nhân viên** cho từng buổi, hoặc để đối tác phân công. |
| 5 | **Đối tác** là bên xác nhận hoàn thành đơn. |
| 6 | **Một trang đăng nhập chung** cho ba vai trò. Đăng ký tách riêng cho khách hàng và đối tác. |
| 7 | Địa chỉ lưu theo bảng đơn vị hành chính dạng cây, hỗ trợ cả cơ cấu **ba cấp** (Tỉnh – Quận/Huyện – Phường/Xã) và **hai cấp** (Tỉnh – Phường/Xã, áp dụng từ 01/07/2025). Dữ liệu khởi tạo theo cơ cấu hai cấp. |
| 8 | Thanh toán trực tuyến qua cổng **VNPay** (môi trường sandbox). Khách **thanh toán toàn bộ ngay khi đặt**. |
| 9 | Hoa hồng **10% toàn sàn** trên giá trị dịch vụ, trừ vào phần đối tác nhận. Quy tắc hoa hồng được tham số hóa (mục 5E). Sàn **đối soát và chi trả cho đối tác vào Thứ Hai hằng tuần** (mục 7.11). |
| 10 | Công nghệ: Next.js (React) + TypeScript + Tailwind CSS; PostgreSQL (Neon); Prisma ORM; Auth.js; Nodemailer (gửi email qua SMTP); triển khai trên Vercel. |

---

## 2. Quy ước đặt tên

| Thứ | Quy ước | Ví dụ |
|---|---|---|
| Tên bảng | tiếng Anh, `snake_case`, số nhiều | `order_items` |
| Tên cột trong database | `snake_case` | `total_amount` |
| Tên trong code TypeScript/Prisma | `camelCase`, ánh xạ sang cột bằng `@map` | `totalAmount` ↔ `total_amount` |
| Model Prisma | `PascalCase` số ít | `OrderItem` → bảng `order_items` |
| Khóa chính | `id` kiểu `uuid`, tự sinh | |
| Khóa ngoại | `<tên bảng số ít>_id` | `partner_id` |
| Thời gian | `timestamptz` (lưu giờ UTC, hiển thị theo `Asia/Ho_Chi_Minh`), tên đuôi `_at` | `created_at`, `paid_at` |
| Tiền | số nguyên **VND** (`integer`), tên đuôi `_amount` hoặc `price` | `total_amount = 1250000` |
| Cờ đúng/sai | tiền tố `is_` / `has_` | `is_active`, `has_insurance` |
| Danh sách giá trị cố định (trạng thái, loại) | `varchar` + `CHECK` (ràng buộc kiểm tra giá trị), **không dùng enum PostgreSQL** | `status IN ('active','locked')` |
| Danh sách hay thay đổi, cần quản lý | bảng danh mục riêng | `payment_gateways` |

Mọi bảng chính đều có `created_at`, `updated_at`. Bảng chỉ thêm, không sửa (lịch sử, giao dịch) chỉ cần `created_at`.

---

## 3. Vai trò và quyền

| Vai trò | `users.role` | Được làm |
|---|---|---|
| Khách vãng lai | (chưa đăng nhập) | Xem trang chủ, tìm kiếm, lọc, so sánh, xem chi tiết đối tác/nhân viên/đánh giá. Không thêm giỏ, không đặt, **không thấy SĐT nhân viên**. "Đã xem" lưu ở trình duyệt (localStorage). |
| Khách hàng | `customer` | Như trên, cộng: hồ sơ cá nhân, hồ sơ người được chăm sóc, giỏ hàng, voucher, đặt lịch, thanh toán, xem/hủy lịch hẹn, đánh giá, wishlist (danh sách yêu thích). |
| Đối tác | `partner` | Hồ sơ đơn vị và tài khoản nhận tiền, khu vực phục vụ + phí di chuyển, dịch vụ & bảng giá, nhân viên + lịch rảnh, xác nhận/từ chối đơn, phân công nhân viên, đánh dấu hoàn thành, xem đánh giá, thống kê và các kỳ đối soát của mình. Trước khi được admin duyệt chỉ xem được trang "Đang chờ duyệt". |
| Admin | `admin` | Duyệt/khóa đối tác, khóa khách hàng, CRUD (thêm/xem/sửa/xóa) danh mục dịch vụ, khuyến mãi, voucher, quy tắc hoa hồng, cấu hình; quản lý mọi đơn (hủy, hoàn tiền); đối soát và xác nhận chi trả cho đối tác; dashboard thống kê. |

Quy tắc bảo mật:
- Mật khẩu được băm bằng bcrypt. Phiên đăng nhập quản lý bằng Auth.js theo cơ chế JWT, lưu trong cookie HttpOnly.
- **Mọi API đều kiểm tra quyền ở server** (middleware + từng route). Đối tác chỉ đọc/sửa được dữ liệu có `partner_id` của mình. Khách chỉ đọc/sửa được dữ liệu có `customer_id` của mình.
- Tài khoản `locked` không đăng nhập được. Đối tác `locked`/`pending`/`rejected` không hiện trên sàn.
- Khóa bí mật của cổng thanh toán, tài khoản gửi email và chuỗi kết nối cơ sở dữ liệu chỉ lưu trong biến môi trường, không đưa vào mã nguồn.

---

## 4. Danh sách bảng (23 bảng, 6 nhóm)

| Nhóm | Bảng |
|---|---|
| A. Tài khoản & địa chỉ | `users`, `administrative_units`, `care_recipients` |
| B. Đối tác & dịch vụ | `service_categories`, `partners`, `partner_service_areas`, `services` |
| C. Nhân viên chăm sóc | `caregivers`, `caregiver_services`, `caregiver_weekly_availability` |
| D. Giỏ hàng & đơn | `cart_items`, `orders`, `order_items`, `order_status_history` |
| E. Thanh toán, hoa hồng, đối soát | `payment_gateways`, `payments`, `commission_rules`, `partner_payouts` |
| F. Khuyến mãi, đánh giá, cấu hình | `promotions`, `vouchers`, `reviews`, `wishlists`, `system_settings` |

### Ánh xạ chức năng – bảng dữ liệu

| Chức năng | Bảng dữ liệu |
|---|---|
| Slider/khuyến mãi/flash sale | `promotions` (`show_on_home`, `is_flash_sale`) |
| Sản phẩm nổi bật/bán chạy | `partners.completed_order_count`, `services.sold_count`, `rating_avg` |
| Giá, giá giảm, % giảm | `services.price` + `promotions` |
| Chi tiết, liên quan, đánh giá | `partners`, `services`, `caregivers`, `reviews` |
| Tìm kiếm, lọc, sắp xếp | mục 7.1 |
| So sánh giá | mục 7.2 |
| Giỏ hàng, voucher, gợi ý bổ sung | `cart_items`, `vouchers`, các gói khác cùng đối tác |
| Khách hàng: hồ sơ, đã mua, trạng thái, wishlist | `users`, `care_recipients`, `orders`, `wishlists` (đã xem: localStorage) |
| Chặn trùng lịch nhân viên | `order_items` (exclusion constraint), `caregiver_weekly_availability` |
| Admin CRUD, quản lý đơn, thống kê | toàn bộ bảng + `order_status_history` |
| Thanh toán trực tuyến | `payments`, `payment_gateways` |
| Đối soát hoa hồng, chi trả cho đối tác | `partner_payouts`, `orders.payout_id` |
| API địa chỉ / tính phí | `administrative_units` (nạp từ API đơn vị hành chính) + `partner_service_areas.travel_fee_per_session` |
| Email thông báo | mục 7.12 |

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
| role | varchar(20) | NN, CHECK | `customer` · `partner` · `admin` |
| status | varchar(20) | NN, mặc định `active` | `active` · `locked` |
| locked_reason | text | ? | |
| last_login_at | timestamptz | ? | |
| created_at, updated_at | timestamptz | NN | |

#### `administrative_units`: đơn vị hành chính (dạng cây)
| Cột | Kiểu | Ràng buộc | Ghi chú |
|---|---|---|---|
| code | varchar(10) | PK | mã đơn vị hành chính |
| name | varchar(100) | NN | |
| level | varchar(20) | NN, CHECK | `province` (tỉnh/thành phố) · `district` (quận/huyện) · `ward` (phường/xã) |
| parent_code | varchar(10) | FK → administrative_units, ? | đơn vị cấp trên; trống với cấp tỉnh |

Bảng hỗ trợ cả cơ cấu **ba cấp** (Tỉnh → Quận/Huyện → Phường/Xã) và **hai cấp** (Tỉnh → Phường/Xã, phường/xã trỏ thẳng lên tỉnh). Dữ liệu khởi tạo theo cơ cấu hai cấp (mục 8).

#### `care_recipients`: người được chăm sóc (khách lưu sẵn để đặt nhanh)
| Cột | Kiểu | Ràng buộc | Ghi chú |
|---|---|---|---|
| id | uuid | PK | |
| customer_id | uuid | FK → users, NN | |
| full_name | varchar(120) | NN | |
| relationship | varchar(50) | ? | "Mẹ", "Bố", "Ông"… |
| birth_year | smallint | ? | |
| gender | varchar(10) | CHECK | `male` · `female` · `other` |
| mobility_level | varchar(20) | CHECK | `independent` (tự đi lại) · `assisted` (cần hỗ trợ) · `bedridden` (nằm một chỗ) |
| medical_notes | text | ? | bệnh nền, thuốc |
| special_notes | text | ? | thói quen, lưu ý |
| province_code | varchar(10) | FK → administrative_units, NN | cấp tỉnh |
| district_code | varchar(10) | FK → administrative_units, ? | cấp quận/huyện; trống với cơ cấu hai cấp |
| ward_code | varchar(10) | FK → administrative_units, NN | cấp phường/xã |
| street_address | varchar(255) | NN | số nhà, đường |
| deleted_at | timestamptz | ? | xóa mềm. Đơn cũ lưu bản sao nên không bị ảnh hưởng. |
| created_at, updated_at | | | |

### B. Đối tác & dịch vụ

#### `service_categories`: loại dịch vụ
| Cột | Kiểu | Ràng buộc | Ghi chú |
|---|---|---|---|
| id | uuid | PK | |
| name | varchar(100) | NN | "Chăm sóc theo giờ", "Chăm sóc tại nhà dài hạn", "Vật lý trị liệu"… |
| slug | varchar(120) | UQ | chuỗi không dấu dùng trên URL |
| description | text | ? | |
| icon_url | text | ? | |
| sort_order | int | mặc định 0 | |
| is_active | boolean | mặc định true | |
| created_at, updated_at | | | |

#### `partners`: đơn vị cung cấp dịch vụ (bên thứ 3)
| Cột | Kiểu | Ràng buộc | Ghi chú |
|---|---|---|---|
| id | uuid | PK | |
| owner_user_id | uuid | FK → users, UQ, NN | tài khoản role `partner` |
| name | varchar(150) | NN | |
| slug | varchar(170) | UQ | |
| logo_url, cover_image_url | text | ? | |
| gallery_urls | text[] | mặc định rỗng | ảnh trang chi tiết |
| description | text | ? | |
| phone, email | varchar | ? | liên hệ đơn vị |
| tax_code | varchar(20) | ? | mã số thuế |
| business_license_url | text | ? | giấy phép, admin xem khi duyệt |
| founded_year | smallint | ? | |
| head_office_address | varchar(255) | ? | |
| province_code | varchar(10) | FK → administrative_units, ? | tỉnh/thành phố đặt trụ sở |
| bank_name | varchar(100) | ? | ngân hàng nhận tiền đối soát |
| bank_account_number | varchar(30) | ? | |
| bank_account_name | varchar(120) | ? | |
| has_insurance | boolean | mặc định false | so sánh: bảo hiểm |
| insurance_note | text | ? | |
| cancellation_policy_note | text | ? | mô tả chính sách hủy để hiển thị. Quy tắc hoàn tiền áp dụng theo mục 7.5. |
| status | varchar(20) | NN, CHECK, mặc định `pending` | `pending` · `approved` · `rejected` · `locked` |
| rejection_reason | text | ? | |
| approved_at | timestamptz | ? | |
| approved_by | uuid | FK → users, ? | admin duyệt |
| rating_avg | numeric(2,1) | mặc định 0 | giá trị tính sẵn, cập nhật khi có đánh giá |
| rating_count | int | mặc định 0 | |
| completed_order_count | int | mặc định 0 | dùng cho "bán chạy" |
| created_at, updated_at | | | |

#### `partner_service_areas`: khu vực đối tác phục vụ + phí di chuyển
| Cột | Kiểu | Ràng buộc | Ghi chú |
|---|---|---|---|
| id | uuid | PK | |
| partner_id | uuid | FK → partners, NN | |
| area_code | varchar(10) | FK → administrative_units, NN | đơn vị phục vụ, ở cấp bất kỳ: tỉnh = phục vụ cả tỉnh, quận/huyện = cả quận/huyện, phường/xã = riêng phường/xã đó |
| travel_fee_per_session | int | NN, mặc định 0, ≥ 0 | phí di chuyển mỗi buổi (VND) |
| | | UQ (partner_id, area_code) | |

#### `services`: gói dịch vụ
| Cột | Kiểu | Ràng buộc | Ghi chú |
|---|---|---|---|
| id | uuid | PK | |
| partner_id | uuid | FK → partners, NN | |
| category_id | uuid | FK → service_categories, NN | |
| name | varchar(150) | NN | |
| slug | varchar(170) | UQ (partner_id, slug) | |
| short_description | varchar(300) | ? | dòng mô tả trên thẻ |
| description | text | ? | |
| image_url | text | ? | |
| included_features | text[] | mặc định rỗng | "Hỗ trợ tắm gội", "Nấu ăn"… để so sánh ✓/✗ |
| pricing_unit | varchar(20) | NN, CHECK | `hour` (theo giờ) · `session` (theo buổi, thời lượng cố định) |
| price | int | NN, ≥ 0 | giá mỗi giờ (`hour`) hoặc mỗi buổi (`session`) |
| session_minutes | int | ? | bắt buộc với `session`: thời lượng 1 buổi |
| min_hours | smallint | ? | bắt buộc với `hour`: số giờ tối thiểu mỗi buổi |
| max_hours | smallint | ? | bắt buộc với `hour`: số giờ tối đa mỗi buổi |
| status | varchar(20) | NN, CHECK, mặc định `active` | `active` · `hidden` |
| sold_count | int | mặc định 0 | dùng cho "bán chạy" |
| created_at, updated_at | | | |

CHECK bổ sung: `pricing_unit='hour'` thì phải có `min_hours ≤ max_hours`; `pricing_unit='session'` thì phải có `session_minutes`.

### C. Nhân viên chăm sóc

#### `caregivers`
| Cột | Kiểu | Ràng buộc | Ghi chú |
|---|---|---|---|
| id | uuid | PK | |
| partner_id | uuid | FK → partners, NN | |
| full_name | varchar(120) | NN | |
| avatar_url | text | ? | |
| gender | varchar(10) | NN, CHECK | `male` · `female` · `other` |
| birth_year | smallint | ? | |
| years_experience | smallint | NN, mặc định 0 | bộ lọc kinh nghiệm |
| bio | text | ? | |
| skills | text[] | mặc định rỗng | |
| certificates | text[] | mặc định rỗng | tên các chứng chỉ |
| phone | varchar(20) | ? | **chỉ hiện** cho khách có đơn đã xác nhận với nhân viên này |
| status | varchar(20) | NN, CHECK, mặc định `active` | `active` · `inactive` |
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

### D. Giỏ hàng & đơn

#### `cart_items`: giỏ hàng (mỗi khách 1 giỏ, mọi dòng cùng 1 đối tác, mỗi dòng 1 buổi)
| Cột | Kiểu | Ràng buộc | Ghi chú |
|---|---|---|---|
| id | uuid | PK | |
| customer_id | uuid | FK → users, NN | |
| partner_id | uuid | FK → partners, NN | dùng để chặn giỏ có 2 đối tác |
| service_id | uuid | FK → services, NN | |
| caregiver_id | uuid | FK → caregivers, ? | trống = để đối tác phân công |
| start_at | timestamptz | NN | ngày giờ bắt đầu buổi |
| quantity | smallint | NN, mặc định 1 | `hour`: số giờ của buổi (trong khoảng `min_hours`–`max_hours`) · `session`: luôn 1 |
| created_at, updated_at | | | |

#### `orders`: đơn đặt lịch (1 giỏ thanh toán = 1 đơn)
| Cột | Kiểu | Ràng buộc | Ghi chú |
|---|---|---|---|
| id | uuid | PK | |
| order_code | varchar(20) | UQ, NN | ví dụ `GG261217-A7K2` |
| customer_id | uuid | FK → users, NN | |
| partner_id | uuid | FK → partners, NN | |
| status | varchar(30) | NN, CHECK | xem mục 7.6 |
| payment_status | varchar(30) | NN, CHECK, mặc định `unpaid` | `unpaid` · `paid` · `partially_refunded` · `refunded` |
| **Bản sao người được chăm sóc** | | | |
| care_recipient_id | uuid | FK → care_recipients, ? | |
| recipient_name | varchar(120) | NN | |
| recipient_birth_year | smallint | ? | |
| recipient_gender | varchar(10) | ? | |
| recipient_mobility_level | varchar(20) | ? | |
| recipient_medical_notes | text | ? | |
| **Bản sao địa chỉ** | | | |
| province_code | varchar(10) | FK → administrative_units, NN | cấp tỉnh |
| district_code | varchar(10) | FK → administrative_units, ? | cấp quận/huyện; trống với cơ cấu hai cấp |
| ward_code | varchar(10) | FK → administrative_units, NN | cấp phường/xã |
| street_address | varchar(255) | NN | |
| full_address | text | NN | chuỗi đầy đủ để hiển thị |
| **Liên hệ** | | | |
| contact_name | varchar(120) | NN | |
| contact_phone | varchar(20) | NN | |
| customer_note | text | ? | |
| **Tiền (bản sao lúc đặt)** | | | |
| subtotal_amount | int | NN | tổng giá gốc |
| promotion_discount_amount | int | NN, mặc định 0 | |
| voucher_id | uuid | FK → vouchers, ? | |
| voucher_code | varchar(50) | ? | |
| voucher_discount_amount | int | NN, mặc định 0 | |
| voucher_funded_by | varchar(20) | ? | `platform` · `partner` |
| travel_fee_amount | int | NN, mặc định 0 | |
| total_amount | int | NN | khách phải trả |
| commission_amount | int | NN, mặc định 0 | tổng hoa hồng sàn |
| partner_payout_amount | int | NN, mặc định 0 | đối tác thực nhận |
| **Chính sách hủy (bản sao lúc đặt)** | | | |
| free_cancel_hours | smallint | NN | |
| late_cancel_refund_percent | smallint | NN | |
| **Theo dõi** | | | |
| paid_amount | int | NN, mặc định 0 | |
| refunded_amount | int | NN, mặc định 0 | |
| payment_expires_at | timestamptz | ? | quá hạn chưa trả thì đơn hết hạn |
| payout_id | uuid | FK → partner_payouts, ? | kỳ đối soát chứa đơn này |
| confirmed_at, completed_at, cancelled_at | timestamptz | ? | |
| cancelled_by | uuid | FK → users, ? | |
| cancel_reason, reject_reason | text | ? | |
| created_at, updated_at | | | |

#### `order_items`: từng buổi trong đơn (nơi chặn trùng lịch)
| Cột | Kiểu | Ràng buộc | Ghi chú |
|---|---|---|---|
| id | uuid | PK | |
| order_id | uuid | FK → orders, NN | |
| service_id | uuid | FK → services, NN | |
| caregiver_id | uuid | FK → caregivers, ? | khách chọn, hoặc đối tác phân công |
| service_name | varchar(150) | NN | bản sao |
| category_id | uuid | FK → service_categories, NN | bản sao |
| pricing_unit | varchar(20) | NN | bản sao |
| **Thời gian** | | | |
| start_at | timestamptz | NN | |
| end_at | timestamptz | NN, > start_at | |
| blocked_until | timestamptz | NN, ≥ end_at | `end_at + booking.buffer_minutes` (thời gian di chuyển giữa 2 ca) |
| time_range | tstzrange | cột tự sinh từ `[start_at, blocked_until)` | |
| status | varchar(20) | NN, CHECK, mặc định `scheduled` | `scheduled` · `completed` · `cancelled` |
| **Tiền (bản sao lúc đặt)** | | | |
| quantity | smallint | NN | số giờ (`hour`) hoặc 1 (`session`) |
| unit_price | int | NN | giá gốc mỗi đơn vị |
| promotion_id | uuid | FK → promotions, ? | |
| discounted_unit_price | int | NN | giá sau khuyến mãi |
| line_subtotal | int | NN | `unit_price × quantity` |
| line_promotion_discount | int | NN, mặc định 0 | |
| line_voucher_discount | int | NN, mặc định 0 | phần voucher chia cho dòng này |
| line_travel_fee | int | NN, mặc định 0 | |
| line_total | int | NN | |
| commission_rule_id | uuid | FK → commission_rules, ? | |
| commission_type | varchar(20) | NN | bản sao `percent` · `fixed` |
| commission_value | numeric(12,2) | NN | bản sao |
| commission_base_amount | int | NN | |
| commission_amount | int | NN | |
| created_at, updated_at | | | |

Ràng buộc chống trùng lịch, khai báo bằng SQL trong migration:
```sql
CREATE EXTENSION IF NOT EXISTS btree_gist;
ALTER TABLE order_items ADD CONSTRAINT no_caregiver_overlap
  EXCLUDE USING gist (caregiver_id WITH =, time_range WITH &&)
  WHERE (status <> 'cancelled' AND caregiver_id IS NOT NULL);
```
Ràng buộc này bảo đảm ở mức cơ sở dữ liệu rằng một nhân viên không có hai buổi chưa hủy có khung thời gian giao nhau (toán tử `&&`), kể cả khi các giao dịch đặt lịch diễn ra đồng thời.

#### `order_status_history`: nhật ký đổi trạng thái đơn
| Cột | Kiểu | Ràng buộc | Ghi chú |
|---|---|---|---|
| id | uuid | PK | |
| order_id | uuid | FK → orders, NN | |
| from_status | varchar(30) | ? | |
| to_status | varchar(30) | NN | |
| changed_by | uuid | FK → users, ? | trống = hệ thống tự đổi |
| note | text | ? | |
| created_at | timestamptz | NN | |

### E. Thanh toán, hoa hồng, đối soát

#### `payment_gateways`: danh mục cổng thanh toán
| Cột | Kiểu | Ràng buộc | Ghi chú |
|---|---|---|---|
| code | varchar(30) | PK | `vnpay`, `manual` (ghi nhận thủ công) |
| name | varchar(100) | NN | |
| logo_url | text | ? | |
| is_active | boolean | mặc định true | tắt cổng mà không xóa |
| sort_order | int | mặc định 0 | |

Khóa bí mật của cổng không lưu ở bảng này mà lưu trong biến môi trường.

#### `payments`: giao dịch thanh toán và hoàn tiền
| Cột | Kiểu | Ràng buộc | Ghi chú |
|---|---|---|---|
| id | uuid | PK | |
| order_id | uuid | FK → orders, NN | |
| gateway_code | varchar(30) | FK → payment_gateways, NN | |
| type | varchar(20) | NN, CHECK | `payment` (thanh toán) · `refund` (hoàn tiền) |
| amount | int | NN, > 0 | |
| status | varchar(20) | NN, CHECK, mặc định `pending` | `pending` · `succeeded` · `failed` · `cancelled` |
| txn_ref | varchar(50) | UQ, NN | mã giao dịch hệ thống gửi sang cổng (`vnp_TxnRef`) |
| gateway_txn_no | varchar(50) | ? | mã giao dịch cổng trả về (`vnp_TransactionNo`) |
| bank_code | varchar(20) | ? | |
| response_code | varchar(10) | ? | `00` = thành công |
| refund_of_payment_id | uuid | FK → payments, ? | giao dịch hoàn tiền trỏ về giao dịch gốc |
| raw_response | jsonb | ? | dữ liệu cổng gửi về, phục vụ tra soát |
| paid_at | timestamptz | ? | |
| created_at, updated_at | | | |

Một đơn có thể có nhiều giao dịch: các lần thanh toán thất bại trước khi thành công, và các lần hoàn tiền.

#### `commission_rules`: quy tắc hoa hồng
| Cột | Kiểu | Ràng buộc | Ghi chú |
|---|---|---|---|
| id | uuid | PK | |
| name | varchar(100) | NN | |
| partner_id | uuid | FK → partners, ? | |
| category_id | uuid | FK → service_categories, ? | cả hai trống = toàn sàn |
| calc_type | varchar(20) | NN, CHECK | `percent` (theo %) · `fixed` (số tiền cố định mỗi dòng đơn) |
| rate_value | numeric(12,2) | NN, ≥ 0 | `percent`: 10 nghĩa là 10% · `fixed`: số VND |
| effective_from | timestamptz | NN | |
| effective_to | timestamptz | ? | trống = không hết hạn |
| is_active | boolean | mặc định true | |
| note | text | ? | |
| created_at, updated_at | | | |

Dữ liệu mặc định: 1 dòng toàn sàn, `percent`, 10.

#### `partner_payouts`: kỳ đối soát và chi trả cho đối tác
| Cột | Kiểu | Ràng buộc | Ghi chú |
|---|---|---|---|
| id | uuid | PK | |
| partner_id | uuid | FK → partners, NN | |
| period_start | date | NN | ngày đầu kỳ (giờ Việt Nam) |
| period_end | date | NN, ≥ period_start | ngày cuối kỳ |
| order_count | int | NN | số đơn trong kỳ |
| gross_amount | int | NN | tổng `total_amount` các đơn trong kỳ |
| commission_amount | int | NN | tổng hoa hồng sàn |
| payout_amount | int | NN | tổng `partner_payout_amount`, số tiền chuyển cho đối tác |
| status | varchar(20) | NN, CHECK, mặc định `pending` | `pending` (chờ chuyển) · `paid` (đã chuyển) · `cancelled` |
| paid_at | timestamptz | ? | |
| paid_by | uuid | FK → users, ? | admin xác nhận đã chuyển |
| transfer_reference | varchar(100) | ? | mã giao dịch chuyển khoản |
| note | text | ? | |
| created_at, updated_at | | | |
| | | UQ (partner_id, period_start) | mỗi đối tác 1 kỳ đối soát cho mỗi chu kỳ |

### F. Khuyến mãi, đánh giá, cấu hình

#### `promotions`: khuyến mãi tự áp vào giá (gồm flash sale và slider)
| Cột | Kiểu | Ràng buộc | Ghi chú |
|---|---|---|---|
| id | uuid | PK | |
| name | varchar(150) | NN | |
| description | text | ? | |
| banner_image_url | text | ? | |
| show_on_home | boolean | mặc định false | hiện trên slider trang chủ |
| is_flash_sale | boolean | mặc định false | hiện đồng hồ đếm ngược |
| discount_type | varchar(20) | NN, CHECK | `percent` · `fixed` |
| discount_value | numeric(12,2) | NN, > 0 | |
| max_discount_amount | int | ? | trần giảm khi tính theo % |
| partner_id | uuid | FK → partners, ? | phạm vi áp dụng: |
| category_id | uuid | FK → service_categories, ? | để trống cả ba = toàn sàn |
| service_id | uuid | FK → services, ? | |
| funded_by | varchar(20) | NN, CHECK | `platform` (sàn chịu) · `partner` (đối tác chịu) |
| usage_limit | int | ? | số lượt tối đa (flash sale) |
| used_count | int | mặc định 0 | |
| starts_at, ends_at | timestamptz | NN, ends > starts | |
| is_active | boolean | mặc định true | |
| sort_order | int | mặc định 0 | |
| created_by | uuid | FK → users, NN | quản trị viên tạo |
| created_at, updated_at | | | |

#### `vouchers`: mã giảm giá khách tự nhập
| Cột | Kiểu | Ràng buộc | Ghi chú |
|---|---|---|---|
| id | uuid | PK | |
| code | varchar(50) | UQ, NN | lưu chữ HOA |
| name | varchar(150) | NN | |
| description | text | ? | |
| discount_type | varchar(20) | NN, CHECK | `percent` · `fixed` |
| discount_value | numeric(12,2) | NN, > 0 | |
| max_discount_amount | int | ? | |
| min_order_amount | int | NN, mặc định 0 | |
| partner_id | uuid | FK → partners, ? | chỉ dùng cho 1 đối tác |
| category_id | uuid | FK → service_categories, ? | chỉ tính trên gói thuộc loại này |
| funded_by | varchar(20) | NN, CHECK | `platform` · `partner` |
| usage_limit_total | int | ? | tổng lượt |
| usage_limit_per_user | int | ? , mặc định 1 | |
| used_count | int | mặc định 0 | |
| starts_at, ends_at | timestamptz | NN | |
| is_active | boolean | mặc định true | |
| created_by | uuid | FK → users, NN | |
| created_at, updated_at | | | |

Số lượt một khách đã dùng = số đơn của khách có `voucher_id` này và trạng thái **không** thuộc `cancelled`/`expired`/`rejected`.

#### `reviews`: đánh giá đối tác và nhân viên
| Cột | Kiểu | Ràng buộc | Ghi chú |
|---|---|---|---|
| id | uuid | PK | |
| order_id | uuid | FK → orders, NN | |
| customer_id | uuid | FK → users, NN | |
| partner_id | uuid | FK → partners, NN | |
| caregiver_id | uuid | FK → caregivers, ? | có khi `target_type = caregiver` |
| target_type | varchar(20) | NN, CHECK | `partner` · `caregiver` |
| rating | smallint | NN, CHECK 1–5 | |
| comment | text | ? | |
| partner_reply | text | ? | phản hồi của đối tác (mục 10) |
| replied_at | timestamptz | ? | |
| is_hidden | boolean | mặc định false | admin ẩn đánh giá vi phạm |
| created_at, updated_at | | | |

Không trùng: mỗi đơn 1 đánh giá đối tác (UQ `order_id` khi `target_type='partner'`) và mỗi nhân viên trong đơn 1 đánh giá (UQ `order_id, caregiver_id` khi `target_type='caregiver'`).

#### `wishlists`: đối tác yêu thích
| Cột | Kiểu | Ràng buộc |
|---|---|---|
| customer_id | uuid | FK → users, PK (ghép) |
| partner_id | uuid | FK → partners, PK (ghép) |
| created_at | timestamptz | NN |

#### `system_settings`: cấu hình dạng khóa–giá trị
| Cột | Kiểu | Ràng buộc | Ghi chú |
|---|---|---|---|
| key | varchar(100) | PK | |
| value | jsonb | NN | |
| description | text | ? | |
| updated_by | uuid | FK → users, ? | |
| updated_at | timestamptz | NN | |

---

## 6. Cấu hình mặc định (`system_settings`)

Các tham số dưới đây do quản trị viên điều chỉnh. Mã nguồn đọc giá trị từ bảng cấu hình, không ghi cố định.

| key | Mặc định | Ý nghĩa |
|---|---|---|
| `booking.payment_expire_minutes` | 15 | Đơn chưa thanh toán sau bao lâu thì hết hạn, nhả lịch nhân viên |
| `booking.min_lead_hours` | 12 | Buổi phải bắt đầu sau thời điểm đặt ít nhất bao nhiêu giờ |
| `booking.max_advance_days` | 90 | Đặt trước tối đa bao nhiêu ngày |
| `booking.buffer_minutes` | 30 | Khoảng nghỉ/di chuyển bắt buộc giữa 2 ca của 1 nhân viên |
| `booking.partner_confirm_hours` | 24 | Đối tác phải xác nhận trong bao lâu, quá hạn thì tự từ chối và hoàn tiền |
| `cancel.free_cancel_hours` | 24 | Hủy trước buổi sớm nhất ≥ bao nhiêu giờ thì hoàn 100% |
| `cancel.late_refund_percent` | 50 | Hủy muộn hơn mức trên thì hoàn bao nhiêu % |
| `cart.max_items` | 10 | Số dòng tối đa trong giỏ |
| `compare.max_items` | 3 | Số đối tác so sánh tối đa |
| `review.allow_days_after_completed` | 30 | Được đánh giá trong bao nhiêu ngày sau khi hoàn thành |
| `order.code_prefix` | "GG" | Tiền tố mã đơn |
| `payout.cycle` | "weekly" | Chu kỳ đối soát: `weekly` · `monthly` |
| `payout.weekday` | 1 | Ngày đối soát trong tuần (1 = Thứ Hai) |

---

## 7. Quy tắc nghiệp vụ

### 7.1. Tìm kiếm, lọc, sắp xếp (trang 02)

Một đối tác **được hiện** khi thỏa cả 3 điều kiện sau:
- `partners.status = 'approved'`;
- tài khoản chủ không bị `locked`;
- có ít nhất 1 `services.status = 'active'` thuộc danh mục đang `is_active`.

| # | Bộ lọc | Điều kiện |
|---|---|---|
| 1 | Từ khóa | tên đối tác, tên gói hoặc tên loại dịch vụ chứa từ khóa (không phân biệt hoa thường, không dấu) |
| 2 | Khu vực | khách chọn đơn vị X (cấp bất kỳ); đối tác khớp khi có dòng `partner_service_areas` với `area_code` = X, hoặc là đơn vị cấp trên của X, hoặc là đơn vị cấp dưới của X |
| 3 | Loại dịch vụ | có gói active thuộc `category_id` chọn |
| 4 | Khoảng giá | **giá từ** (giá sau khuyến mãi thấp nhất trong các gói phù hợp) nằm trong [min, max] |
| 5 | Số sao | `partners.rating_avg ≥` mức chọn |
| 6 | Giới tính nhân viên | có nhân viên `active` đúng giới tính, làm được gói phù hợp |
| 7 | Kinh nghiệm nhân viên | có nhân viên `years_experience ≥` mức chọn |
| 8 | Ngày giờ trống | có ít nhất 1 nhân viên rảnh khung giờ đó (theo mục 7.4, bước 2–3) |
| 9 | Có bảo hiểm | `has_insurance = true` |
| 10 | Đang khuyến mãi | có gói đang được áp khuyến mãi |

Sắp xếp: phù hợp nhất (mặc định: điểm sao × số đánh giá) · giá tăng dần · giá giảm dần · đánh giá cao nhất · bán chạy (`completed_order_count`) · mới nhất.
Phân trang 12 đối tác/trang. Không có kết quả thì gợi ý bỏ bớt bộ lọc.

### 7.2. So sánh giá (trang 03)
- Chọn **2 đến `compare.max_items`** đối tác, bắt buộc **cùng một loại dịch vụ**. Danh sách so sánh lưu ở trình duyệt.
- Các dòng so sánh: giá theo giờ thấp nhất · giá theo buổi thấp nhất · **tổng tiền mẫu** · phí di chuyển (theo khu vực khách đang chọn) · dịch vụ kèm (`included_features`, hiện ✓/✗ trên tập gộp của các đối tác) · chính sách hủy · bảo hiểm · điểm sao + số đánh giá · số nhân viên.
- Tổng tiền mẫu = 1 buổi 4 giờ với gói theo giờ rẻ nhất, cộng phí di chuyển 1 buổi. Đối tác có **tổng tiền mẫu thấp nhất** được tô xanh. Bằng nhau thì tô cả hai.

### 7.3. Cách tính tiền

**Bước 1. Số lượng và thời lượng mỗi dòng**

| pricing_unit | quantity | Thời lượng buổi |
|---|---|---|
| `hour` | số giờ khách chọn, trong [`min_hours`, `max_hours`] | `quantity × 60` phút |
| `session` | 1 | `session_minutes` |

**Bước 2. Khuyến mãi (tự áp, mỗi dòng tối đa 1 khuyến mãi, không cộng dồn)**
- Một khuyến mãi áp được cho gói khi thỏa hết:
  - đang `is_active`;
  - thời điểm hiện tại nằm trong [`starts_at`, `ends_at`);
  - chưa hết lượt (`used_count < usage_limit`);
  - đúng phạm vi: trùng `service_id`, hoặc (`service_id` trống và `partner_id` trống/trùng và `category_id` trống/trùng).
- Giảm mỗi đơn vị: `percent` → `floor(unit_price × value / 100)`, có trần `max_discount_amount` · `fixed` → `value`. Giá sau giảm không âm.
- Có nhiều khuyến mãi áp được thì chọn cái **giảm nhiều nhất**.
- `line_promotion_discount = (unit_price − discounted_unit_price) × quantity`.
- % giảm hiển thị trên thẻ = `round((unit_price − discounted_unit_price) / unit_price × 100)`.

**Bước 3. Phí di chuyển**
- Tìm dòng `partner_service_areas` khớp với địa chỉ theo thứ tự cụ thể nhất: `ward_code` → `district_code` → `province_code`. Không có dòng nào nghĩa là đối tác **không phục vụ** địa chỉ này, chặn đặt.
- `line_travel_fee = travel_fee_per_session` (mỗi dòng là 1 buổi).

**Bước 4. Voucher (tối đa 1 mã/đơn)**
- Mã hợp lệ khi thỏa hết:
  - đang `is_active` và trong thời hạn;
  - còn lượt tổng và còn lượt của khách;
  - `partner_id` trống hoặc trùng đối tác của giỏ;
  - giá trị đủ điều kiện ≥ `min_order_amount`. Giá trị đủ điều kiện = tổng `(line_subtotal − line_promotion_discount)` của các dòng đúng `category_id`; nếu mã không giới hạn loại thì tính mọi dòng.
- Mức giảm như bước 2 nhưng tính trên giá trị đủ điều kiện, không vượt quá giá trị đó. **Không giảm phí di chuyển.**
- Chia mức giảm cho các dòng đủ điều kiện theo tỉ lệ giá trị, phần lẻ dồn vào dòng cuối, lưu vào `line_voucher_discount`.

**Bước 5. Hoa hồng (mỗi dòng)**
- Chọn quy tắc đang hiệu lực, **cụ thể nhất** thắng. Thứ tự: đối tác + loại dịch vụ → chỉ đối tác → chỉ loại dịch vụ → toàn sàn. Cùng mức cụ thể thì lấy quy tắc có `effective_from` mới nhất.
- `commission_base_amount` = `line_subtotal` − các khoản giảm do **đối tác chịu** (`funded_by='partner'`). Phí di chuyển không tính hoa hồng. Khoản giảm do sàn chịu không làm giảm phần của đối tác.
- `percent` → `floor(base × rate / 100)` · `fixed` → `rate`, không vượt `base`.

**Bước 6. Tổng đơn**
```
line_total            = line_subtotal − line_promotion_discount − line_voucher_discount + line_travel_fee
subtotal_amount       = Σ line_subtotal
travel_fee_amount     = Σ line_travel_fee
total_amount          = Σ line_total
commission_amount     = Σ commission_amount
partner_payout_amount = Σ commission_base_amount − commission_amount + travel_fee_amount
```
- Doanh thu sàn = `commission_amount − các khoản giảm do sàn chịu`.
- Ví dụ: dịch vụ 400.000đ, phí di chuyển 30.000đ, không giảm giá → khách trả 430.000đ, hoa hồng 40.000đ, đối tác nhận 390.000đ.

Mọi số tiền là số nguyên VND, làm tròn **xuống** (`floor`). Server **tính lại toàn bộ** khi tạo đơn, không tin số tiền trình duyệt gửi lên.

### 7.4. Chặn trùng lịch

Khi thêm vào giỏ, khi tạo đơn và khi đối tác phân công nhân viên, server kiểm tra từng buổi theo thứ tự:

1. **Thời gian hợp lệ:** `start_at` ≥ hiện tại + `booking.min_lead_hours` và ≤ hiện tại + `booking.max_advance_days`. Thời lượng theo mục 7.3 bước 1.
2. **Nhân viên hợp lệ** (nếu đã chọn):
   - thuộc đúng đối tác, `status='active'`;
   - có trong `caregiver_services` của gói;
   - buổi nằm trọn trong một khung `caregiver_weekly_availability` của thứ đó (giờ Việt Nam).
3. **Không trùng ca khác:** không giao với buổi `scheduled` nào của nhân viên đó, tính cả `buffer_minutes`. Tầng ứng dụng kiểm tra trước để trả thông báo lỗi rõ ràng. **Exclusion constraint** (mục 5D) là lớp bảo vệ cuối cùng trước các yêu cầu đặt lịch đồng thời.
4. **Không trùng trong cùng giỏ:** 2 dòng chọn cùng nhân viên mà giao giờ thì báo lỗi. Hai buổi của cùng một người được chăm sóc giao giờ nhau cũng báo lỗi.
5. **Giữ chỗ:**
   - các dòng đơn được tạo ở trạng thái `scheduled` ngay khi tạo đơn, kể cả khi đơn đang chờ thanh toán;
   - đơn quá `payment_expires_at` thì chuyển `expired`, các dòng chuyển `cancelled` để nhả lịch;
   - đơn hết hạn được xử lý ngay trước mỗi lần kiểm tra lịch trống (lazy expiration), không phụ thuộc tác vụ chạy định kỳ.
6. Dòng **chưa chọn nhân viên** thì bỏ qua bước 2–3 lúc đặt. Đối tác **bắt buộc phân công** đủ nhân viên cho mọi dòng trước khi bấm xác nhận, và lúc đó chạy lại bước 2–3.

Trên giao diện, bộ chọn giờ chỉ hiển thị các khung còn trống của nhân viên đã chọn, dùng chung hàm kiểm tra ở bước 2–3.

### 7.5. Hủy và hoàn tiền
- **Khách hủy:**
  - được hủy khi đơn ở `pending_payment`, `pending_confirmation` hoặc `confirmed`, và **chưa tới buổi sớm nhất**;
  - hủy trước buổi sớm nhất ≥ `free_cancel_hours` (bản sao trong đơn) → hoàn 100% `paid_amount`;
  - hủy muộn hơn → hoàn `late_cancel_refund_percent`%.
- **Đối tác từ chối** hoặc quá `partner_confirm_hours` chưa xác nhận → `rejected`, hoàn 100%.
- **Admin hủy** khi có tranh chấp → `cancelled`, admin nhập số tiền hoàn.
- Mỗi lần hoàn tạo 1 dòng `payments` loại `refund`. Ở phiên bản 1.0, giao dịch hoàn tiền do quản trị viên ghi nhận (`status='succeeded'`), không gọi API hoàn tiền của cổng thanh toán.
- Khi hủy, mọi dòng đơn chuyển `cancelled`. Nếu có voucher/khuyến mãi giới hạn lượt thì trả lại lượt (`used_count − 1`).

### 7.6. Trạng thái đơn (`orders.status`)

| Giá trị | Nghĩa |
|---|---|
| `pending_payment` | Chờ thanh toán |
| `pending_confirmation` | Đã thanh toán, chờ đối tác xác nhận |
| `confirmed` | Đối tác đã xác nhận, đã đủ nhân viên |
| `completed` | Đối tác xác nhận đã hoàn thành |
| `cancelled` | Khách hoặc admin hủy |
| `rejected` | Đối tác từ chối hoặc quá hạn xác nhận |
| `expired` | Quá hạn thanh toán |

```
pending_payment ──(VNPay báo thành công)──▶ pending_confirmation ──(đối tác xác nhận)──▶ confirmed ──(đối tác bấm hoàn thành)──▶ completed
      │                                         │                                          │
      └─(quá hạn)─▶ expired                     └─(từ chối / quá hạn)─▶ rejected            └─(khách / admin hủy)─▶ cancelled
```
- Đối tác chỉ bấm hoàn thành được sau giờ kết thúc của buổi muộn nhất trong đơn. Khi đó mọi dòng đơn chuyển `completed`.
- Quy tắc "phải thanh toán mới được xác nhận" **nằm trong code**, không ràng buộc cứng trong cơ sở dữ liệu.
- Mỗi lần đổi trạng thái ghi 1 dòng `order_status_history`. Khi chuyển `completed`: tăng `partners.completed_order_count` và `services.sold_count`.

### 7.7. Thanh toán VNPay sandbox
1. Khách bấm "Thanh toán". Server tạo dòng `payments` (`type='payment'`, `pending`, `txn_ref` mới), dựng URL VNPay có chữ ký HMAC-SHA512 (chuỗi xác thực tạo bằng `vnp_HashSecret`), rồi chuyển khách sang VNPay.
2. **IPN** (Instant Payment Notification) là lời gọi từ máy chủ VNPay tới máy chủ hệ thống, yêu cầu hệ thống được triển khai ở địa chỉ công khai. IPN là **căn cứ duy nhất** để xác nhận kết quả thanh toán. Server xử lý theo thứ tự:
   - kiểm tra chữ ký;
   - kiểm tra `txn_ref` tồn tại và số tiền khớp (VNPay gửi số tiền × 100);
   - giao dịch đã xử lý trước đó thì trả kết quả "đã xử lý", không ghi nhận lần hai;
   - thành công thì cập nhật `payments.status='succeeded'`, `orders.paid_amount`, `payment_status='paid'`, `status='pending_confirmation'`.
3. **Return URL** là trang khách được chuyển về sau khi thanh toán. Trang này chỉ hiển thị kết quả (trang 12), **không** cập nhật cơ sở dữ liệu.
4. Thanh toán thất bại thì `payments.status='failed'`, đơn giữ `pending_payment` để khách thanh toán lại nếu còn hạn.

### 7.8. Đánh giá
- Chỉ khách của đơn được đánh giá, khi đơn đã `completed` và chưa quá `review.allow_days_after_completed` ngày.
- Mỗi đơn có 1 đánh giá đối tác, cộng 1 đánh giá cho mỗi nhân viên trong đơn.
- Lưu đánh giá xong thì tính lại `rating_avg`, `rating_count` của đối tác/nhân viên. Đánh giá bị `is_hidden` không được tính.

### 7.9. Giỏ hàng
- Phải đăng nhập mới thêm vào giỏ được.
- Thêm gói của **đối tác khác** khi giỏ đang có hàng → hỏi khách: "Xóa giỏ hiện tại để thêm?" hoặc "Giữ giỏ".
- Đổi số lượng (số giờ của buổi), đổi ngày giờ, đổi nhân viên, xóa dòng → server tính lại tổng ngay.
- **Gợi ý bổ sung:** các gói active khác của **cùng đối tác**, ưu tiên gói đang khuyến mãi, rồi đến `sold_count` cao.
- Tạo đơn thành công thì xóa giỏ.

### 7.10. Thống kê
| Ai xem | Chỉ số |
|---|---|
| Admin | Doanh thu tổng (`total_amount` đơn `completed`), doanh thu sàn (mục 7.3 bước 6), số đơn theo trạng thái, top đối tác/gói bán chạy, đối tác chờ duyệt, biểu đồ theo ngày/tháng |
| Đối tác | Doanh thu thực nhận, số đơn theo trạng thái, top gói, điểm đánh giá, lịch sắp tới, các kỳ đối soát |

### 7.11. Ghi nhận hoa hồng và đối soát
- **Thu tiền:** khách thanh toán toàn bộ qua VNPay ngay khi đặt, tiền chuyển về tài khoản của sàn. Sàn tạm giữ toàn bộ số tiền cho đến khi đơn hoàn thành.
- **Ghi nhận doanh thu:** hoa hồng chỉ được tính là doanh thu của sàn khi đơn chuyển `completed`. Đơn bị hủy hoặc từ chối trước đó được hoàn tiền theo mục 7.5 và không phát sinh hoa hồng.
- **Kỳ đối soát:** theo `payout.cycle` và `payout.weekday`. Mặc định mỗi Thứ Hai, hệ thống lập kỳ đối soát cho tuần trước, từ Thứ Hai 00:00 đến Chủ nhật 23:59 giờ Việt Nam:
  - gom các đơn `completed` có `completed_at` trong kỳ và chưa có `payout_id`;
  - tạo 1 dòng `partner_payouts` cho mỗi đối tác có đơn, gán `payout_id` cho các đơn đó;
  - `payout_amount = Σ orders.partner_payout_amount`, `commission_amount = Σ orders.commission_amount`.
- Kỳ đối soát được lập khi quản trị viên mở trang đối soát từ ngày đối soát trở đi, không phụ thuộc tác vụ chạy định kỳ.
- **Chi trả:** quản trị viên chuyển khoản cho đối tác ngoài hệ thống theo thông tin `bank_*` của đối tác, sau đó cập nhật `status = 'paid'`, `paid_at`, `transfer_reference`. Đối tác xem được các kỳ đối soát và chi tiết đơn của mình.

### 7.12. Email thông báo
Hệ thống gửi email qua SMTP bằng thư viện Nodemailer. Gửi email thất bại không làm ảnh hưởng đến giao dịch; lỗi được ghi vào log máy chủ.

| Sự kiện | Người nhận | Nội dung chính |
|---|---|---|
| Thanh toán thành công | Khách hàng | Mã đơn, các buổi, nhân viên, tổng tiền |
| Có đơn mới chờ xác nhận | Đối tác | Mã đơn, các buổi, hạn xác nhận |
| Đối tác xác nhận đơn | Khách hàng | Mã đơn, nhân viên được phân công |
| Đơn bị từ chối hoặc bị hủy | Khách hàng | Mã đơn, lý do, số tiền hoàn |
| Kỳ đối soát đã chi trả | Đối tác | Kỳ đối soát, số tiền, mã chuyển khoản |

---

## 8. API địa chỉ
- Nguồn dữ liệu: API công khai về đơn vị hành chính Việt Nam theo cơ cấu hai cấp (34 tỉnh/thành phố).
- Dữ liệu được nạp **một lần** vào `administrative_units` bằng script khởi tạo dữ liệu (seed). Hệ thống truy vấn từ cơ sở dữ liệu nội bộ, không phụ thuộc API bên ngoài khi vận hành.
- Mỗi lần chỉ nạp **một bộ dữ liệu** (hai cấp hoặc ba cấp) để một địa chỉ chỉ có một cách ghi. Chuyển sang bộ ba cấp chỉ cần nạp lại dữ liệu, không thay đổi cấu trúc bảng.
- Ô địa chỉ: chọn Tỉnh → (Quận/Huyện, nếu bộ dữ liệu có cấp này) → Phường/Xã → nhập số nhà, đường.
- Phí di chuyển tính theo mục 7.3 bước 3.

---

## 9. Sơ đồ ERD

**Tổng quan** (khóa chính, khóa ngoại):

![Sơ đồ ERD Gửi Gắm – tổng quan](ERD-tong-quan.png)

**Chi tiết** (đủ cột):

![Sơ đồ ERD Gửi Gắm – chi tiết](ERD-chi-tiet.png)

Ký hiệu: PK là khóa chính, FK là khóa ngoại. Đầu nối dạng chân gà là phía "nhiều", gạch đơn là "bắt buộc một", vòng tròn là "có thể không có".
Tệp nguồn của sơ đồ: `ERD.drawio` (trang *Tổng quan* và trang *Chi tiết*), `ERD.dbml`.

---

## 10. Giới hạn của phiên bản 1.0 và hướng phát triển

| Nội dung | Phiên bản 1.0 | Hướng phát triển |
|---|---|---|
| Chi trả cho đối tác | Quản trị viên chuyển khoản thủ công, xác nhận trên hệ thống | Tích hợp API chi hộ của cổng thanh toán hoặc ngân hàng |
| Hình thức thanh toán | Thanh toán toàn bộ khi đặt | Đặt cọc, thanh toán sau khi xác nhận hoặc sau khi hoàn thành: thêm bảng chính sách thanh toán và loại giao dịch `deposit`, `remaining` |
| Hoàn tiền | Quản trị viên ghi nhận thủ công | Gọi API hoàn tiền của VNPay |
| Bên chịu hoa hồng | Đối tác chịu | Thu phí dịch vụ từ khách hàng: thêm cột bên chịu vào `commission_rules` |
| Lịch đặt | Mỗi dòng đơn là 1 buổi | Đặt lịch lặp theo tuần, gói tháng |
| Lịch nhân viên | Lịch rảnh hằng tuần | Lịch bận đột xuất, nghỉ phép |
| Chứng chỉ nhân viên | Danh sách tên chứng chỉ | Lưu ảnh chứng chỉ, admin xác minh |
| Khuyến mãi | Quản trị viên tạo | Đối tác tự tạo khuyến mãi (cột `funded_by` đã có) |
| Đánh giá | Khách hàng đánh giá | Đối tác phản hồi đánh giá (cột `partner_reply` đã có) |
| Cổng thanh toán | VNPay | ZaloPay, MoMo: thêm dòng vào `payment_gateways` |
| Tài khoản | Đăng ký, đăng nhập | Quên mật khẩu: bảng `password_reset_tokens` |
| Nội dung | Trang tĩnh | Cẩm nang dạng bài viết: bảng `articles` |
| Hỗ trợ khách hàng | Admin xử lý tranh chấp qua đơn | Khiếu nại: bảng `complaints` |
| Thông báo | Email | Thông báo trong website: bảng `notifications` |
| Mô hình doanh thu | Hoa hồng theo đơn | Phí đăng ký đối tác: bảng `partner_subscriptions` |
