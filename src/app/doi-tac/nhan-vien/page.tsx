import { ComingSoon } from "@/components/common/ComingSoon";

export const metadata = { title: "Nhân viên chăm sóc" };

export default function Page() {
  return <ComingSoon code="08.4" title="Nhân viên chăm sóc" owner="thành viên D" notes={["Danh sách nhân viên, thêm/sửa: thông tin, kỹ năng, chứng chỉ, gói làm được", "Lịch rảnh theo tuần (caregiver_weekly_availability)"]} />;
}
