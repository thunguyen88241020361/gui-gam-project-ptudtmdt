# NHẬT KÝ SỬ DỤNG AI (AI USAGE LOG)

**Dự án:** Gửi Gắm – Website đặt dịch vụ chăm sóc người lớn tuổi
**Học phần:** Phát triển ứng dụng Web/Thương mại điện tử – GV: TS. Nguyễn Mạnh Tuấn
**Cập nhật:** 28/12/2026

---

## 1. Nguyên tắc sử dụng AI
1. **Phân tích → phản biện → nhóm quyết định:** một công cụ đề xuất, một công cụ khác phản biện, nhóm chốt rồi mới cập nhật tài liệu.
2. **Người phụ trách chịu trách nhiệm:** mã hoặc nội dung do AI tạo phải được chạy thử, đọc hiểu và chỉnh sửa trước khi dùng.
3. **Không đưa thông tin nhạy cảm** (mật khẩu, khóa VNPay, chuỗi kết nối, dữ liệu cá nhân) vào công cụ AI.
4. **Không xem kết quả AI là minh chứng** khi chưa kiểm chứng trên sản phẩm thật.

## 2. Tổng hợp các lần sử dụng

| Lần | Ngày | Công cụ | Mục đích | Người thực hiện |
| :---: | :---: | :--- | :--- | :--- |
| 1 | 15/11/2026 | ChatGPT | Phân tích yêu cầu | Đoàn Thị Anh Thư |
| 2 | 15/11/2026 | Claude | Phản biện yêu cầu | Đoàn Thị Anh Thư |
| 3 | Đến 12/12/2026 | Claude | Chốt giao diện mẫu | Đoàn Thị Anh Thư, Nguyễn Thúy Hiền |
| 4 | Đến 19/12/2026 | ChatGPT | Tạo dữ liệu mẫu | Bùi Thanh Ngân |
| 5 | 19/12 – 23/12/2026 | Claude | Viết mã các trang khách hàng | Nguyễn Huỳnh Anh Thư |
| 6 | Đến 23/12/2026 | Claude | Viết hàm nghiệp vụ, trang đối tác và admin | Đoàn Thị Anh Thư |
| 7 | Đến 27/12/2026 | ChatGPT | Tạo các trang tĩnh | Bùi Thanh Ngân |
| 8 | 23/12 – 25/12/2026 | Claude | Đọc mã nguồn, chạy thử | Nguyễn Huỳnh Anh Thư |
| 9 | 28/12/2026 | ChatGPT | Viết Test Case và Test, ghi nhận lỗi | Nguyễn Thúy Hiền |

---

## 3. Chi tiết từng lần

### Lần 1 – Phân tích yêu cầu

**Công cụ:** ChatGPT
**Ngày:** 15/11/2026
**Mục đích:** Phân tích nghiệp vụ và đề xuất yêu cầu cho website (Nhiệm vụ 3).
**Dữ liệu đầu vào:** mô tả đề tài, khách hàng mục tiêu, vấn đề kinh doanh (Nhiệm vụ 1) và ba website tham khảo OBAcare, bTaskee, Tibe (Nhiệm vụ 2).

**Prompt:** dùng khung Prompt 1 trong hướng dẫn của giảng viên.

