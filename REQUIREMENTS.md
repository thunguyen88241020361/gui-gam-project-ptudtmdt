# TÀI LIỆU ĐẶC TẢ YÊU CẦU HỆ THỐNG (REQUIREMENTS)

**Dự án:** Gửi Gắm – Website đặt dịch vụ chăm sóc người lớn tuổi (mô hình sàn kết nối trung gian)
**Học phần:** Phát triển ứng dụng Web/Thương mại điện tử – GV: TS. Nguyễn Mạnh Tuấn
**Phiên bản:** 2.0 – cập nhật 28/12/2026 theo sản phẩm thực tế (các thay đổi so với bản đầu nằm ở mục 8)

| Liên kết | Địa chỉ |
| :--- | :--- |
| Mã nguồn | https://github.com/thunguyen88241020361/gui-gam-project-ptudtmdt |
| Website | https://gui-gam.vercel.app |
| Đặc tả dữ liệu và nghiệp vụ | `docs/spec-A-day-du/PROJECT_SPEC.md` |
| Danh sách trang | `docs/DANH_SACH_TRANG.md` |
| Kịch bản kiểm thử | `docs/TEST_CASES_GUI_GAM.xlsx` |
| Kế hoạch, nhật ký AI | `PROJECT_PLAN.md`, `AI_USAGE_LOG.md` |

---

## 1. Mục tiêu dự án

### 1.1. Vấn đề cần giải quyết
Gia đình có người lớn tuổi thường phải liên hệ từng trung tâm để hỏi giá, lịch trống và thông tin nhân viên. Thông tin rời rạc nên khó so sánh, khó kiểm chứng chất lượng và dễ bị trùng hoặc lỡ lịch. Ở chiều ngược lại, các đơn vị chăm sóc thiếu một kênh chung để giới thiệu dịch vụ và quản lý lịch đặt.

### 1.2. Khách hàng mục tiêu
* **Người đặt dịch vụ:** con cháu hoặc người thân của người lớn tuổi, cần thuê chăm sóc tại nhà theo giờ, buổi, lượt hoặc tháng.
* **Người được chăm sóc:** người lớn tuổi cần hỗ trợ sinh hoạt, chăm sóc sau phẫu thuật hoặc vật lý trị liệu.
* **Đối tác:** đơn vị cung cấp dịch vụ chăm sóc tại nhà có đội ngũ nhân viên riêng.

### 1.3. Mục tiêu kinh doanh
* **Xây dựng sàn trung gian tập trung:** kết nối gia đình với nhiều đơn vị chăm sóc trên một hệ thống duy nhất.
* **Tạo nguồn thu cho sàn:** thu hoa hồng **10%** trên giá trị dịch vụ sau khuyến mãi, chỉ tính khi lịch đặt đã hoàn thành.
* **Kiểm soát chất lượng:** đơn vị phải được admin duyệt trước khi xuất hiện trên sàn; chỉ khách đã dùng dịch vụ mới được đánh giá.

### 1.4. Giá trị mang lại cho khách hàng
* **Tiết kiệm thời gian:** tìm đơn vị theo khu vực, loại dịch vụ, ngày giờ và mức giá ở cùng một nơi.
* **Minh bạch chi phí:** so sánh 2–3 đơn vị trên một màn hình, biết tổng tiền và chính sách hủy trước khi thanh toán.
* **An tâm đặt lịch:** hệ thống chặn trùng lịch nhân viên, hoàn tiền theo quy định rõ ràng và cho theo dõi trạng thái từng lịch.

---

## 2. Phạm vi

Hệ thống gồm **30 trang** cho ba vai trò, chưa tính các trang thông tin tĩnh.

