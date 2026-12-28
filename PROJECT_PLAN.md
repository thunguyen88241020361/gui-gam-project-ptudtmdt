# KẾ HOẠCH THỰC HIỆN DỰ ÁN (PROJECT PLAN)

**Dự án:** Gửi Gắm – Website đặt dịch vụ chăm sóc người lớn tuổi (mô hình sàn kết nối trung gian)
**Học phần:** Phát triển ứng dụng Web/Thương mại điện tử – GV: TS. Nguyễn Mạnh Tuấn
**Kho lưu trữ:** https://github.com/thunguyen88241020361/gui-gam-project-ptudtmdt
**Website:** https://gui-gam.vercel.app
**Cập nhật:** 28/12/2026, theo bảng phân công của nhóm (`[PTUD] Phân công`)

---

## 1. Thành viên và vai trò

| STT | Họ và tên | Vai trò chính | Trách nhiệm trong sản phẩm | Phần báo cáo phụ trách |
| :---: | :--- | :--- | :--- | :--- |
| 1 | **Nguyễn Huỳnh Anh Thư** | **Trưởng nhóm, Frontend (khách hàng), tích hợp và triển khai** | • Khởi tạo dự án trên GitHub, chốt giao diện mẫu và Figma cơ bản.<br>• Dựng giao diện các trang vai trò khách hàng.<br>• Ghép dữ liệu thật và hàm xử lý vào giao diện, sửa lỗi giao diện.<br>• Kết nối GitHub với Vercel, triển khai website, nộp bài. | Mục 1.3–1.5, mục 2.2, Chương 3; kiểm tra lại toàn bài |
| 2 | **Đoàn Thị Anh Thư** | **Database, Backend, giao diện đối tác và admin** | • Thiết kế ERD, chốt tên bảng, tên biến và quy tắc nghiệp vụ (`PROJECT_SPEC.md`).<br>• Dựng database, cấu hình đăng nhập và phân quyền.<br>• Viết hàm lọc đa điều kiện, so sánh gói, chặn trùng lịch nhân viên.<br>• Dựng giao diện các trang vai trò đối tác và admin; sửa lỗi dữ liệu, trùng giờ, đăng nhập.<br>• Soạn kịch bản thuyết trình. | Mục 1.1–1.2, Chương 4, tài liệu tham khảo |
| 3 | **Bùi Thanh Ngân** | **Dữ liệu mẫu và nội dung** | • Tạo bộ dữ liệu mẫu: 5 đơn vị, 12 nhân viên chăm sóc cùng dữ liệu liên quan.<br>• Làm các trang tĩnh: giới thiệu, cẩm nang, hỏi đáp, chính sách.<br>• Ghép trang tĩnh vào menu và chân trang; rà soát chính tả, hình ảnh, thông tin hiển thị. | Mục 2.3, một phần Chương 3; tổng hợp toàn bài |
| 4 | **Nguyễn Thúy Hiền** | **Kiểm thử (QA/Tester)** | • Viết bộ kịch bản kiểm thử cho các nút bấm và luồng đặt lịch.<br>• Đóng cả 3 vai trò để kiểm thử website trên Vercel.<br>• Ghi nhận danh sách lỗi. | Mục 2.1, mục 2.4, một phần Chương 3 |

**Nguyên tắc phối hợp**
* Mỗi công việc có một người chịu trách nhiệm chính. Các thành viên hỗ trợ nhau khi tích hợp và kiểm thử.
* Mỗi chức năng làm trên một nhánh `feature/...` và gộp vào `main` qua Pull Request do trưởng nhóm duyệt. Nhánh `main` phải luôn chạy được.
* Chỉ trưởng nhóm chạy lệnh cập nhật cấu trúc và nạp lại dữ liệu mẫu, vì lệnh nạp xóa dữ liệu chung của cả nhóm.
* Khóa bí mật và chuỗi kết nối chỉ lưu trong `.env`, gửi riêng cho từng người, không đưa lên GitHub.
* Mã do AI viết phải được người phụ trách chạy thử, đọc hiểu và giải thích được trước khi gộp. Việc dùng AI được ghi trong `AI_USAGE_LOG.md`.

---

## 2. Các giai đoạn