```text
Bạn là chuyên gia phân tích nghiệp vụ cho dự án thương mại điện tử.

Thông tin dự án:
- Tên dự án: Gửi Gắm
- Sản phẩm hoặc dịch vụ: Website trung gian kết nối và đặt lịch dịch vụ chăm sóc người cao tuổi. Website không trực tiếp cung cấp nhân viên, mà tập hợp nhiều đơn vị và cá nhân cung cấp dịch vụ (bên thứ 3) trên cùng một nền tảng, tương tự mô hình website đặt vé xe hoặc đặt phòng khách sạn. Các nhóm dịch vụ: chăm sóc sinh hoạt hằng ngày; chăm sóc tại nhà theo giờ (2, 4, 8 giờ hoặc theo ca); chăm sóc dài hạn theo ngày/tuần/tháng; chăm sóc và theo dõi sức khỏe cơ bản; hỗ trợ phục hồi chức năng theo chỉ định chuyên môn; đồng hành và hỗ trợ tinh thần.
- Khách hàng mục tiêu: (1) con cái, người thân 25–55 tuổi, bận rộn; (2) người cao tuổi cần hỗ trợ sinh hoạt, sau xuất viện, sống một mình; (3) đối tác: trung tâm chăm sóc, đơn vị chăm sóc tại nhà, công ty điều dưỡng, nhân viên đủ điều kiện hành nghề.
- Vấn đề kinh doanh: thông tin dịch vụ phân tán; khó so sánh giá và chất lượng; khó đánh giá độ tin cậy của nhân viên; khó tìm dịch vụ đúng khu vực và khung giờ; quy trình đặt dịch vụ mất thời gian.
- Website tham khảo: https://www.obacare.vn/ ; https://www.btaskee.com/vi-VN/; https://wecare247.com.vn/
- Thời gian thực hiện: 10 tuần
- Quy mô nhóm: 4 thành viên

Hãy đề xuất:
1. Mục tiêu và phạm vi dự án.
2. Các nhóm người dùng và quyền hạn.
3. Danh sách chức năng cần có.
4. Quy trình nghiệp vụ chính.
5. Yêu cầu phi chức năng.
6. Các chức năng nên hoàn thành ở phiên bản đầu tiên.
7. Các chức năng nâng cao có thể bổ sung.
8. Rủi ro khi triển khai và cách giảm thiểu.

Phân biệt rõ:
- Yêu cầu bắt buộc.
- Yêu cầu có thể phát triển sau.
- Đề xuất cần nhóm xác minh thêm.

Không giả định nhóm có đủ thời gian hoặc năng lực để triển khai tất cả chức năng.
Hãy giải thích cơ sở của từng đề xuất.
```

**Kết quả đề xuất:** mô hình sàn trung gian; toàn văn đính kèm ở phụ lục báo cáo.

| Mục theo prompt | Nội dung chính ChatGPT đề xuất |
| :--- | :--- |
| 1. Mục tiêu và phạm vi | 6 mục tiêu (MT01–MT06): tập trung thông tin, minh bạch giá, tăng độ tin cậy, tối ưu tìm kiếm, đơn giản hóa đặt lịch, hỗ trợ quản lý. Ngoài phạm vi: app di động, khám chữa bệnh, IoT, AI ghép nhân viên, chat thời gian thực, thanh toán nhiều bên |
| 2. Nhóm người dùng | 5 nhóm: Khách vãng lai, Khách hàng, Nhà cung cấp, Quản trị viên, Nhân viên hỗ trợ. Nhân viên chăm sóc là hồ sơ thuộc nhà cung cấp, không có tài khoản riêng |
| 3. Danh sách chức năng | 73 chức năng (F01–F73) trong 8 nhóm: tài khoản; nhà cung cấp; dịch vụ; tìm kiếm và so sánh; đặt lịch; quản lý đơn; đánh giá và hỗ trợ; quản trị |
| 4. Quy trình nghiệp vụ | 5 quy trình: đăng ký và kiểm duyệt đối tác; đăng và duyệt dịch vụ; khách tìm và đặt dịch vụ; đối tác xử lý đơn; đánh giá và khiếu nại. Đơn có 5 trạng thái: Chờ xác nhận → Đã xác nhận → Đang thực hiện → Hoàn thành, hoặc Đã hủy / Bị từ chối |
| 5. Yêu cầu phi chức năng | 12 yêu cầu (NFR01–NFR12): bảo mật, quyền riêng tư, hiệu năng, khả năng sử dụng cho người lớn tuổi, chống tạo đơn trùng, sao lưu, nhật ký |
| 6. Chức năng phiên bản đầu | Chu trình: Đăng ký đối tác → Đăng dịch vụ → Kiểm duyệt → Tìm kiếm → So sánh → Đặt lịch → Xác nhận → Hoàn thành → Đánh giá; thanh toán ngoài nền tảng, thông báo trong web |
| 7. Chức năng nâng cao | Gợi ý dịch vụ, lưu yêu thích, đồng bộ lịch nhân viên, đặt định kỳ, chat, thanh toán online, hoa hồng tự động; dài hạn: app, AI, nhật ký chăm sóc, thiết bị đo sức khỏe |
| 8. Rủi ro | 12 rủi ro (R01–R12), ưu tiên: độ tin cậy của nhà cung cấp, trách nhiệm khi xảy ra sự cố, phạm vi dự án vượt năng lực nhóm |
| Phần thêm | Kế hoạch 10 tuần, phân công 5 thành viên, 10 vấn đề cần nhóm xác minh và các căn cứ pháp lý cần rà soát |

