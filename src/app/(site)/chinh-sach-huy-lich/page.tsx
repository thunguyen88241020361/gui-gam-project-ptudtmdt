import Link from "next/link";
import { CalendarCheck2, Clock3, ReceiptText, ListChecks, CalendarX2, Hourglass, WalletCards, MessagesSquare } from "lucide-react";
import { StaticPage } from "@/components/ui/StaticSections";

export const metadata = {
  title: "Chính sách hủy lịch & hoàn tiền",
  description: "Xem điều kiện hủy, cách tính tiền hoàn cho từng lịch hẹn và nơi theo dõi kết quả trên Gửi Gắm.",
};

const items = [
  {
    id: "dieu-kien",
    icon: CalendarCheck2,
    label: "Điều kiện hủy",
    title: "Khi nào tôi có thể hủy lịch?",
    content: (
      <p>
        Bạn có thể tự hủy trước giờ bắt đầu nếu lịch đang ở trạng thái “Chờ xác nhận” hoặc “Đã xác nhận”.
        Nếu cần hỗ trợ khi đã đến giờ hẹn, hãy <Link href="/lien-he">liên hệ Gửi Gắm</Link>.
      </p>
    ),
  },
  {
    id: "muc-hoan",
    icon: Clock3,
    label: "Mức hoàn tiền",
    title: "Hủy trước bao lâu thì được hoàn toàn bộ tiền?",
    content: (
      <>
        <p>
          Theo chính sách mặc định, bạn được hoàn <strong>100%</strong> nếu hủy trước giờ hẹn <strong>ít nhất 24 giờ</strong>.
          Nếu còn dưới 24 giờ và buổi hẹn chưa bắt đầu, bạn được hoàn <strong>50%</strong>.
        </p>
        <p>
          Ví dụ, với lịch lúc 9 giờ sáng thứ Bảy, bạn cần hủy chậm nhất lúc 9 giờ sáng thứ Sáu để được hoàn toàn bộ theo mốc trên.
          Mốc thời gian và tỷ lệ hoàn áp dụng cho đơn của bạn được ghi ở bước thanh toán.
        </p>
      </>
    ),
  },
  {
    id: "tung-lich",
    icon: ReceiptText,
    label: "Đơn có nhiều lịch",
    title: "Hủy một lịch có ảnh hưởng đến các lịch khác không?",
    content: (
      <p>
        Các lịch còn lại trong đơn vẫn được giữ nguyên. Gửi Gắm tính tiền hoàn trên số tiền bạn đã trả cho riêng lịch bị hủy, sau khi trừ ưu đãi.
        Chẳng hạn, nếu bạn đã trả 300.000đ cho lịch đó và mức hoàn là 50%, bạn được hoàn 150.000đ.
      </p>
    ),
  },
  {
    id: "cac-buoc",
    icon: ListChecks,
    label: "Cách hủy lịch",
    title: "Tôi cần làm gì để hủy lịch?",
    content: (
      <ol className="list-decimal space-y-2 pl-5">
        <li>Đăng nhập, mở <Link href="/tai-khoan/lich-hen">Lịch hẹn của tôi</Link> và chọn đúng ngày, giờ cần hủy.</li>
        <li>Bấm “Hủy lịch” và kiểm tra số tiền được hoàn. Bạn có thể ghi thêm lý do.</li>
        <li>Nếu đồng ý, bấm “Xác nhận hủy”. Sau bước này, bạn không thể khôi phục lịch vừa hủy.</li>
      </ol>
    ),
  },
  {
    id: "tu-choi",
    icon: CalendarX2,
    label: "Đơn vị từ chối lịch",
    title: "Nếu đơn vị từ chối hoặc không xác nhận đúng hạn thì sao?",
    content: (
      <p>
        Lịch chuyển sang “Bị từ chối”. Bạn được hoàn 100% số tiền đã thanh toán cho lịch đó.
        Bạn không cần tự hủy và có thể chọn một đơn vị khác nếu vẫn cần người chăm sóc.
      </p>
    ),
  },
  {
    id: "het-han",
    icon: Hourglass,
    label: "Lịch chưa thanh toán",
    title: "Tôi có cần hủy khi chưa thanh toán không?",
    content: (
      <p>
        Nếu bạn chưa thanh toán khi hết thời gian giữ chỗ, lịch chuyển sang “Hết hạn” và khung giờ được mở lại.
        Nếu tài khoản đã bị trừ tiền nhưng trạng thái chưa cập nhật, hãy liên hệ hỗ trợ trước khi thanh toán lại.
      </p>
    ),
  },
  {
    id: "theo-doi",
    icon: WalletCards,
    label: "Theo dõi tiền hoàn",
    title: "Tôi có thể kiểm tra tiền hoàn ở đâu?",
    content: (
      <p>
        Mở chi tiết lịch hẹn và xem phần thanh toán. Khi quản trị viên ghi nhận khoản hoàn, bạn sẽ thấy số tiền ở dòng “Đã hoàn”.
        Trong phiên bản thử nghiệm, thao tác này chỉ cập nhật dữ liệu trên website.
      </p>
    ),
  },
  {
    id: "ho-tro",
    icon: MessagesSquare,
    label: "Yêu cầu kiểm tra",
    title: "Nếu số tiền hoàn khác dự kiến thì sao?",
    content: (
      <p>
        Gửi mã lịch, thời điểm hủy và số tiền bạn thấy trên màn hình qua <Link href="/lien-he">trang Liên hệ</Link>.
        Nếu quản trị viên hủy lịch để xử lý tranh chấp, số tiền hoàn được xác định theo kết quả xử lý từng trường hợp.
      </p>
    ),
  },
];

export default function Page() {
  return <StaticPage title={metadata.title} items={items} updated="2026-12-26" />;
}