Yêu cầu được phân tích từ giữa tháng 11/2026. Phần làm sản phẩm diễn ra trong tháng 12/2026, các giai đoạn gối đầu nhau để kịp hạn.

| Giai đoạn | Thời gian | Nội dung chính | Kết quả |
| :--- | :---: | :--- | :--- | :---: |
| **1. Khảo sát và xác định yêu cầu** | Từ 15/11/2026 | Khảo sát OBAcare, bTaskee, Tibe; phân tích và phản biện yêu cầu bằng hai công cụ AI; chốt phạm vi. | `REQUIREMENTS.md`, `PROJECT_PLAN.md` |
| **2. Thiết kế giao diện và cơ sở dữ liệu** | Đến 19/12/2026 | Chốt màu sắc, font, Figma; thiết kế ERD và quy tắc nghiệp vụ; tạo dữ liệu mẫu. | `DESIGN.md`, `PROJECT_SPEC.md`, ERD 20 bảng, `mock_data.json` |
| **3. Xây dựng frontend** | Đến 27/12/2026 | Các trang khách hàng, đối tác, admin và trang tĩnh. | 30 trang theo đặc tả và các trang tĩnh | Còn 3 trang tĩnh chờ gộp |
| **4. Phát triển backend và cơ sở dữ liệu** | Đến 23/12/2026 | Dựng database, đăng nhập và phân quyền, tìm kiếm, chống trùng lịch, thanh toán, đối soát. | Database và các hàm nghiệp vụ hoạt động |
| **5. Tích hợp và kiểm thử** | 23/12 – 27/12/2026 | Ghép dữ liệu thật vào giao diện; kiểm thử 3 vai trò trên Vercel; ghi nhận và sửa lỗi. | `TEST_CASES_GUI_GAM.xlsx`, website chạy dữ liệu thật |
| **6. Triển khai và hoàn thiện** | 28/12/2026 – 03/01/2027 | Triển khai bản chính thức, sửa lỗi còn lại, hoàn thiện báo cáo, demo và bảo vệ. | Website, báo cáo Word, kịch bản thuyết trình |

**Các mốc quan trọng**

| Mốc | Thời gian | Người thực hiện |
| :--- | :---: | :--- |
| Demo lần 1 | 30/12/2026 | Cả nhóm |
| Demo lần 2 (nếu cần) | 02/01/2027 | Cả nhóm |
| Nộp bài | 02/01/2027, 23 giờ | Nguyễn Huỳnh Anh Thư |
| Báo cáo chính thức | 03/01/2027, 8 giờ sáng | Cả nhóm |

---

## 3. Công việc

### 3.1. Phần sản phẩm