### 2.1. Trong phạm vi (In-Scope)
* Đăng ký, đăng nhập và phân quyền cho khách hàng, đối tác và admin.
* Tìm kiếm với 10 bộ lọc, 5 kiểu sắp xếp; xem chi tiết đơn vị, nhân viên và đánh giá.
* So sánh 2–3 đơn vị có cùng loại dịch vụ.
* Đặt lịch có kiểm tra lịch trống và chống trùng giờ; giỏ hàng nhiều lịch của cùng một đơn vị.
* Mã giảm giá, giá khuyến mãi và flash sale.
* Thanh toán qua VNPay ở môi trường thử nghiệm (sandbox).
* Theo dõi, hủy lịch hẹn, đánh giá dịch vụ, lưu đơn vị yêu thích.
* Khu vực đối tác: hồ sơ đơn vị, gói dịch vụ, nhân viên và lịch rảnh, xử lý lịch đặt, xem đối soát.
* Khu vực admin: thống kê, duyệt đối tác, quản lý tài khoản, loại dịch vụ, mã giảm giá, đơn hàng, hoàn tiền, đối soát.
* Trang thông tin tĩnh: giới thiệu, hỏi đáp, cẩm nang, chính sách, liên hệ.

### 2.2. Ngoài phạm vi (Out-of-Scope)
* Ứng dụng di động riêng trên iOS/Android.
* Theo dõi vị trí nhân viên theo thời gian thực (GPS).
* Chat hoặc gọi video giữa khách hàng và nhân viên.
* Giao dịch tiền thật, hóa đơn điện tử, hoàn tiền và chi trả tự động qua API.
* Gợi ý nhân viên bằng trí tuệ nhân tạo.
* Quên mật khẩu, thông báo qua email.
* Lưu sẵn hồ sơ người thân (thông tin người được chăm sóc được nhập ở bước thanh toán).
* Đặt lịch lặp lại hằng tuần, đặt cọc, phí di chuyển.
* Gói hiển thị ưu tiên có thu phí cho đối tác.

---

## 3. Người dùng

| Vai trò | Nhiệm vụ chính | Quyền hạn |
| :--- | :--- | :--- |
| **Khách vãng lai** *(chưa đăng nhập)* | Tham khảo và so sánh dịch vụ trước khi tạo tài khoản. | • Tìm kiếm, lọc, so sánh, xem chi tiết đơn vị, nhân viên và đánh giá.<br>• Đăng ký, đăng nhập.<br>• *Hạn chế:* không thêm giỏ, không đặt lịch, không thấy số điện thoại nhân viên. |
| **Khách hàng** *(CUSTOMER)* | Đặt lịch chăm sóc cho người thân, thanh toán và theo dõi. | • Toàn bộ quyền của khách vãng lai.<br>• Dùng giỏ hàng, mã giảm giá, thanh toán.<br>• Xem, hủy lịch hẹn của mình; đánh giá lịch đã hoàn thành.<br>• Cập nhật hồ sơ, đổi mật khẩu, lưu yêu thích. |
| **Đối tác** *(PROVIDER)* | Đăng dịch vụ, quản lý nhân viên và xử lý lịch đặt. | • Đăng ký và chờ admin duyệt; sửa và gửi lại hồ sơ nếu bị từ chối.<br>• Quản lý hồ sơ đơn vị, khu vực phục vụ, tài khoản nhận tiền.<br>• Quản lý gói, giá khuyến mãi, nhân viên và lịch rảnh.<br>• Phân công nhân viên, xác nhận, từ chối, hoàn thành lịch đặt; xem đối soát.<br>• *Hạn chế:* chỉ truy cập được dữ liệu của đơn vị mình. |
| **Quản trị viên** *(ADMIN)* | Vận hành sàn, kiểm soát chất lượng và dòng tiền. | • Duyệt hoặc từ chối đối tác; khóa, mở khóa tài khoản.<br>• Quản lý loại dịch vụ, mã giảm giá, đơn và lịch đặt.<br>• Hủy lịch khi có tranh chấp, ghi nhận hoàn tiền, xác nhận chi trả cho đối tác.<br>• Xem thống kê. Tài khoản admin được tạo sẵn, không có trang đăng ký. |

---

## 4. Yêu cầu chức năng

Mức ưu tiên: **Cao** là bắt buộc để chạy trọn luồng đặt lịch, **Trung bình** là cần cho vận hành, **Thấp** là bổ trợ.

### 4.1. Tài khoản