**Nhóm rà soát lần thứ nhất:** trong 23 điểm, nhóm giữ lại 7, điều chỉnh 9, cần xác minh 3, loại bỏ hoặc hoãn 4. Bốn tiêu chí: thời gian, kiến thức của nhóm, chi phí và mức độ phù hợp với vấn đề ở Nhiệm vụ 1.

| Đánh dấu | Nội dung chính |
| :--- | :--- |
| Giữ lại (7) | Mô hình sàn ba bên; tìm kiếm và lọc; chuẩn hóa đơn vị tính giá; tách người đặt và người được chăm sóc; trạng thái đơn và chống tạo đơn trùng; chỉ đơn hoàn thành mới được đánh giá; danh sách ngoài phạm vi |
| Điều chỉnh (9) | Nâng so sánh lên Bắt buộc; khách được chọn nhân viên mong muốn; lọc giờ theo khung giờ đối tác khai; nêu công thức tính chi phí; giấy tờ xác minh; gộp chức năng trùng; hạ mức ưu tiên quên mật khẩu; đặt số đo cho yêu cầu phi chức năng; cập nhật căn cứ pháp lý |
| Cần xác minh (3) | Dịch vụ liên quan chuyên môn y tế; kế hoạch 10 tuần và cách phân công; mô hình doanh thu |
| Loại bỏ hoặc hoãn (4) | Vai trò Nhân viên hỗ trợ; thống kê và báo cáo; nhật ký quản trị; gói định kỳ, yêu thích, phản hồi đánh giá |

**Phản biện:** xem Lần 2.
**Quyết định của nhóm:** xem bảng ở Lần 2.
**Người kiểm tra:** Đoàn Thị Anh Thư

### Lần 2 – Phản biện yêu cầu

**Công cụ:** Claude
**Ngày:** 15/11/2026
**Mục đích:** Đánh giá độc lập bản yêu cầu của ChatGPT (Nhiệm vụ 4).
**Cách đảm bảo độc lập:** mở cuộc trò chuyện mới, chỉ cung cấp bốn dữ liệu đầu vào theo prompt, không kèm nhận xét của nhóm.
**Dữ liệu đầu vào:** (1) mô tả đề tài; (2) vấn đề kinh doanh và khách hàng mục tiêu; (3) kết quả khảo sát ba website; (4) toàn văn kết quả của ChatGPT ở Lần 1.

**Prompt:** dùng khung Prompt 2 trong hướng dẫn của giảng viên.

```text
Bạn là người phản biện độc lập cho một dự án website thương mại điện tử do nhóm sinh viên thực hiện trong một học phần.

Tôi sẽ cung cấp:
1. Mô tả đề tài: Website trung gian kết nối và đặt lịch dịch vụ chăm sóc người cao tuổi. Website tập hợp nhiều đơn vị và cá nhân cung cấp dịch vụ (bên thứ 3), cho phép khách hàng tìm kiếm, so sánh giá, lọc theo khu vực, ngày giờ, loại hình chăm sóc, xem hồ sơ nhân viên, rồi đặt lịch với bên thứ 3 phù hợp. Mô hình tương tự website đặt vé xe hoặc đặt phòng khách sạn.
2. Vấn đề kinh doanh và khách hàng mục tiêu: khách hàng chính là con cái, người thân 25–55 tuổi; người sử dụng dịch vụ là người cao tuổi; đối tác là trung tâm, đơn vị chăm sóc tại nhà, công ty điều dưỡng, nhân viên chăm sóc. Vấn đề: thông tin phân tán; khó so sánh giá và chất lượng; khó đánh giá độ tin cậy của nhân viên; khó tìm dịch vụ đúng khu vực và khung giờ; quy trình đặt lịch mất thời gian.
3. Kết quả khảo sát ba website: OBAcare (https://www.obacare.vn/), bTaskee (https://www.btaskee.com/vi-VN/), Tibe (https://tibe.com.vn/) – [bảng so sánh Nhiệm vụ 2].
4. Danh sách yêu cầu do một công cụ AI khác (ChatGPT) đề xuất: Phản hồi nhiệm vụ 3 của ChatGPT

Hãy phản biện các yêu cầu theo những khía cạnh:
- Có thực sự giải quyết vấn đề kinh doanh không?
- Có yêu cầu nào trùng lặp hoặc không cần thiết không?
- Có chức năng nào vượt quá phạm vi của nhóm không?
- Có thiếu chức năng cơ bản hoặc quy trình nghiệp vụ nào không?
- Có rủi ro về dữ liệu, bảo mật hoặc quyền riêng tư không?
- Có yêu cầu nào chưa đủ rõ để lập trình và kiểm thử không?

Với mỗi vấn đề, hãy nêu lý do và đề xuất điều chỉnh.
Không mặc định rằng phương án của công cụ AI trước là đúng.
Không tự ý thay đổi toàn bộ đề tài.

Cuối cùng, tổng hợp thành bảng gồm các cột: Nội dung | AI thứ nhất đề xuất | AI thứ hai phản biện | Đề xuất quyết định cho nhóm.
```