| Mã CV | Tên công việc | GĐ | Người phụ trách | Kết quả cần đạt | Thời hạn |
| :--- | :--- | :---: | :--- | :--- | :---: | :---: |
| **W01** | Phân tích nghiệp vụ, xác định vai trò và yêu cầu | 1 | Nguyễn Huỳnh Anh Thư | `REQUIREMENTS.md` có vai trò, chức năng và tiêu chí nghiệm thu. | 09/12/2026 |
| **W02** | Khởi tạo dự án trên GitHub, chốt giao diện mẫu, Figma cơ bản | 2 | Nguyễn Huỳnh Anh Thư | Repository có khung dự án; bộ màu, font, Header/Footer thống nhất. | 12/12/2026 |
| **W03** | Thiết kế ERD, chốt tên biến và quy tắc nghiệp vụ | 2 | Đoàn Thị Anh Thư | `PROJECT_SPEC.md` và sơ đồ ERD 20 bảng. | 17/12/2026 |
| **W04** | Tạo dữ liệu mẫu | 2 | Bùi Thanh Ngân | `mock_data.json`: 5 đơn vị, 12 nhân viên, 10 gói dịch vụ. | 19/12/2026 |
| **W05** | Dựng giao diện khách hàng (F01–F12) | 3 | Nguyễn Huỳnh Anh Thư | Các trang chính hiển thị tốt trên máy tính và điện thoại. | 23/12/2026 |
| **W06** | Dựng giao diện đối tác và admin (F13–F22) | 3 | Đoàn Thị Anh Thư | Đủ các trang 08.x và 07.x trong danh sách trang. | 23/12/2026 |
| **W07** | Dựng database, đăng nhập, phân quyền và hàm nghiệp vụ | 4 | Đoàn Thị Anh Thư | Database hoạt động; lọc, so sánh và chặn trùng lịch chạy đúng. | 23/12/2026 |
| **W08** | Viết kịch bản kiểm thử | 5 | Nguyễn Thúy Hiền | Mục tiêu 25–30 kịch bản. Thực tế: 72 kịch bản. | 23/12/2026 |
| **W09** | Ghép dữ liệu thật vào giao diện, sửa lỗi giao diện | 5 | Nguyễn Huỳnh Anh Thư | Website chạy dữ liệu thật từ đầu đến cuối. | 27/12/2026 |
| **W10** | Phối hợp ghép hàm xử lý, sửa lỗi dữ liệu, trùng giờ, đăng nhập | 5 | Đoàn Thị Anh Thư | Backend chạy ổn định. | 27/12/2026 |
| **W11** | Làm trang tĩnh, ghép vào menu và chân trang, rà soát nội dung (F23) | 3, 5 | Bùi Thanh Ngân | Các trang có đủ nội dung và liên kết. | 27/12/2026 |
| **W12** | Kiểm thử 3 vai trò trên Vercel, ghi nhận lỗi | 5 | Nguyễn Thúy Hiền | Kết quả kiểm thử và danh sách lỗi. | 27/12/2026 |
| **W13** | Kết nối GitHub với Vercel, triển khai bản chính thức | 6 | Nguyễn Huỳnh Anh Thư | Website truy cập được công khai. | 28/12/2026 |
| **W14** | Sửa lỗi còn lại (`REQUIREMENTS.md`, mục 6.3) | 6 | Nguyễn Huỳnh Anh Thư | Ba lỗi đã biết được sửa và kiểm thử lại; gộp 3 trang tĩnh. | 29/12/2026 |
| **W15** | Soạn kịch bản thuyết trình | 6 | Đoàn Thị Anh Thư | Thứ tự trang trình bày và hành trình khách hàng. | 30/12/2026 |
### 3.2. Phần báo cáo

| Mã CV | Tên công việc | Người phụ trách | Thời hạn |
| :--- | :--- | :--- | :---: | :---: |
| **R01** | Chương 1, mục 1.1–1.2 | Đoàn Thị Anh Thư | 19/12/2026 |
| **R02** | Chương 1, mục 1.3–1.5 | Nguyễn Huỳnh Anh Thư | 19/12/2026 |
| **R03** | Chương 2, mục 2.1 | Nguyễn Thúy Hiền | 20/12/2026 |
| **R04** | Chương 2, mục 2.2 và Chương 3 | Nguyễn Huỳnh Anh Thư | 27/12/2026 |
| **R05** | Chương 2, mục 2.3 và một phần Chương 3 | Bùi Thanh Ngân | 27/12/2026 |
| **R06** | Chương 2, mục 2.4 và một phần Chương 3 | Nguyễn Thúy Hiền | 27/12/2026 |
| **R07** | Chương 4 và tài liệu tham khảo | Đoàn Thị Anh Thư | 29/12/2026 |
| **R08** | Tổng hợp toàn bài | Bùi Thanh Ngân | 30/12/2026 |
| **R09** | Kiểm tra lại toàn bài | Nguyễn Huỳnh Anh Thư | 31/12/2026 |

---

## 4. Rủi ro