| Mã | Tên chức năng | Mô tả | Người sử dụng | Ưu tiên | Tiêu chí nghiệm thu |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **F01** | Đăng ký, đăng nhập và phân quyền | Hai biểu mẫu đăng ký riêng cho khách hàng và đối tác; một trang đăng nhập chung cho ba vai trò. | Tất cả | **Cao** | • Email không trùng; mật khẩu tối thiểu 8 ký tự.<br>• Đăng nhập xong: khách về trang chủ, đối tác về Quản lý lịch đặt, admin về Duyệt đối tác.<br>• Tài khoản bị khóa không đăng nhập được.<br>• Đối tác chưa được duyệt không vào được trang quản lý. |
| **F02** | Hồ sơ cá nhân | Khách cập nhật họ tên, số điện thoại, ảnh đại diện và đổi mật khẩu. | Khách hàng | **Trung bình** | • Email chỉ xem, không sửa được.<br>• Dữ liệu không hợp lệ thì báo lỗi tại đúng trường và không lưu. |

### 4.2. Tìm kiếm và lựa chọn

| Mã | Tên chức năng | Mô tả | Người sử dụng | Ưu tiên | Tiêu chí nghiệm thu |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **F03** | Tìm kiếm và lọc | Lọc theo từ khóa, khu vực, loại dịch vụ, ngày giờ, khoảng giá, số sao, giới tính và kinh nghiệm nhân viên, bảo hiểm, đang giảm giá. | Khách vãng lai, Khách hàng | **Cao** | • Chỉ hiện đơn vị đã duyệt, không bị khóa và còn gói đang bán.<br>• Khi lọc theo ngày giờ, đơn vị phải có ít nhất một nhân viên rảnh khung giờ đó.<br>• Sắp xếp theo đánh giá, giá tăng, giá giảm, phổ biến, mới nhất; 12 đơn vị mỗi trang.<br>• Không có kết quả thì hiện thông báo rõ ràng. |
| **F04** | Chi tiết đơn vị và hồ sơ nhân viên | Hiển thị thông tin đơn vị, gói và giá, nhân viên, đánh giá, chính sách hủy. | Khách vãng lai, Khách hàng | **Cao** | • Hồ sơ nhân viên có tên, số năm kinh nghiệm, kỹ năng, tên chứng chỉ, điểm đánh giá.<br>• Không hiện số điện thoại nhân viên trên trang công khai.<br>• Bấm đặt một gói thì trang đặt lịch chọn sẵn đúng gói đó. |
| **F05** | So sánh đơn vị | Đối chiếu 2–3 đơn vị có cùng loại dịch vụ. | Khách vãng lai, Khách hàng | **Cao** | • Bảng có giá theo giờ, buổi/lượt, tháng; dịch vụ kèm; chính sách hủy; bảo hiểm; điểm đánh giá.<br>• Làm nổi bật đơn vị có giá theo giờ thấp nhất.<br>• Gói không có thì ghi "Không có". |
| **F06** | Yêu thích | Lưu và bỏ lưu đơn vị quan tâm. | Khách hàng | **Thấp** | • Chưa đăng nhập thì chuyển tới trang đăng nhập rồi quay lại trang đang xem.<br>• Đơn vị đã lưu hiện trong trang Yêu thích. |

### 4.3. Đặt lịch và thanh toán

| Mã | Tên chức năng | Mô tả | Người sử dụng | Ưu tiên | Tiêu chí nghiệm thu |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **F07** | Đặt lịch | Chọn gói, số lượng, ngày giờ và nhân viên, hoặc để đơn vị phân công. | Khách hàng | **Cao** | • Chỉ hiện khung giờ còn trống, tính cả 30 phút nghỉ giữa hai lịch.<br>• Đặt trước ít nhất 12 giờ và tối đa 90 ngày.<br>• Một nhân viên không thể có hai lịch còn hiệu lực chồng giờ, kể cả khi hai khách đặt cùng lúc.<br>• Hiện tạm tính trước khi thêm vào giỏ. |
| **F08** | Giỏ hàng | Gom nhiều lịch của cùng một đơn vị để thanh toán một lần. | Khách hàng | **Cao** | • Đổi số lượng, xóa lịch thì tổng tiền cập nhật ngay.<br>• Tối đa 10 dòng; thêm gói của đơn vị khác phải hỏi khách trước khi thay giỏ.<br>• Có gợi ý gói khác của cùng đơn vị. |
| **F09** | Áp dụng mã giảm giá | Nhập một mã cho mỗi đơn. | Khách hàng | **Trung bình** | • Kiểm tra mã tồn tại, thời hạn, đơn tối thiểu, số lượt dùng, đơn vị áp dụng và mức giảm trần.<br>• Mã sai thì báo lý do và giữ nguyên tổng tiền; bỏ mã thì tổng trở lại như cũ. |
| **F10** | Thanh toán VNPay | Nhập người được chăm sóc, địa chỉ, liên hệ rồi thanh toán toàn bộ qua VNPay sandbox. | Khách hàng | **Cao** | • Địa chỉ phải nằm trong khu vực phục vụ của đơn vị.<br>• Máy chủ tính lại toàn bộ số tiền, không dùng số tiền trình duyệt gửi lên.<br>• Chỉ ghi nhận kết quả khi VNPay gọi về (IPN), chữ ký hợp lệ và số tiền khớp.<br>• Thành công thì lịch chuyển sang "Chờ xác nhận"; thất bại thì được thanh toán lại trong hạn.<br>• Quá 15 phút chưa thanh toán thì đơn hết hạn và nhả khung giờ. |