**Kết quả phản biện:** ChatGPT cho một khung phân tích đầy đủ; Claude phát hiện chỗ ChatGPT mâu thuẫn với chính đề tài và biến các rủi ro thành chức năng, quy tắc cụ thể. Cả hai đều có chỗ sai hoặc chưa chính xác, nên nhóm tự kiểm tra trước khi dùng và giữ quyền quyết định cuối. Trước khi thiết kế cơ sở dữ liệu, nhóm chốt 3 việc: cách gán nhân viên, đơn theo khoảng ngày, và bảng chuyển trạng thái đơn.

**Các vấn đề chính Claude chỉ ra:**

| Khía cạnh | Vấn đề | Đề xuất của Claude |
| :--- | :--- | :--- |
| a) Vấn đề kinh doanh | Đối tác tự phân công nhân viên, trái với đề tài; lọc ngày giờ không có dữ liệu lịch; so sánh giá khập khiễng; không đặt được gói dài hạn; bỏ qua đánh giá nhu cầu | Khách chọn nhân viên mong muốn; đối tác khai khung giờ; bắt buộc đơn vị tính và giá niêm yết; đơn có ngày bắt đầu và kết thúc; thêm phiếu nhu cầu |
| b) Trùng lặp, không cần thiết | F17/F66, F23/F68, F11/F67, F06/F65, F73/NFR11 trùng nhau; tách từng bước thành chức năng; thừa vai trò Nhân viên hỗ trợ | Gộp còn khoảng 25–30 use case; gộp vai trò vào Quản trị viên; nội dung tĩnh viết cố định |
| c) Vượt phạm vi | Kế hoạch 10 tuần quá dồn, tuần 9 mới kiểm thử; nhóm không đủ năng lực kiểm tra giấy tờ thật | Làm theo lát cắt dọc, kiểm thử theo sprint; chỉ làm luồng duyệt với dữ liệu giả lập |
| d) Thiếu chức năng, quy trình | Ghi nhận thanh toán, đơn hết hạn, đối tác hủy, khách xác nhận hoàn thành, sự cố an toàn, sửa dịch vụ đã duyệt, đối tác bị khóa, đổi lịch | Thêm trạng thái và quy tắc cho từng trường hợp; đổi lịch bằng cách hủy rồi đặt lại |
| e) Dữ liệu, bảo mật, quyền riêng tư | Căn cứ pháp lý cũ; lộ địa chỉ và số điện thoại quá sớm; khai dữ liệu của người khác; lỗi truy cập chéo (IDOR) | Cập nhật văn bản; chỉ hiện thông tin sau khi xác nhận; thêm ô đồng ý; thu dữ liệu sức khỏe tối thiểu; kiểm thử IDOR |
| f) Chưa đủ rõ để lập trình, kiểm thử | "Phản hồi nhanh", "dễ hiểu", "hoạt động ổn định"; trạng thái đơn; cách tính chi phí | Đặt số đo (3 giây, chữ 16px, tương phản 4.5:1, màn hình 375px); lập bảng chuyển trạng thái; nêu công thức giá |

**Quyết định của nhóm:** trong 22 nội dung tổng hợp, nhóm chấp nhận phản biện của Claude ở 18 nội dung, chấp nhận một phần 2, quyết định khác Claude 1 và để 1 nội dung cần xác minh. Mã F trong hai cột AI là mã của bản ChatGPT; mã trong cột quyết định của bảng thứ nhất là mã trong `REQUIREMENTS.md`.

*Bảng 1. Các chức năng chính*

