# Gửi Gắm · Quy tắc thiết kế UI/UX

Website đặt dịch vụ chăm sóc người lớn tuổi (tìm kiếm, so sánh giá, đặt lịch, đánh giá).
Khẩu hiệu: "Trao gửi yêu thương, gắn kết an tâm".
Thiết kế gốc (Figma): https://www.figma.com/design/o3wgXdbbUehoM0Jx6kdky0 (trang "Thiết kế giao diện", gồm Design System, Khách hàng, Chung, Đơn vị cung cấp, Admin)
Stack: Next.js (App Router) + Tailwind CSS + lucide-react. Giao diện tiếng Việt, mobile-first.

## Màu sắc (Tone A · Calm Blue, chỉ dùng các màu này)
Bảng màu ghi đè màu mặc định của Tailwind trong `tailwind.config`, nên code vẫn dùng tên lớp quen thuộc (`blue-600`, `slate-900`…) nhưng ra đúng mã màu dưới đây. Không dùng màu Tailwind gốc.

```js
colors: {
  blue:   { 50:'#EEF4FA',100:'#DCE9F5',200:'#C3D7EA',300:'#9DBBD8',400:'#7A9FC2',500:'#527FA8',600:'#315F91',700:'#2A5480',800:'#22446A',900:'#1B3654' },
  slate:  { 50:'#F5F8FC',100:'#EDF2F7',200:'#E1E8F0',300:'#CBD5E0',400:'#94A3B4',500:'#6B7A8B',600:'#5B6B7C',700:'#435466',800:'#33455A',900:'#263747' },
  green:  { 50:'#EEF7F1',100:'#DCEFE3',200:'#BFE0CB',500:'#3A9A69',600:'#2F855A',700:'#276E4B' },
  red:    { 50:'#FCF0F0',100:'#F8DEDE',200:'#F0C4C4',300:'#E5A3A3',500:'#D04545',600:'#C53030',700:'#A82828' },
  amber:  { 50:'#FDF7EC',100:'#FAEFD9',200:'#F3DDB2',500:'#E3A63B',600:'#C98D27',700:'#946619' },
  orange: { 50:'#FDF3EC',100:'#FBE9DE',200:'#F3CDB5',500:'#D9773E',600:'#C2662F',700:'#A35424' },
}
```

- Primary: `blue-600` #315F91 (nút, link, giá tiền) · hover/nhấn `blue-700` #2A5480 · phụ `blue-500` #527FA8
- Gradient banner/đăng nhập: `from-blue-800` #22446A → `to-blue-500` #527FA8
- Nền nhạt: `blue-50` #EEF4FA (mục đang chọn, tag, dải đầu trang tĩnh) · `blue-100` #DCE9F5 (nền icon, ảnh chờ) · `blue-200` #C3D7EA (avatar mặc định)
- Chữ: tiêu đề `slate-900` #263747 · thân bài `slate-700` #435466 · phụ `slate-600` #5B6B7C · mờ `slate-500` #6B7A8B · placeholder `slate-400` #94A3B4
- Viền: thẻ/đường kẻ `slate-200` #E1E8F0 · ô nhập `slate-300` #CBD5E0
- Nền: trang `slate-50` #F5F8FC · phụ `slate-100` #EDF2F7 · thẻ `white` · footer `slate-900` #263747. Sidebar đơn vị và admin nền trắng, viền phải `slate-200`.
- Thành công `green-600` #2F855A (nền `green-100`, chữ `green-700`): hoàn thành, rẻ nhất, đã xác minh, duyệt
- Cảnh báo/sao `amber-500` #E3A63B (nền `amber-100`, chữ `amber-700`): chờ xác nhận, ngôi sao
- Lỗi/nguy hiểm `red-600` #C53030 (nền `red-100`, chữ `red-700`, viền `red-300`): hủy, từ chối, lỗi
- Khuyến mãi: nhãn giảm giá nền `red-600` chữ trắng · Flash sale nền `orange-500` #D9773E chữ trắng · chờ thanh toán `orange` (nền `orange-100`, chữ `orange-700`)
- Mỗi màn hình chỉ 1 nút primary cho hành động chính. Trạng thái luôn có màu kèm chữ.