### 4.4. Sau khi đặt

| Mã | Tên chức năng | Mô tả | Người sử dụng | Ưu tiên | Tiêu chí nghiệm thu |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **F11** | Theo dõi và hủy lịch hẹn | Xem lịch theo trạng thái, xem lịch sử thay đổi và hủy từng lịch. | Khách hàng | **Cao** | • Lọc được theo đủ 7 trạng thái ở mục 7.2.<br>• Chỉ hủy được khi "Chờ xác nhận" hoặc "Đã xác nhận" và chưa tới giờ bắt đầu.<br>• Hủy trước giờ bắt đầu từ 24 giờ hoàn 100%, muộn hơn hoàn 50%; hiện số tiền hoàn trước khi xác nhận. |
| **F12** | Đánh giá dịch vụ | Chấm 1–5 sao và nhận xét riêng cho đơn vị và nhân viên. | Khách hàng | **Trung bình** | • Chỉ đánh giá được lịch "Hoàn thành", mỗi lịch một lần, trong 30 ngày.<br>• Điểm trung bình của đơn vị và nhân viên cập nhật ngay. |

### 4.5. Đối tác

| Mã | Tên chức năng | Mô tả | Người sử dụng | Ưu tiên | Tiêu chí nghiệm thu |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **F13** | Hồ sơ đơn vị | Cập nhật thông tin, chính sách hủy, bảo hiểm, khu vực phục vụ và tài khoản nhận tiền. | Đối tác | **Trung bình** | • Thiếu trường bắt buộc thì không lưu và giữ dữ liệu cũ.<br>• Khu vực phục vụ được dùng khi tìm kiếm và khi kiểm tra địa chỉ đặt lịch. |
| **F14** | Gói dịch vụ, giá khuyến mãi và flash sale | Thêm, sửa, ẩn gói; đặt giá theo giờ, buổi, lượt hoặc tháng; đặt khuyến mãi có thời hạn. | Đối tác | **Cao** | • Gói bị ẩn không hiện trên sàn nhưng không ảnh hưởng lịch đã đặt.<br>• Giá khuyến mãi phải thấp hơn giá gốc và có thời gian bắt đầu, kết thúc.<br>• Hết hạn thì tự trở về giá gốc. |
| **F15** | Nhân viên và lịch rảnh | Quản lý hồ sơ nhân viên, gói làm được và khung giờ rảnh theo tuần. | Đối tác | **Cao** | • Họ tên và giới tính là bắt buộc.<br>• Khách chỉ đặt được trong khung giờ rảnh của nhân viên. |
| **F16** | Xử lý lịch đặt | Phân công nhân viên, xác nhận, từ chối và đánh dấu hoàn thành. | Đối tác | **Cao** | • Phải chọn nhân viên trước khi xác nhận; từ chối phải nhập lý do.<br>• Quá 24 giờ chưa xác nhận thì lịch tự bị từ chối và khách được hoàn 100%.<br>• Chỉ đánh dấu hoàn thành được sau giờ kết thúc. |

### 4.6. Quản trị

