# Danh sách trang cần build — Gửi Gắm (theo bản A)

Danh sách các trang của website theo đặc tả `docs/spec-A-day-du/PROJECT_SPEC.md`. Gồm 21 trang ban đầu và 9 trang bổ sung theo yêu cầu học phần, tổng **30 trang**.

Cột **Figma** ghi theo file Figma của nhóm (tone Calm Blue): cả 30 trang đã có bản desktop 1440 và điện thoại 390, kèm trang Design System (Màu sắc, Kiểu chữ, Components). Cột **Ghi chú thiết kế** ghi các trạng thái phụ đã vẽ thêm.

Cột **Ưu tiên**: 1 = luồng đặt lịch chính, làm trước · 2 = trang quản lý · 3 = trang bổ sung.

---

## 1. Tổng hợp

| Nhóm | Số trang | Đã có trên Figma |
|---|---|---|
| Khách hàng | 14 | 14 |
| Chung | 2 | 2 |
| Đơn vị cung cấp | 6 | 6 |
| Admin | 8 | 8 |
| **Tổng** | **30** | **30** |


---

## 2. Trang của khách hàng

| Mã | Trang | URL | Nội dung chính | Figma | Ghi chú thiết kế | Ưu tiên |
|---|---|---|---|---|---|---|
| 01 | Trang chủ | `/` | Ô tìm kiếm (khu vực, loại dịch vụ, ngày giờ); slider; **flash sale** có đồng hồ đếm ngược; gói đang giảm giá; đơn vị nổi bật; gói bán chạy | Desktop + điện thoại | Đã có mục flash sale, thẻ gói có giá gốc gạch ngang + giá giảm + % giảm | 1 |
| 02 | Kết quả tìm kiếm | `/tim-kiem` | 10 bộ lọc, 5 kiểu sắp xếp, phân trang 12 đơn vị/trang; thẻ đơn vị có giá từ, sao, nút so sánh, nút yêu thích; trạng thái không có kết quả | Desktop + điện thoại | Có thêm khung "Không có kết quả". Đã có bộ lọc "Có bảo hiểm" và "Đang giảm giá"; giá giảm trên thẻ; nút yêu thích (♡) | 1 |
| 03 | So sánh giá | `/so-sanh` | 2–3 đơn vị cùng loại dịch vụ: giá theo giờ / buổi / lượt / tháng, dịch vụ kèm ✓/✗, chính sách hủy, bảo hiểm, sao; tô xanh đơn vị rẻ nhất | Desktop + điện thoại | Đã có giá gốc gạch ngang khi đơn vị đang giảm giá | 2 |
| 04 | Chi tiết nhà cung cấp (+ popup hồ sơ nhân viên) | `/nha-cung-cap/[id]` | Thông tin đơn vị, các gói và giá, nhân viên, đánh giá, chính sách hủy, gói liên quan; popup hồ sơ nhân viên | Desktop + điện thoại | Đã có nút yêu thích; giá giảm trên gói; mục gói liên quan | 1 |
| 05 | Đặt lịch | `/dat-lich` | Chọn gói, số lượng (giờ / buổi / lượt / tháng), ngày giờ, nhân viên (hoặc để đơn vị phân công); bộ chọn giờ chỉ hiện khung còn trống; nút **"Thêm vào giỏ"** và **"Đặt ngay"** | Desktop + điện thoại | Đã có nút "Thêm vào giỏ" / "Đặt ngay"; phần thông tin người được chăm sóc chuyển sang trang 17 | 1 |
| 19 | Giỏ hàng | `/gio-hang` | Danh sách lịch trong giỏ (cùng 1 đơn vị): đổi số lượng, ngày giờ, nhân viên, xóa; ô nhập mã giảm giá; gợi ý gói khác của cùng đơn vị; tổng tiền cập nhật ngay; hộp thoại khi thêm gói của đơn vị khác | Desktop + điện thoại | — | 1 |
| 17 | Thanh toán | `/dat-lich/thanh-toan` | Thông tin người được chăm sóc, địa chỉ chăm sóc (Tỉnh → Phường/Xã → số nhà), người liên hệ, ghi chú; tóm tắt đơn, giảm giá, tổng tiền, chính sách hủy; nút **"Thanh toán qua VNPay"**; thời hạn thanh toán 15 phút | Desktop + điện thoại | — | 1 |
| 12 | Đặt lịch thành công | `/dat-lich/thanh-cong` | Kết quả thanh toán trả về từ VNPay: thành công (mã đơn, các lịch đặt, bước tiếp theo) hoặc thất bại (nút thanh toán lại nếu còn hạn) | Desktop + điện thoại | 2 khung: thành công, thất bại | 1 |
| 06 | Lịch hẹn của tôi | `/tai-khoan/lich-hen` | Danh sách lịch đặt theo tab trạng thái; badge trạng thái; nút xem chi tiết, đánh giá | Desktop + điện thoại | — | 1 |
| 18 | Chi tiết lịch hẹn (hủy lịch) | `/tai-khoan/lich-hen/[id]` | Thông tin lịch đặt, nhân viên (SĐT hiện khi đã xác nhận), lịch sử trạng thái, số tiền; nút hủy kèm số tiền được hoàn (100% hoặc 50%) và hộp thoại xác nhận | Desktop + điện thoại | — | 1 |
| 13 | Popup đánh giá (trong 06/18) | — | Sao 1–5 + nhận xét cho đơn vị và cho nhân viên | Desktop + điện thoại | — | 2 |
| 20 | Hồ sơ cá nhân | `/tai-khoan/ho-so` | Họ tên, SĐT, ảnh đại diện, email (chỉ xem), đổi mật khẩu | Desktop + điện thoại | — | 3 |
| 21 | Yêu thích | `/tai-khoan/yeu-thich` | Danh sách đơn vị đã thả tim, bỏ yêu thích; trang trống có nút về tìm dịch vụ | Desktop + điện thoại | — | 3 |
| 10a | Đăng ký khách hàng | `/dang-ky` | Họ tên, email, SĐT, mật khẩu | Desktop + điện thoại | — | 1 |

