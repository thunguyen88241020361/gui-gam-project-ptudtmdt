# Hướng dẫn cho AI hỗ trợ dự án Gửi Gắm

File này áp dụng cho mọi công cụ AI (Claude, ChatGPT, Copilot, Cursor...). Nếu công cụ không tự đọc file, hãy đưa nội dung này vào đầu cuộc trò chuyện.

## 1. Bối cảnh dự án

Gửi Gắm là đồ án thương mại điện tử của nhóm 4 sinh viên: sàn trung gian giúp gia đình tìm, so sánh và đặt dịch vụ chăm sóc người lớn tuổi từ các đơn vị bên thứ ba. Website có ba vai trò: khách hàng, đối tác, admin.

**Công nghệ:** Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS 3, Prisma 6, PostgreSQL trên Supabase, Auth.js, Zod, VNPay sandbox, Vercel.

| Cần biết | Đọc file |
| :--- | :--- |
| Phạm vi, chức năng F01–F23, tiêu chí nghiệm thu | `REQUIREMENTS.md` |
| Bối cảnh, luồng chính, danh sách trang | `CLAUDE.md` |
| Cơ sở dữ liệu và quy tắc nghiệp vụ | `docs/spec-A-day-du/PROJECT_SPEC.md` |
| Màu, font, component, giọng văn | `docs/DESIGN.md` |
| Cài đặt, biến môi trường, tài khoản demo | `README.md` |
| Phân công và tiến độ | `PROJECT_PLAN.md` |

Khi tài liệu mâu thuẫn: phạm vi theo `REQUIREMENTS.md`, dữ liệu và nghiệp vụ theo `PROJECT_SPEC.md`, giao diện theo `DESIGN.md`. Riêng nơi đặt database là **Supabase** theo `README.md`, dù một số tài liệu cũ còn ghi Neon. Gặp mâu thuẫn khác thì báo cho nhóm, không tự chọn.

## 2. Phạm vi

- Chỉ triển khai chức năng nhóm đã thống nhất trong `REQUIREMENTS.md`. Nêu mã chức năng (ví dụ F07) khi đề xuất thay đổi.
- Không thêm chức năng ngoài phạm vi, trang mới, thư viện mới hoặc bảng mới khi nhóm chưa đồng ý.
- Ý tưởng hay nhưng ngoài phạm vi thì ghi thành đề xuất, không viết mã.

## 3. Nguyên tắc viết mã

**Chung**
- Giữ mã dễ đọc, dễ bảo trì. Ưu tiên thay đổi nhỏ, có thể kiểm tra.
- Không thay đổi kiến trúc lớn khi chưa được nhóm đồng ý.
- Không tự ý xóa chức năng đang hoạt động, không sửa phần không liên quan.
- Dùng lại component và hàm có sẵn trước khi viết mới.

**Đặt mã đúng chỗ**

| Thư mục | Nội dung |
| :--- | :--- |
| `src/app/(site)`, `src/app/(auth)` | Trang khách hàng, trang tĩnh, đăng nhập, đăng ký |
| `src/app/doi-tac`, `src/app/admin` | Khu vực đối tác và admin |
| `src/app/actions` | Server Action (thao tác ghi dữ liệu) |
| `src/app/api` | Auth.js, địa chỉ hành chính, VNPay IPN |
| `src/lib` | Nghiệp vụ dùng chung |
| `src/components` | Thành phần giao diện dùng chung |
| `prisma` | Schema, migration, dữ liệu mẫu |