| Mã | Tên chức năng | Mô tả | Người sử dụng | Ưu tiên | Tiêu chí nghiệm thu |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **F17** | Duyệt đối tác | Xem hồ sơ đơn vị mới, duyệt hoặc từ chối. | Admin | **Cao** | • Từ chối phải nhập lý do; đối tác thấy lý do và gửi lại được hồ sơ.<br>• Đơn vị chỉ hiện trên sàn sau khi được duyệt. |
| **F18** | Quản lý tài khoản | Tìm, khóa và mở khóa đối tác, khách hàng. | Admin | **Trung bình** | • Tài khoản bị khóa mất quyền truy cập ở lần tải trang kế tiếp và không đăng nhập lại được.<br>• Đơn vị bị khóa không hiện trên sàn. |
| **F19** | Quản lý loại dịch vụ và mã giảm giá | Thêm, sửa, ẩn loại dịch vụ; tạo, sửa, tắt mã giảm giá. | Admin | **Trung bình** | • Mã giảm giá có kiểu giảm, mức giảm, trần giảm, đơn tối thiểu, số lượt, thời hạn.<br>• Thiếu dữ liệu bắt buộc thì không tạo được mã. |
| **F20** | Quản lý đơn, tranh chấp và hoàn tiền | Theo dõi mọi đơn, hủy lịch khi có tranh chấp, ghi nhận hoàn tiền. | Admin | **Trung bình** | • Xem được chi tiết đơn, giao dịch và lịch sử trạng thái.<br>• Khi hủy phải nhập lý do và số tiền hoàn, không vượt quá số khách đã trả.<br>• Mỗi lần hoàn được lưu thành một giao dịch. |
| **F21** | Đối soát | Tổng hợp lịch hoàn thành theo tuần, trừ hoa hồng và xác nhận chi trả. | Admin, Đối tác | **Trung bình** | • `Tiền đối tác nhận = Giá trị dịch vụ sau khuyến mãi − Hoa hồng 10%`.<br>• Mã giảm giá do sàn chịu, không trừ vào phần của đối tác.<br>• Admin nhập mã giao dịch khi xác nhận đã chuyển; hai bên thấy cùng số liệu. |
| **F22** | Thống kê | Doanh thu tổng, doanh thu sàn, số đơn, lịch đặt theo trạng thái, đơn vị và gói bán chạy. | Admin | **Thấp** | • Doanh thu chỉ tính lịch đã hoàn thành.<br>• Biểu đồ xem được theo 30 ngày hoặc 12 tháng gần nhất. |
| **F23** | Trang thông tin tĩnh | Giới thiệu, hỏi đáp, cẩm nang, chính sách hủy lịch, điều khoản, bảo mật, liên hệ. | Tất cả | **Thấp** | • Mở được từ menu hoặc chân trang.<br>• Nội dung đầy đủ, không còn dòng "đang được cập nhật". |

---

## 5. Yêu cầu phi chức năng

| Mã | Nhóm | Yêu cầu | Cách thực hiện hoặc kiểm chứng |
| :--- | :--- | :--- | :--- |
| **N01** | Tương thích | Dùng được trên máy tính và điện thoại; chữ rõ, tương phản tốt, thao tác đơn giản. | Thiết kế ở hai kích thước 1440 px và 390 px; Tailwind CSS responsive. |
| **N02** | Kiểm tra dữ liệu | Mọi biểu mẫu được kiểm tra ở máy chủ, báo lỗi tại đúng trường. | Zod trong Server Action; ràng buộc CHECK trong cơ sở dữ liệu. |
| **N03** | Xác thực | Mật khẩu được băm, phiên đăng nhập không đọc được bằng JavaScript. | bcrypt; Auth.js (JWT) trong cookie HttpOnly. |
| **N04** | Phân quyền | Không truy cập được trang của vai trò khác hoặc dữ liệu của người khác (IDOR). | `proxy.ts` chặn theo vai trò; trang và action kiểm tra lại quyền và chủ sở hữu ở máy chủ. |
| **N05** | Chống tấn công phổ biến | Hạn chế SQL Injection, XSS, CSRF. | Truy vấn qua Prisma, không ghép chuỗi SQL; React tự mã hóa nội dung hiển thị; thao tác ghi dùng Server Action có kiểm tra nguồn gửi. |
| **N06** | Bảo vệ thông tin | Không công khai số điện thoại nhân viên, địa chỉ khách, khóa bí mật. | Số nhân viên chỉ hiện sau khi lịch được xác nhận; khóa để trong biến môi trường, không commit `.env`. |
| **N07** | Toàn vẹn dữ liệu | Không trùng lịch, không sai lệch tiền. | Ràng buộc `no_caregiver_overlap` trong PostgreSQL; transaction; tiền lưu bằng số nguyên VND. |
| **N08** | Hiệu năng | Mục tiêu tải trang chủ và kết quả tìm kiếm dưới 3 giây khi mạng ổn định. | **Chưa đo.** Cần đo trên bản Vercel và ghi kết quả. |
| **N09** | Dễ bảo trì | Mã nguồn tách giao diện, xử lý nghiệp vụ và truy vấn; quản lý phiên bản bằng Git. | `src/app`, `src/lib`, `src/components`, `prisma`; tham số nghiệp vụ đọc từ bảng `system_settings`. |