| Nội dung | ChatGPT đề xuất | Claude phản biện | Quyết định của nhóm |
| :--- | :--- | :--- | :--- |
| Tìm kiếm, lọc theo khu vực và giờ trống | Bắt buộc có tìm kiếm và lọc (F25–F34), gồm lọc theo thời gian (F31); đồng bộ lịch nhân viên để sau | Lọc ngày giờ không có dữ liệu lịch để lọc; đối tác cần khai khung giờ theo thứ và ngày nghỉ | Giữ lại (F03) |
| So sánh 2–3 đơn vị | Có (F35) nhưng chỉ xếp mức "Nên có" | Tự mâu thuẫn: ghi "Nên có" nhưng nằm trong bảng MVP. So sánh tối đa 3, cùng danh mục và đơn vị tính; bắt buộc giá niêm yết, không ghi "liên hệ báo giá" | Giữ lại (F05), chỉ so sánh cùng loại dịch vụ |
| Đặt lịch có chống trùng giờ | Chống tạo đơn trùng (NFR07); đối tác tự phân công nhân viên sau khi khách đặt | Khách được chọn nhân viên mong muốn, đối tác phải gán người cụ thể khi xác nhận. Không nêu riêng việc chống trùng giờ của nhân viên | Giữ lại (F07), ràng buộc ở cả mã nguồn và database |
| Thanh toán trực tuyến | Để sau (F48); bản đầu thanh toán ngoài nền tảng, "có ghi nhận trạng thái" | Đồng ý để sau, nhưng thiếu chức năng ghi nhận; cần thêm trạng thái thanh toán và lưu giá trị đơn | Điều chỉnh: chỉ dùng VNPay sandbox (F10) |
| Duyệt đối tác | Quản trị viên duyệt thủ công; bắt buộc tải giấy tờ (F10) | Chưa phân biệt "đã xác minh" và "tự khai"; nhóm không kiểm tra được giấy tờ thật, nên chỉ làm luồng duyệt hoặc từ chối với dữ liệu giả lập | Giữ lại (F17) |
| Hồ sơ sức khỏe người được chăm sóc | Phân biệt người đặt và người được chăm sóc (F39); không có bước đánh giá nhu cầu | Chỉ thu tối thiểu qua phiếu nhu cầu (mức tự lập, suy giảm trí nhớ, ghi chú); không cho tải đơn thuốc, kết quả xét nghiệm; cần ô đồng ý khi khai thông tin của người khác | Điều chỉnh: chỉ nhập khi đặt, không lưu hồ sơ riêng |
| Gợi ý nhân viên bằng AI | Để sau (F36); AI ghép nhân viên nằm ngoài phạm vi | Không phản đối | Loại khỏi phạm vi |
| Chat, gọi video, theo dõi GPS | Chat để sau (F64), ngoài phạm vi bản đầu; bản tóm tắt không nhắc gọi video và GPS | Không phản đối việc hoãn chat; không nhắc gọi video và GPS | Loại khỏi phạm vi |

*Bảng 2. Các nội dung khác nhóm đã chốt ngày 15/11/2026*

