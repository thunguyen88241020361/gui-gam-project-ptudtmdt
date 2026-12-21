import { PageBand } from "@/components/ui/PageBand";
import { ButtonLink } from "@/components/ui/Button";

// Trang tĩnh do thành viên khác làm. Bố cục theo DESIGN.md mục "Trang tĩnh"; Header/Footer đã có trong layout chung.
export const metadata = { title: "Chính sách hủy lịch & hoàn tiền" };

export default function Page() {
  return (
    <>
      <PageBand title="Chính sách hủy lịch & hoàn tiền" crumbs={[{ label: "Chính sách hủy lịch & hoàn tiền" }]} />
      <div className="container-page py-10">
        <div className="max-w-prose text-base leading-relaxed">
          <p>Nội dung đang được cập nhật.</p>
        </div>
        <ButtonLink href="/" className="mt-8">
          Tìm dịch vụ chăm sóc phù hợp
        </ButtonLink>
      </div>
    </>
  );
}