**Công nghệ sử dụng:** Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS 3, PostgreSQL trên Supabase, Prisma 6, Auth.js, Zod, VNPay sandbox, Vercel.

---

## 6. Giới hạn, giả định và tình trạng đáp ứng

### 6.1. Giới hạn
* **Thời gian:** giai đoạn làm sản phẩm khoảng 3 tuần (tháng 12/2026), nên nhóm ưu tiên luồng đặt lịch chính.
* **Nguồn lực:** nhóm 4 sinh viên, có AI hỗ trợ viết mã; nhóm kiểm tra, chạy thử và chịu trách nhiệm về kết quả.
* **Hạ tầng:** dùng gói miễn phí của Vercel và Supabase; Supabase tạm dừng sau 7 ngày không hoạt động.
* **Thanh toán:** VNPay chỉ chạy ở môi trường thử nghiệm. Hoàn tiền và chi trả do admin làm thủ công rồi ghi nhận.

### 6.2. Giả định
* Đối tác khai báo trung thực thông tin và chứng chỉ; admin kiểm duyệt thủ công. Hệ thống chưa hỗ trợ tải lên giấy phép hoặc ảnh chứng chỉ.
* Đối tác cập nhật đúng lịch rảnh của nhân viên.
* Người dùng có Internet và trình duyệt hiện đại (Chrome, Edge, Safari, Firefox).
* Dữ liệu đơn vị, nhân viên và đánh giá trên website là dữ liệu mẫu, không phải thông tin thật.

### 6.3. Tình trạng tính đến 28/12/2026
* **F01–F22:** đã có trong mã nguồn trên nhánh `main`.
* **F23:** còn 3 trang (Chính sách hủy lịch, Điều khoản, Liên hệ) ghi "đang được cập nhật" trên `main`. Nội dung đã viết ở nhánh `feature/ngan-bo-sung-trang-tinh`, chưa gộp.
* **Kiểm thử:** 72 kịch bản đều đạt trong phạm vi đã chạy (khách hàng 25, đối tác 24, admin 23). Các kịch bản chủ yếu kiểm tra hiển thị, điều hướng và báo lỗi nhập liệu. Thanh toán, hoàn tiền, duyệt và khóa tài khoản **chưa được chạy trọn vẹn** trên website dùng chung.

| Lỗi còn tồn tại | Chức năng | Mức độ |
| :--- | :---: | :---: |
| Đường dẫn đăng nhập bị chỉnh sửa có thể đưa người dùng sang trang ngoài | F01 | Cao |
| Tên đơn vị chưa duyệt vẫn hiện trên tiêu đề tab dù trang báo 404 | F04 | Thấp |
| Đường dẫn so sánh chứa một đơn vị hai lần thì đơn vị bị so sánh với chính nó | F05 | Thấp |

**Điểm chưa khớp hoàn toàn với quy định đồ án:**