| Nội dung | ChatGPT đề xuất | Claude phản biện | Quyết định của nhóm |
| :--- | :--- | :--- | :--- |
| Cách đặt và phân công nhân viên | Đặt theo dịch vụ, đối tác tự phân công sau | Mâu thuẫn với đề tài và bảng khảo sát; khách không biết ai đến nhà | Chấp nhận: khách có thể chọn nhân viên mong muốn; đối tác bắt buộc gán nhân viên cụ thể khi xác nhận; đối tác cá nhân được tự gán |
| Gói dài hạn | Để sau (F24) | Không đặt được gói tháng, 24/7 | Chấp nhận: đơn có ngày bắt đầu – kết thúc và khung giờ; không làm đặt lặp tự động |
| Trùng lặp chức năng | 73 chức năng | Nhiều mã trùng; tách bước thành chức năng | Chấp nhận: gộp còn khoảng 25–30 use case. Nhóm đếm lại: ChatGPT xếp 59 chức năng Bắt buộc (Claude ước khoảng 55) |
| Nhân viên hỗ trợ (ACT05) | Vai trò riêng | Thừa với đồ án | Chấp nhận: gộp vào Quản trị viên |
| Mô hình doanh thu | Hoa hồng, phí đăng ký hoặc quảng cáo | Chỉ gợi ý lưu giá trị đơn để sau này tính hoa hồng | Cần xác minh: nhóm chốt cách thu tiền trước khi thiết kế cơ sở dữ liệu |
| Trạng thái đơn | 5 trạng thái, gộp Hủy/Từ chối | Thiếu Hết hạn; đối tác tự bấm hoàn thành; không rõ ai hủy | Chấp nhận: bảng chuyển trạng thái đầy đủ; Hết hạn sau 24 giờ; khách xác nhận hoàn thành hoặc tự hoàn thành sau 24 giờ |
| Đối tác hủy sau khi xác nhận | Chỉ có “Đã hủy” chung | Ghi ai hủy, lý do, thời điểm; hủy sát giờ bị ghi vi phạm | Chấp nhận một phần: ghi ai hủy, lý do, thời điểm; ghi nhận vi phạm để phiên bản sau |
| Sự cố an toàn | Nêu ở phần rủi ro | Không thành chức năng | Chấp nhận: khiếu nại có loại “an toàn – khẩn cấp”, được ưu tiên, hiển thị hotline |
| Sửa dịch vụ đã duyệt | Không có quy tắc | Đổi giá phải duyệt lại; đơn lưu giá lúc đặt | Chấp nhận |
| Giá cuối khác giá dự kiến | Không có | Đối tác báo phụ phí thì khách phải đồng ý lại | Quyết định khác: bản đầu không cho đối tác đổi giá khi xác nhận; giá đơn = giá niêm yết + phụ phí đã khai, nên không cần bước đồng ý lại |
| Đối tác bị khóa; đổi lịch | Không có | Cần quy tắc; đổi lịch = hủy rồi đặt lại | Chấp nhận: đơn chờ xác nhận tự hủy và báo khách; đơn đã xác nhận do quản trị viên liên hệ xử lý; đổi lịch bằng hủy rồi đặt lại |
| Quyền riêng tư và đồng ý dữ liệu | Chỉ người có quyền mới xem; có thông báo mục đích | Chưa nói xem khi nào; người đặt khai dữ liệu của người khác | Chấp nhận: địa chỉ và số điện thoại chỉ hiện sau khi đối tác xác nhận; ô xác nhận đồng ý khi đặt; đối tác cam kết đồng ý của nhân viên |
| Căn cứ pháp lý | Nghị định 13/2023, “Luật TMĐT và văn bản hướng dẫn” | Đã có văn bản mới | Chấp nhận sau khi tự tra cứu: Luật 91/2025/QH15 và Nghị định 356/2025/NĐ-CP (hiệu lực 01/01/2026), Luật Thương mại điện tử 122/2025/QH15 (hiệu lực 01/07/2026) |
| Bảo mật kỹ thuật | Mã hóa mật khẩu, phân quyền | Thiếu kiểm tra truy cập chéo (IDOR), kho giấy tờ riêng tư | Chấp nhận: thêm thành ca kiểm thử bắt buộc |
| Yêu cầu phi chức năng | Định tính (“nhanh”, “dễ hiểu”) | Không kiểm thử được | Chấp nhận: định lượng hóa (3 giây, 16px, 4.5:1, 375px) |
| Kế hoạch 10 tuần | Theo module, kiểm thử ở tuần 9 | Dồn lỗi về cuối | Chấp nhận: lát cắt dọc từ tuần 3–5; kiểm thử theo sprint |

**Cách xử lý khi hai AI khác ý:** nhóm đối chiếu với vấn đề kinh doanh (Nhiệm vụ 1), kết quả khảo sát (Nhiệm vụ 2) và giới hạn thời gian, nhân lực. Văn bản pháp luật và số liệu được nhóm tự tra cứu. Ví dụ, Claude ước khoảng 55 chức năng Bắt buộc, nhóm đếm lại là 59.

**Điểm sản phẩm hiện tại khác quyết định ngày 15/11/2026** (đối chiếu mã nguồn trên `main`, 28/12/2026):