Khách chưa đăng nhập bấm "Thêm vào giỏ", "Đặt ngay" hoặc nút yêu thích thì chuyển tới trang 09, đăng nhập xong quay lại trang đang xem.

## 3. Trang chung

| Mã | Trang | URL | Nội dung chính | Figma | Ghi chú thiết kế | Ưu tiên |
|---|---|---|---|---|---|---|
| 09 | Đăng nhập | `/dang-nhap` | Một trang cho cả 3 vai trò. Sau khi đăng nhập: khách hàng về trang chủ, đơn vị về 08.5, admin về 07.2 | Desktop + điện thoại | — | 1 |
| 404 | Không tìm thấy trang | — | Thông báo + nút về trang chủ | Desktop + điện thoại | — | 3 |

## 4. Trang của đơn vị cung cấp

| Mã | Trang | URL | Nội dung chính | Figma | Ghi chú thiết kế | Ưu tiên |
|---|---|---|---|---|---|---|
| 10b | Đăng ký đối tác + trạng thái chờ duyệt | `/dang-ky-doi-tac` | Form tài khoản + thông tin đơn vị; màn hình "Đang chờ duyệt" / "Bị từ chối" (kèm lý do) | Desktop + điện thoại | — | 1 |
| 08.2 | Hồ sơ đơn vị | `/doi-tac/ho-so` | Thông tin đơn vị, logo, ảnh bìa, chính sách hủy, bảo hiểm, **khu vực phục vụ** (chọn nhiều đơn vị hành chính), tài khoản ngân hàng nhận tiền | Desktop + điện thoại | — | 2 |
| 08.3 | Dịch vụ & bảng giá | `/doi-tac/dich-vu` | Danh sách gói, thêm/sửa/ẩn gói: loại dịch vụ, đơn vị tính, giá, thời lượng, số lượng tối thiểu/tối đa, dịch vụ kèm, **giá khuyến mãi + thời gian + bật flash sale** | Desktop + điện thoại | — | 2 |
| 08.4 | Nhân viên chăm sóc | `/doi-tac/nhan-vien` | Danh sách nhân viên, thêm/sửa: thông tin, kỹ năng, chứng chỉ, gói làm được, **lịch rảnh theo tuần** | Desktop + điện thoại | — | 2 |
| 08.5 | Quản lý lịch đặt | `/doi-tac/lich-dat` | Lịch đặt theo tab trạng thái; với từng lịch: chọn nhân viên, xác nhận, từ chối (kèm lý do), đánh dấu hoàn thành; hạn xác nhận 24 giờ | Desktop + điện thoại | — | 1 |
| 08.6 | Đối soát | `/doi-tac/doi-soat` | Các kỳ đối soát theo tuần: số lịch đặt, tổng tiền, hoa hồng, số tiền nhận, trạng thái đã chuyển / chờ chuyển; xem chi tiết lịch đặt trong kỳ | Desktop + điện thoại | — | 3 |