| Quy định | Hiện trạng |
| :--- | :--- |
| Shipping: tính phí, phí được cộng vào đơn | Dịch vụ thực hiện tại nhà nên không giao hàng. Đã có địa chỉ chăm sóc, kiểm tra khu vực phục vụ và trạng thái thực hiện; **chưa có phí di chuyển**. |
| Dashboard có số khách hàng | Chưa có chỉ số này trên trang Tổng quan. |
| Khách xem lại sản phẩm đã xem | Chưa có trong mã nguồn. |

---

## 7. Quy trình nghiệp vụ chính

### 7.1. Quy trình đặt lịch
1. Khách tìm đơn vị theo khu vực, loại dịch vụ, ngày giờ; có thể so sánh 2–3 đơn vị.
2. Khách xem chi tiết, chọn gói, ngày giờ và nhân viên, rồi thêm vào giỏ.
3. Khách đăng nhập nếu chưa có phiên, kiểm tra giỏ và nhập mã giảm giá.
4. Khách nhập người được chăm sóc, địa chỉ và thanh toán qua VNPay trong 15 phút.
5. Đối tác phân công nhân viên và xác nhận trong 24 giờ.
6. Sau buổi chăm sóc, đối tác đánh dấu hoàn thành; khách đánh giá.
7. Sàn đối soát theo tuần và chuyển tiền cho đối tác.

### 7.2. Trạng thái lịch đặt

| Trạng thái | Ý nghĩa | Chuyển tiếp sang |
| :--- | :--- | :--- |
| Chờ thanh toán | Đã tạo đơn, đang giữ khung giờ | Chờ xác nhận, Hết hạn |
| Chờ xác nhận | Đã thanh toán, chờ đối tác | Đã xác nhận, Bị từ chối, Đã hủy |
| Đã xác nhận | Đã có nhân viên phụ trách | Hoàn thành, Đã hủy |
| Hoàn thành | Đã chăm sóc xong, được đánh giá và đối soát | (kết thúc) |
| Bị từ chối | Đối tác từ chối hoặc quá 24 giờ | (kết thúc, hoàn 100%) |
| Đã hủy | Khách hoặc admin hủy | (kết thúc, hoàn theo quy định) |
| Hết hạn | Quá 15 phút chưa thanh toán | (kết thúc, nhả khung giờ) |

---

## 8. Nhật ký thay đổi phạm vi (Change Log)

| Nội dung | Bản đầu | Bản 2.0 | Lý do và tác động |
| :--- | :--- | :--- | :--- |
| Hồ sơ người được chăm sóc | Lưu sẵn, tự điền khi đặt | Nhập khi thanh toán | Rút gọn phạm vi; khách phải nhập lại ở mỗi đơn. |
| Giỏ hàng, mã giảm giá, flash sale, yêu thích | Chưa có | Bổ sung F06, F08, F09, F14, F19 | Đáp ứng quy định đồ án về giỏ hàng, voucher và khuyến mãi. |
| Chính sách hủy | Chỉ hủy trước tối thiểu 12 giờ | Hủy tới trước giờ bắt đầu; hoàn 100% hoặc 50% theo mốc 24 giờ | Linh hoạt cho khách, vẫn bảo vệ đối tác. Mốc 12 giờ nay là thời gian đặt trước tối thiểu. |
| Thanh toán | VNPay, MoMo hoặc mã QR | Chỉ VNPay sandbox | Tập trung làm đúng một cổng. |
| Hoa hồng | 10–15%, kèm gói hiển thị ưu tiên | 10% toàn sàn | Đơn giản hóa cách tính và đối soát. |
| Khu vực | Quận/Huyện, admin cấu hình | Tỉnh → Phường/Xã, nạp sẵn | Theo cơ cấu hành chính hai cấp từ 01/07/2025. |
| Khiếu nại | Khách gửi yêu cầu trên web | Admin hủy lịch và hoàn tiền khi có tranh chấp | Chưa có biểu mẫu khiếu nại cho khách. |
| Giấy phép, ảnh chứng chỉ | Tải tệp lên | Khai báo bằng chữ | Chưa có tính năng tải tệp. |
| Thống kê | Lọc theo tháng/quý | 30 ngày hoặc 12 tháng gần nhất | Phù hợp với biểu đồ đã làm. |
| Mã chức năng | F01–F16 | F01–F23, đánh số lại theo nhóm | Các tài liệu khác cần dùng mã mới. |