| Nội dung | Quyết định ngày 15/11 | Sản phẩm hiện tại |
| :--- | :--- | :--- |
| Thanh toán trực tuyến | Triển khai ở giai đoạn sau | Đã có VNPay sandbox (F10) |
| Hồ sơ người được chăm sóc | Một tài khoản lưu được nhiều hồ sơ | Nhập khi đặt lịch, không lưu hồ sơ riêng |
| Yêu thích, thống kê | Để phiên bản sau | Đã có (F06, F22) |
| Mô hình doanh thu | Cần xác minh | Hoa hồng 10% và đối soát (F21) |
| Xác nhận hoàn thành | Khách xác nhận hoặc tự hoàn thành sau 24 giờ | Đối tác đánh dấu sau giờ kết thúc (F16) |
| Giấy tờ xác minh | Tải lên kho riêng tư, có cờ xác minh cho từng chứng chỉ | Chưa có tải giấy tờ; admin duyệt theo hồ sơ khai báo (F17) |
| Sửa dịch vụ đã duyệt | Đổi giá phải duyệt lại | Đối tác tự sửa, không qua duyệt lại |
| Đồng ý khai dữ liệu người khác | Có ô xác nhận khi đặt | Chưa có; ô hiện tại chỉ là đồng ý chính sách hủy lịch |
| Địa chỉ, số điện thoại của khách | Chỉ hiện sau khi đối tác xác nhận | Đối tác thấy ngay khi lịch còn chờ xác nhận |
| Khiếu nại an toàn, khẩn cấp | Có loại riêng, được ưu tiên | Chưa có biểu mẫu khiếu nại; có hotline ở chân trang |

Lý do thay đổi: [Điền: nhóm giải thích ngắn gọn các điểm trên]

**Người kiểm tra:** Đoàn Thị Anh Thư

### Lần 3 – Chốt giao diện mẫu

**Công cụ:** Claude – 
**Thời gian:** đến 12/12/2026
**Mục đích:** chọn bộ màu, font chữ, Header và Footer dùng chung.
**Prompt** 

```text
Thiết kế bộ quy tắc giao diện cho website Gửi Gắm, đặt dịch vụ chăm sóc
người lớn tuổi. Người dùng gồm người con 30–50 tuổi và người lớn tuổi.

Yêu cầu:
- Đề xuất bảng màu tông xanh dịu, tạo cảm giác tin cậy; nêu mã màu cho nút, chữ, nền, viền
  và từng trạng thái lịch đặt.
- Chọn một font hỗ trợ tốt tiếng Việt; lập thang cỡ chữ, chữ thân bài từ 15px.
- Quy định nút, ô nhập, thẻ, bảng, badge; Header và Footer dùng chung cho mọi trang.
- Tương phản đạt WCAG AA, vùng bấm từ 44px, dùng được ở 390px và 1440px.
- Dùng được với Next.js, Tailwind CSS và lucide-react.

Trình bày thành tài liệu DESIGN.md và một trang HTML xem trực quan.
```

**Kết quả:** tone Calm Blue, font Be Vietnam Pro và quy tắc component, lưu trong `docs/DESIGN.md` và `docs/gui-gam-design-guide.html`.
**Phần nhóm kiểm tra, chỉnh sửa:** Kiểm tra màu sắc, độ hài hòa về màu sắc, các nút. Đã đẩy đủ trang chưa, các trang còn thiếu tính năng hay thiếu giao diện (điện thoại/desktop) không. Các khung chia có hợp lý chưa.
**Người kiểm tra:** Đoàn Thị Anh Thư, Nguyễn Thúy Hiền

### Lần 4 – Tạo dữ liệu mẫu

**Công cụ:** ChatGPT – 
**Thời gian:** đến 19/12/2026
**Mục đích:** tạo dữ liệu đơn vị, nhân viên, gói và giá, có tham khảo các trang cung cấp dịch vụ đang hoạt động.
**Prompt**

```text
Tạo dữ liệu mẫu dạng JSON cho website đặt dịch vụ chăm sóc người cao tuổi.
Đặt tên trường đúng theo PROJECT_SPEC.md đính kèm.

Cần có:
- 4 loại dịch vụ và quy tắc hoa hồng mặc định 10%.
- 5 đơn vị cung cấp, có mô tả và thông tin liên hệ.
- 10 gói dịch vụ, có đơn vị tính, giá và các việc đi kèm.
- 12 nhân viên, có giới tính, số năm kinh nghiệm, kỹ năng, chứng chỉ.
- Bảng nối nhân viên với gói dịch vụ và khung giờ rảnh theo tuần.

Mức giá tham khảo các đơn vị đang hoạt động. Tên, số điện thoại và đánh giá
phải là dữ liệu giả lập. Các mã liên kết giữa các bảng phải khớp nhau.
```