## 5. Trang của admin

| Mã | Trang | URL | Nội dung chính | Figma | Ghi chú thiết kế | Ưu tiên |
|---|---|---|---|---|---|---|
| 07.1 | Dashboard thống kê | `/admin/tong-quan` | Doanh thu tổng, doanh thu sàn, số lịch đặt theo trạng thái, top đơn vị và gói, đơn vị chờ duyệt, biểu đồ theo ngày/tháng | Desktop + điện thoại | — | 3 |
| 07.2 | Duyệt đối tác | `/admin/duyet-doi-tac` | Danh sách đơn vị chờ duyệt, xem hồ sơ, duyệt / từ chối kèm lý do | Desktop + điện thoại | — | 1 |
| 07.3 | Quản lý đối tác | `/admin/doi-tac` | Danh sách đơn vị, tìm, lọc trạng thái, khóa / mở khóa | Desktop + điện thoại | — | 2 |
| 07.4 | Quản lý khách hàng | `/admin/khach-hang` | Danh sách khách hàng, tìm, khóa / mở khóa | Desktop + điện thoại | — | 2 |
| 07.5 | Quản lý loại dịch vụ | `/admin/loai-dich-vu` | Thêm / sửa / ẩn loại dịch vụ, sắp xếp thứ tự | Desktop + điện thoại | — | 3 |
| 07.6 | Quản lý mã giảm giá | `/admin/ma-giam-gia` | Thêm / sửa / tắt mã: kiểu giảm, mức giảm, trần giảm, đơn tối thiểu, đơn vị áp dụng, số lượt, thời hạn; số lượt đã dùng | Desktop + điện thoại | — | 3 |
| 07.7 | Quản lý đơn và lịch đặt | `/admin/don-hang` | Danh sách đơn và lịch đặt, lọc trạng thái, xem chi tiết và giao dịch thanh toán, hủy lịch khi có tranh chấp, ghi nhận hoàn tiền | Desktop + điện thoại | — | 3 |
| 07.8 | Đối soát | `/admin/doi-soat` | Lập kỳ đối soát tuần, danh sách kỳ theo đơn vị, thông tin ngân hàng, xác nhận đã chuyển khoản (mã giao dịch) | Desktop + điện thoại | — | 3 |

---

## 6. Luồng đặt lịch của khách hàng

```
01 Trang chủ / 02 Tìm kiếm ──▶ 03 So sánh (tùy chọn) ──▶ 04 Chi tiết ──▶ 05 Đặt lịch
      ──▶ 19 Giỏ hàng (mã giảm giá) ──▶ 17 Thanh toán (người được chăm sóc, địa chỉ) ──▶ VNPay
      ──▶ 12 Kết quả ──▶ 06 Lịch hẹn của tôi ──▶ 18 Chi tiết (hủy) / 13 Đánh giá
```
"Đặt ngay" ở trang 05 thêm lịch vào giỏ rồi chuyển thẳng tới trang 19.

## 7. Thành phần dùng chung

| Thành phần | Thiết kế |
|---|---|
| Header khách hàng | Đã có: biểu tượng giỏ hàng kèm số lượng; menu tài khoản gồm Hồ sơ cá nhân, Lịch hẹn của tôi, Yêu thích, Đăng xuất |
| Sidebar đơn vị | Đã có: 08.2 – 08.6 |
| Sidebar admin | Đã có: 07.1 – 07.8 |
| Badge trạng thái lịch đặt | Đã có đủ 7 trạng thái, gồm "Chờ thanh toán" và "Hết hạn" |
| Ô chọn địa chỉ | Đã có: Tỉnh/Thành phố → Phường/Xã → số nhà, đường (dùng ở 17 và 08.2) |
| Thẻ gói có giá giảm | Đã có: giá gốc gạch ngang, giá giảm, nhãn % giảm, nhãn flash sale |
| Footer | Đã có |

## 8. Trang tĩnh (thành viên khác làm, không tính trong 30 trang)

`/gioi-thieu` · `/hoi-dap` · `/cam-nang` (+ `/cam-nang/[slug]`) · `/chinh-sach-huy-lich` · `/dieu-khoan` · `/bao-mat` · `/lien-he`. Bố cục theo `DESIGN.md`.