**Quy tắc riêng của dự án**
- Tiền là số nguyên VND. Giá, giảm giá và hoa hồng tính ở máy chủ bằng hàm trong `src/lib/pricing.ts`, không tin số tiền trình duyệt gửi lên.
- Đổi trạng thái lịch đặt qua `canTransition()` và `changeBookingStatus()` để luôn kiểm tra quyền và ghi lịch sử. Chỉ dùng 7 trạng thái trong `src/lib/booking-status.ts`.
- Một nhân viên không được có hai lịch chồng giờ. Giữ cả bước kiểm tra trong mã và ràng buộc `no_caregiver_overlap` trong database.
- Tham số nghiệp vụ (15 phút, 24 giờ, mức hoàn tiền...) đọc bằng `getSettings()`, không ghi cố định.
- Ngày giờ theo giờ Việt Nam, dùng hàm trong `src/lib/format.ts`.
- Giao diện tiếng Việt, theo màu và component trong `DESIGN.md`, kiểm tra ở 390px và 1440px.

## 4. Quy trình làm việc

**Trước khi sửa mã nguồn**
1. Đọc các tài liệu liên quan ở mục 1.
2. Phân tích hiện trạng: file nào đang xử lý, có hàm dùng lại được không.
3. Đề xuất phương án, nêu file sẽ sửa và ảnh hưởng.
4. Chờ nhóm xác nhận rồi mới sửa.

**Sau khi sửa mã nguồn**
1. Giải thích các thay đổi.
2. Nêu file đã sửa.
3. Chạy `npm run lint` và `npm run build`; hướng dẫn cách chạy thử, gồm tài khoản demo và các bước bấm. Nói rõ phần nào chưa chạy thử.
4. Báo cáo các giới hạn còn tồn tại.

**Git**
- Mỗi việc một nhánh `feature/...` và một Pull Request nhỏ. Không đẩy thẳng lên `main`; trưởng nhóm merge.
- Viết commit theo quy tắc trong `CLAUDE.md`.

**Database dùng chung**
- Cả nhóm dùng chung một database. **Không chạy** `npm run db:seed`, `db:reset`, `db:migrate`, `db:deploy` hoặc câu lệnh xóa dữ liệu; chỉ trưởng nhóm chạy.
- Cần đổi `prisma/schema.prisma` thì đề xuất trước, kèm lý do và ảnh hưởng tới dữ liệu đang có.

**Ghi nhận việc dùng AI**
- Sau mỗi lần dùng AI đáng kể, nhắc người thực hiện cập nhật `AI_USAGE_LOG.md`: công cụ, mục đích, prompt chính, kết quả, quyết định của nhóm, người kiểm tra.
- Không tự bịa prompt, kết quả kiểm thử hoặc người kiểm tra.

## 5. Bảo mật

- Không đưa mật khẩu, API key, token, chuỗi kết nối hoặc khóa VNPay vào mã nguồn, tài liệu hay cuộc trò chuyện. Giá trị thật chỉ để trong `.env`; không commit file này.
- Không tự ý vô hiệu hóa kiểm tra bảo mật, kể cả để sửa lỗi nhanh hoặc chạy thử.
- Mỗi Server Action phải kiểm tra lại vai trò và chủ sở hữu dữ liệu ở máy chủ, dùng hàm trong `src/lib/session.ts`. Không chỉ dựa vào `src/proxy.ts` hoặc việc ẩn nút.
- Kiểm tra dữ liệu đầu vào bằng Zod. Truy vấn qua Prisma, không ghép chuỗi SQL.
- Chỉ ghi nhận thanh toán qua IPN của VNPay, sau khi kiểm tra chữ ký và số tiền. Nút giả lập thanh toán chỉ dùng khi chạy local.
- Không sử dụng dữ liệu cá nhân thật khi chưa được phép. Đơn vị, nhân viên, đánh giá và tài khoản demo đều là dữ liệu mẫu.

## 6. Giao tiếp

- Trả lời bằng tiếng Việt, ngắn gọn, giải thích để thành viên hiểu và trình bày lại được.
- Nếu yêu cầu chưa rõ, hãy hỏi lại trước khi triển khai.
- Nói rõ điều chưa chắc chắn hoặc chưa kiểm chứng. Không báo "đã xong" khi chưa chạy thử.
- Quyết định cuối cùng thuộc về nhóm.

---

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
