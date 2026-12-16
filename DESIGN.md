# Gửi Gắm · Quy tắc thiết kế UI/UX

Website đặt dịch vụ chăm sóc người lớn tuổi (tìm kiếm, so sánh giá, đặt lịch, đánh giá).
Khẩu hiệu: "Trao gửi yêu thương, gắn kết an tâm".
Thiết kế gốc (Figma): https://www.figma.com/design/o3wgXdbbUehoM0Jx6kdky0
Stack: Next.js (App Router) + Tailwind CSS + lucide-react. Giao diện tiếng Việt, mobile-first.

## Màu sắc (chỉ dùng các màu này, theo tên Tailwind)
- Primary: `blue-600` #2563EB (nút chính, link, giá tiền) · hover `blue-700` #1D4ED8
- Gradient banner/đăng nhập: `from-blue-800` #1E40AF → `to-blue-500` #3B82F6
- Nền nhạt: `blue-50` #EFF6FF (mục đang chọn, tag, dải đầu trang tĩnh) · `blue-100` #DBEAFE (nền icon, ảnh chờ) · `blue-200` #BFDBFE (avatar mặc định)
- Chữ: tiêu đề `slate-900` #0F172A · thân bài `slate-700` #334155 · phụ `slate-600` #475569 · mờ `slate-500` #64748B · placeholder `slate-400` #94A3B8
- Viền: thẻ/đường kẻ `slate-200` #E2E8F0 · ô nhập `slate-300` #CBD5E1
- Nền: trang `slate-50` #F8FAFC · phụ `slate-100` #F1F5F9 · thẻ `white` · footer và sidebar admin `slate-900`
- Thành công `green-600` #16A34A (nền `green-100`, chữ `green-700`): hoàn thành, rẻ nhất, đã xác minh
- Cảnh báo/sao `amber-500` #F59E0B (nền `amber-100`, chữ `amber-700`): chờ xác nhận, ngôi sao
- Lỗi/nguy hiểm `red-600` #DC2626 (nền `red-100`, chữ `red-700`, viền `red-300`): hủy, từ chối, lỗi
- Mỗi màn hình chỉ 1 nút primary cho hành động chính. Trạng thái luôn có màu kèm chữ.

## Trạng thái đơn đặt lịch (badge bo tròn, chữ 12px SemiBold)
Chờ xác nhận (amber) → Đã xác nhận (blue) → Hoàn thành (green). Nhánh rẽ: Bị từ chối (red), Đã hủy (slate).

## Kiểu chữ
- Font **Be Vietnam Pro** (next/font/google, subsets latin + vietnamese), weight 400/500/600/700.
- Hero 52/64 Bold (mobile 30/38) · Tiêu đề trang 32 Bold (mobile 24) · Section 28–34 Bold (mobile 22) · Tiêu đề thẻ 20–22 Bold · Tiêu đề nhỏ 16–18 SemiBold · Thân bài 15–16, line-height 1.6 · Nút 15 SemiBold · Chú thích 12–13.
- Không chữ nào nhỏ hơn 12px. Đoạn văn dài: 16px, khung tối đa 760px.

## Khoảng cách, bo góc, đổ bóng
- Bội số 4px. Khung nội dung `max-w-7xl` (1280), lề `px-4 lg:px-20`. Section `py-20` desktop / `py-7` mobile. Padding thẻ 24 (mobile 16). Gap thẻ 16–24 (mobile 12).
- Header cao 76px (mobile 60px, menu ☰ + thanh tab dưới đáy).
- Bo góc: tag/badge `rounded-full` · nút & ô nhập 10px · ảnh 12px · thẻ 16px (`rounded-2xl`) · khung lớn, modal 20–24px.
- Đổ bóng hạn chế, mặc định dùng viền slate-200. Khung đặt lịch: `0 8px 24px rgba(15,23,42,.08)`. Ô tìm kiếm trên banner: `0 12px 32px rgba(15,23,42,.25)`. Modal: `0 24px 48px rgba(0,0,0,.25)`.

## Component
- Nút chính: `rounded-[10px] bg-blue-600 px-5 py-3 text-[15px] font-semibold text-white hover:bg-blue-700`. Nút phụ: viền 1.5px blue-600, chữ blue-600, nền trắng. Nút chữ: slate-700. Nút nguy hiểm: viền red-300, chữ red-600. Nút duyệt/xác nhận: nền green-600. Cao tối thiểu 44px. Thứ tự: phụ bên trái, chính bên phải.
- Ô nhập: nhãn 14px Medium nằm trên ô, dấu * cho bắt buộc, viền slate-300, focus viền 2px blue-600, lỗi viền 2px red-600 + chữ đỏ 13px bên dưới nói rõ cách sửa.
- Thẻ: nền trắng, viền slate-200, bo 16px. Thẻ đang chọn: viền 2px blue-600 + nền blue-50.
- Tag dịch vụ: `rounded-full bg-blue-50 px-2.5 py-1 text-xs font-medium text-blue-700`.
- Ảnh chưa có: ô blue-100 + icon ảnh. Icon minh họa: ô bo 12px nền blue-100, icon blue-600.
- Icon: lucide-react, nét 2px; 14–16 trong chữ, 18–20 trong nút/ô nhập, 22–26 minh họa.
- Logo: ô vuông bo góc blue-600 + trái tim trắng, chữ "Gửi Gắm" Bold.
- Header, Footer dùng chung, không tạo lại. Footer nền slate-900, email hotro@guigam.vn.

## Nguyên tắc UX
- Người dùng gồm người con 30–50 tuổi và người lớn tuổi: chữ ≥ 15px cho thân bài, tương phản WCAG AA, vùng bấm ≥ 44px.
- Hỏi xác nhận trước hành động khó hoàn tác (hủy lịch, từ chối đơn, khóa tài khoản).
- Luôn có phản hồi: trạng thái đang tải, thông báo thành công/lỗi. Trang trống có lời giải thích + nút hành động.
- Minh bạch giá, phí, chính sách hủy trước bước thanh toán.
- Mọi ô nhập có label, ảnh có alt, icon đứng riêng có aria-label, thấy rõ viền focus.
- Điện thoại: 1 cột, nút hành động chính dính đáy màn hình. Kiểm tra ở 390px và 1440px.

## Giọng văn & định dạng
- Xưng "bạn"; thân thiện, ấm áp, tôn trọng, ngắn gọn. Tiếng Việt có dấu, không viết hoa toàn bộ.
- Dùng "người lớn tuổi / người cao tuổi / người thân / Ông, Bà". Tránh "người già", "cụ già".
- Giá: `180.000đ`, `180.000đ/giờ`, `13,2 triệu`. Ngày: `T2, 21/12/2026` hoặc `Thứ Hai, 21/12/2026`. Giờ: `08:00 – 12:00`. SĐT: `0901 234 567`.
- Nút dùng động từ rõ nghĩa ("Đặt lịch ngay", "Gửi đánh giá"). Lỗi nói rõ cách sửa ("Số điện thoại cần đủ 10 chữ số").

## Trang tĩnh (do thành viên khác làm, URL cố định)
`/gioi-thieu` · `/hoi-dap` · `/cam-nang` (+ `/cam-nang/[slug]`) · `/chinh-sach-huy-lich` · `/dieu-khoan` · `/bao-mat` · `/lien-he`
Bố cục: dải đầu trang `bg-blue-50 py-10` có breadcrumb + tiêu đề 32px; nội dung `max-w-[760px]` chữ 16px; chính sách có mục lục bên trái và "Cập nhật lần cuối"; FAQ dạng accordion theo nhóm; cuối trang có nút về tìm dịch vụ.