## Trạng thái lịch đặt (badge bo tròn, chữ 12px SemiBold, không xuống dòng)
| Mã | Nhãn | Màu |
|---|---|---|
| `PENDING_PAYMENT` | Chờ thanh toán | orange-100 / orange-700 |
| `PENDING` | Chờ xác nhận | amber-100 / amber-700 |
| `CONFIRMED` | Đã xác nhận | blue-100 / blue-700 |
| `COMPLETED` | Hoàn thành | green-100 / green-700 |
| `REJECTED` | Bị từ chối | red-100 / red-700 |
| `CANCELLED` | Đã hủy | slate-200 / slate-600 |
| `EXPIRED` | Hết hạn | slate-200 / slate-600 |

Luồng chính: Chờ thanh toán → Chờ xác nhận → Đã xác nhận → Hoàn thành. Nhánh rẽ: quá hạn thanh toán → Hết hạn; đơn vị từ chối → Bị từ chối; khách/admin hủy → Đã hủy.

## Kiểu chữ
- Font **Be Vietnam Pro** (next/font/google, subsets latin + vietnamese), weight 400/500/600/700. Không dùng font khác.
- Thang chữ (cỡ/line-height), trùng Text styles trong Figma:

| Tên | Cỡ | Dùng cho |
|---|---|---|
| Display | 52/64 Bold (mobile 30/38) | Tiêu đề banner trang chủ |
| Heading 1 | 32/40 Bold (mobile 24) | Tiêu đề trang |
| Heading 2 | 24/32 Bold (mobile 22) | Tiêu đề section |
| Heading 3 | 20/28 Bold | Tiêu đề thẻ, khối |
| Title | 17/24 SemiBold | Tiêu đề nhỏ, tên dịch vụ |
| Body | 15/22 Regular · Body Medium 15/22 Medium | Thân bài, ô nhập, nút |
| Small | 14/20 Regular | Thông tin phụ, nhãn ô nhập (Medium) |
| Caption | 13/18 Regular | Mã lịch, chú thích |
| Label | 12/16 SemiBold | Badge, tag, nhãn tab |
| Price | 20/28 Bold `blue-600` | Giá tiền |

- Không chữ nào nhỏ hơn 12px. Đoạn văn dài: 16px, line-height 1.6, khung tối đa 760px.

## Khoảng cách, bo góc, đổ bóng
- Bội số 4px. Khung nội dung `max-w-7xl` (1280), lề `px-4 lg:px-20`. Section `py-20` desktop / `py-7` mobile. Padding thẻ 24 (mobile 16). Gap thẻ 16–24 (mobile 12).
- Header khách hàng cao 76px (mobile 60px + thanh tab dưới đáy cao 64px). Trang quản lý: sidebar rộng 264px + thanh trên cao 84px, nội dung padding 32px.
- Bo góc: tag/badge `rounded-full` · nút & ô nhập 10px · ảnh, mục menu 12px (`rounded-xl`) · thẻ 16px (`rounded-2xl`) · khung lớn, modal 24px.
- Đổ bóng hạn chế, mặc định dùng viền slate-200. Bóng dùng tông xanh của màu chính:
  - Nút Primary: `0 2px 8px rgba(49,95,145,.25)`
  - Nút Primary CTA: `0 8px 20px rgba(49,95,145,.40), inset 0 1px 0 rgba(255,255,255,.18)`
  - Nút nguy hiểm nền đỏ: `0 6px 16px rgba(197,48,48,.30)`
  - Khung đặt lịch: `0 8px 24px rgba(15,23,42,.08)` · Ô tìm kiếm trên banner: `0 12px 32px rgba(15,23,42,.25)` · Modal: `0 24px 48px rgba(38,55,71,.25)`

