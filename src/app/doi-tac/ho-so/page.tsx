import { ComingSoon } from "@/components/common/ComingSoon";

export const metadata = { title: "Hồ sơ đơn vị" };

export default function Page() {
  return <ComingSoon code="08.2" title="Hồ sơ đơn vị" owner="thành viên D" notes={["Thông tin đơn vị, logo, ảnh bìa, chính sách hủy, bảo hiểm", "Khu vực phục vụ (chọn nhiều đơn vị hành chính) – bảng provider_service_areas", "Tài khoản ngân hàng nhận tiền đối soát"]} />;
}