| Mã | Rủi ro | Mức độ | Phòng ngừa và xử lý | Tình trạng |
| :--- | :--- | :---: | :--- | :--- |
| **R-01** | **Trùng lịch:** hai khách cùng đặt một nhân viên trong cùng khung giờ. | **Cao** | Kiểm tra lịch trống ở máy chủ, kèm ràng buộc `no_caregiver_overlap` trong PostgreSQL để chặn khi hai yêu cầu đến cùng lúc. | Đã áp dụng |
| **R-02** | **Xung đột mã nguồn** khi nhiều người cùng sửa. | **Trung bình** | Chia thư mục theo vai trò, làm trên nhánh riêng, gộp qua Pull Request. | Đã áp dụng |
| **R-03** | **Lỗi bảo mật chưa sửa trước khi nộp**, nhất là chuyển hướng ra ngoài khi đăng nhập. | **Cao** | Sửa trong W14 trước ngày 29/12, kiểm thử lại rồi mới gộp vào `main`. | Chưa sửa |
| **R-04** | **Thanh toán lỗi khi demo:** thiếu khóa VNPay hoặc VNPay không gọi về được máy chủ. | **Cao** | Khai báo IPN đúng tên miền Vercel và thử trước; chạy trên máy thì dùng nút giả lập thanh toán. | Cần kiểm tra trước 30/12 |
| **R-05** | **Database bị tạm dừng** sau 7 ngày không hoạt động (gói miễn phí Supabase). | **Cao** | Mở website hằng ngày; kiểm tra Supabase trước mỗi buổi demo. | Theo dõi |
| **R-06** | **Dữ liệu mẫu cũ:** flash sale hết hạn, lịch chờ xác nhận tự bị từ chối sau 24 giờ. | **Trung bình** | Trưởng nhóm nạp lại dữ liệu mẫu vào sáng ngày demo và báo trước cho cả nhóm. | Cần làm sáng 30/12, 02/01, 03/01 |
| **R-07** | **Kiểm thử chưa phủ các thao tác ghi dữ liệu:** thanh toán, hoàn tiền, duyệt, khóa. | **Trung bình** | Chạy trọn luồng trên máy với database riêng, bổ sung kết quả vào tệp kiểm thử. | Chưa thực hiện |
| **R-08** | **Chưa khớp quy định đồ án** về phí giao hàng, số khách hàng trên dashboard, sản phẩm đã xem. | **Trung bình** | Hỏi giảng viên cách áp dụng Shipping cho dịch vụ tại nhà; bổ sung nếu còn thời gian, nếu không thì ghi ở phần hạn chế. | Cần quyết định |
| **R-09** | **Thành viên không giải thích được mã** do AI hỗ trợ viết. | **Cao** | Mỗi người đọc lại phần mình phụ trách và tập trả lời câu hỏi, tập sửa một thay đổi nhỏ trước buổi demo. | Thực hiện trước 30/12 |
| **R-10** | **Sự cố khi bảo vệ:** mất mạng, website không truy cập được. | **Cao** | Chuẩn bị bản chạy trên máy và video quay sẵn luồng đặt lịch. | Chưa thực hiện |

---

## 5. Thay đổi so với kế hoạch ban đầu

| Nội dung | Kế hoạch ban đầu | Thực tế | Lý do hoặc tác động |
| :--- | :--- | :--- | :--- |
| Tiến độ | 8 tuần, tính theo số tuần | Phân tích từ 15/11; làm sản phẩm trong tháng 12, theo ngày cụ thể | Bám theo bảng phân công và lịch bảo vệ 03/01/2027. |
| Kiến trúc | Tách `frontend/` và `backend/`, giao tiếp qua API | Một dự án Next.js gồm cả giao diện và xử lý máy chủ | Giảm công tích hợp và triển khai. |
| Nhánh chính khi phát triển | Gộp vào `dev` | Gộp vào `main` qua Pull Request | Đơn giản hơn cho nhóm 4 người. |
| Nguyễn Thúy Hiền | UI/UX và toàn bộ frontend | Kiểm thử | Phân công lại theo bảng của nhóm. |
| Nguyễn Huỳnh Anh Thư | PM và BA | Trưởng nhóm, frontend khách hàng, tích hợp, triển khai | Như trên. |
| Đoàn Thị Anh Thư | Backend và database | Thêm giao diện đối tác và admin | Như trên. |
| Bùi Thanh Ngân | Kiểm thử và vận hành | Dữ liệu mẫu, trang tĩnh, tổng hợp báo cáo | Như trên. |
| Dữ liệu mẫu | 5 đơn vị, 15 nhân viên, 20 gói (`mock_data.sql`) | 5 đơn vị, 12 nhân viên, 10 gói (`mock_data.json`); script nạp bổ sung thành 13 đơn vị | Script `prisma/seed.ts` sinh thêm để đủ dữ liệu demo. |