## Component
- **Nút Primary CTA** (nút hành động chính của từng bước: Tìm kiếm, Đặt ngay, Tiến hành thanh toán, Thanh toán qua VNPay, Thanh toán lại, Xem lịch hẹn của tôi, nút Đăng nhập/Đăng ký trong form): `rounded-[10px] bg-gradient-to-b from-blue-500 to-blue-700 px-5 min-h-[50px] text-[16px] font-bold text-white` + bóng CTA. Mỗi màn hình tối đa 1 nút CTA.
- **Nút Primary**: `rounded-[10px] bg-blue-600 px-5 min-h-[44px] text-[15px] font-semibold text-white hover:bg-blue-700` + bóng Primary.
- Nút phụ: viền 1.5px blue-600, chữ blue-600, nền trắng. Nút chữ: slate-700. Nút nguy hiểm: viền red-300, chữ red-600; bước xác nhận cuối dùng nền red-600 chữ trắng. Nút duyệt/xác nhận của đơn vị/admin: nền green-600. Nút không bấm được: mờ 40%. Chữ trong nút không xuống dòng. Cao tối thiểu 44px. Thứ tự: phụ bên trái, chính bên phải.
- Ô nhập: cao 44px, nhãn 14px Medium nằm trên ô, dấu * đỏ cho bắt buộc, viền slate-300, bo 10px, focus viền 2px blue-600, lỗi viền 2px red-600 + chữ đỏ 13px bên dưới nói rõ cách sửa. Icon trong ô màu blue-600.
- Checkbox 18px bo 4px (bật: nền blue-600 dấu tick trắng). Radio 20px. Toggle bật nền blue-600.
- Thẻ: nền trắng, viền slate-200, bo 16px. Thẻ đang chọn: viền 2px blue-600 + nền blue-50.
- Tag dịch vụ: `rounded-full bg-blue-50 px-2.5 py-1 text-xs font-medium text-blue-700`.
- Ảnh chưa có: ô blue-100 + icon ảnh blue-400. Icon minh họa: ô bo 12px nền blue-100, icon blue-600.
- Icon: lucide-react, nét 2px; 14–16 trong chữ, 18–20 trong nút/ô nhập, 22–26 minh họa và thanh tab.
- Logo: biểu tượng ngôi nhà + đôi tay (`public/images/logo-mark.png`, 44px; trên nền tối đặt trong ô trắng bo 10px), chữ "Gửi Gắm" Bold 22px.
- Thanh tiến trình đặt lịch: desktop dùng stepper 4 bước (xong: chấm green-600 có dấu tick; hiện tại: blue-600; chưa tới: slate-200); mobile dùng 4 vạch ngang.
- Bảng (trang quản lý): tiêu đề cột 13px SemiBold slate-500 viết hoa, dòng cao tối thiểu 64px, kẻ ngang slate-200.
- Header, Footer, Sidebar, Tab bar, Modal dùng chung, không tạo lại. Footer nền slate-900, email hotro@guigam.vn.

## Nguyên tắc UX
- Người dùng gồm người con 30–50 tuổi và người lớn tuổi: chữ ≥ 15px cho thân bài, tương phản WCAG AA, vùng bấm ≥ 44px.
- Hỏi xác nhận trước hành động khó hoàn tác (hủy lịch, từ chối đơn, khóa tài khoản).
- Luôn có phản hồi: trạng thái đang tải, thông báo thành công/lỗi. Trang trống có lời giải thích + nút hành động.
- Minh bạch giá, giảm giá, chính sách hủy trước bước thanh toán (hủy trước giờ bắt đầu ≥ 24 giờ hoàn 100%, sau đó hoàn 50%).
- Mọi ô nhập có label, ảnh có alt, icon đứng riêng có aria-label, thấy rõ viền focus.
- Điện thoại: 1 cột, nút hành động chính dính đáy màn hình. Kiểm tra ở 390px và 1440px.

## Giọng văn & định dạng
- Xưng "bạn"; thân thiện, ấm áp, tôn trọng, ngắn gọn. Tiếng Việt có dấu, không viết hoa toàn bộ.
- Dùng "người lớn tuổi / người cao tuổi / người thân / Ông, Bà". Tránh "người già", "cụ già".
- Giá: `180.000đ`, `180.000đ/giờ`, `13,2 triệu`. Ngày: `T2, 21/12/2026` hoặc `Thứ Hai, 21/12/2026`. Giờ: `08:00 – 12:00`. SĐT: `0901 234 567`.
- Nút dùng động từ rõ nghĩa ("Đặt ngay", "Gửi đánh giá"). Lỗi nói rõ cách sửa ("Số điện thoại cần đủ 10 chữ số").

## Trang tĩnh (do thành viên khác làm, URL cố định)
`/gioi-thieu` · `/hoi-dap` · `/cam-nang` (+ `/cam-nang/[slug]`) · `/chinh-sach-huy-lich` · `/dieu-khoan` · `/bao-mat` · `/lien-he`
Bố cục: dải đầu trang `bg-blue-50 py-10` có breadcrumb + tiêu đề 32px; nội dung `max-w-[760px]` chữ 16px; chính sách có mục lục bên trái và "Cập nhật lần cuối"; FAQ dạng accordion theo nhóm; cuối trang có nút về tìm dịch vụ.