**Kết quả:** `docs/mock_data.json` gồm 5 đơn vị, 12 nhân viên, 10 gói, 4 loại dịch vụ.
**Phần nhóm kiểm tra, chỉnh sửa:** đặt tên trường theo `PROJECT_SPEC.md`;
**Lưu ý:** tên, số điện thoại và đánh giá là dữ liệu giả lập, không phải người thật.
**Người kiểm tra:** Bùi Thanh Ngân

### Lần 5 – Viết mã các trang khách hàng

**Công cụ:** Claude
**Thời gian:** 19/12 – 23/12/2026
**Mục đích:** dựng khung Next.js và các trang vai trò khách hàng theo thiết kế.
**Tài liệu cung cấp cho AI:** `CLAUDE.md` (bối cảnh, phạm vi, quy tắc), `DESIGN.md`, `PROJECT_SPEC.md`.
**Kết quả:** khung giao diện khách hàng ngày 19/12; các trang khách hàng trong Pull Request #1 và #2.
**Phần nhóm kiểm tra, chỉnh sửa:**
**Người kiểm tra:** Nguyễn Huỳnh Anh Thư

### Lần 6 – Viết hàm nghiệp vụ, trang đối tác và admin

**Công cụ:** Claude
**Thời gian:** đến 23/12/2026
**Mục đích:** viết hàm lọc đa điều kiện, so sánh gói, chặn trùng lịch nhân viên; dựng các trang đối tác và admin.
**Prompt**

```text
Đọc CLAUDE.md, DESIGN.md và PROJECT_SPEC.md, sau đó viết tiếp trên khung dự án có sẵn.

1. Hàm nghiệp vụ:
- Lọc đơn vị theo khu vực, loại dịch vụ, ngày giờ, giá, số sao và thông tin nhân viên.
- So sánh gói của 2–3 đơn vị cùng loại dịch vụ.
- Tính khung giờ còn trống và chặn trùng lịch nhân viên ở cả mã nguồn và database.

2. Trang đối tác: hồ sơ đơn vị, dịch vụ và bảng giá, nhân viên, lịch đặt, đối soát.

3. Trang admin: tổng quan, duyệt đối tác, quản lý đối tác, khách hàng, loại dịch vụ,
mã giảm giá, đơn hàng, đối soát.

Kiểm tra quyền và chủ sở hữu dữ liệu ở máy chủ cho mọi thao tác.
Dùng lại component và 7 trạng thái lịch đặt chung, không tạo bản mới.
```

**Kết quả:** các hàm trong `src/lib`, `src/app/actions`; trang trong `src/app/doi-tac` và `src/app/admin` (Pull Request #4).
**Phần nhóm kiểm tra, chỉnh sửa:** Các tính năng, uiux, đăng nhập và phân quyền,thêm xóa sửa thử các mục quản lý
**Người kiểm tra:** Đoàn Thị Anh Thư

### Lần 7 – Tạo các trang tĩnh

**Công cụ:** ChatGPT – [Điền: phiên bản]
**Thời gian:** đến 27/12/2026
**Mục đích:** viết nội dung và giao diện trang giới thiệu, cẩm nang, hỏi đáp, chính sách.
**Kết quả:** 4 trang đã gộp qua Pull Request #8; 3 trang còn lại và nội dung cẩm nang chi tiết ở nhánh `feature/ngan-bo-sung-trang-tinh`.
**Phần nhóm kiểm tra, chỉnh sửa:**nguồn đối chiếu cho nội dung sức khỏe và phần đã sửa
**Người kiểm tra:** Bùi Thanh Ngân

### Lần 8 – Viết Test Case và Test, ghi nhận lỗi

**Công cụ:** ChatGPT
**Ngày:** 28/12/2026
**Mục đích:** viết kịch bản kiểm thử cho ba vai trò, chạy thử và ghi nhận lỗi.
**Kết quả:** `docs/TEST_CASES_GUI_GAM.xlsx` gồm 72 kịch bản: khách hàng 25, đối tác 24, admin 23; tất cả ghi "Đạt".
**Lỗi ghi nhận:** [Điền: lỗi phát hiện khi chạy test, nếu có]
**Phần nhóm kiểm tra, chỉnh sửa:** [Điền: kịch bản nào do AI viết, kịch bản nào nhóm tự chạy]
**Người kiểm tra:** Nguyễn Thúy Hiền
