import Link from "next/link";
import { Phone, Mail, ClipboardList, WalletCards, MessageSquareHeart, Handshake } from "lucide-react";
import { StaticPage } from "@/components/ui/StaticSections";
import { HOTLINE, SUPPORT_EMAIL } from "@/lib/constants";

export const metadata = {
  title: "Liên hệ",
  description: "Thông tin liên hệ Gửi Gắm khi cần hỗ trợ về lịch hẹn, thanh toán, góp ý dịch vụ hoặc đăng ký đối tác.",
};

const items = [
  {
    id: "dien-thoai",
    icon: Phone,
    title: `Tổng đài hỗ trợ · ${HOTLINE}`,
    content: (
      <>
        <p>Nếu cần trao đổi về một buổi chăm sóc sắp tới, hãy chuẩn bị mã lịch và giờ hẹn để tiện đối chiếu.</p>
        <a className="inline-flex min-h-11 items-center" href={`tel:${HOTLINE.replace(/\s/g, "")}`}>Gọi {HOTLINE}</a>
      </>
    ),
  },
  {
    id: "email",
    icon: Mail,
    title: `Email hỗ trợ · ${SUPPORT_EMAIL}`,
    content: (
      <>
        <p>Ghi ngắn gọn nội dung cần hỗ trợ ở tiêu đề thư. Nếu có ảnh chụp màn hình, hãy che thông tin cá nhân trước khi gửi.</p>
        <a className="inline-flex min-h-11 items-center" href={`mailto:${SUPPORT_EMAIL}`}>Gửi email đến {SUPPORT_EMAIL}</a>
      </>
    ),
  },
  {
    id: "lich-hen",
    icon: ClipboardList,
    title: "Tôi cần chuẩn bị gì khi hỏi về lịch hẹn?",
    content: (
      <p>
        Vào <Link href="/tai-khoan/lich-hen">Lịch hẹn của tôi</Link>, chọn lịch cần kiểm tra và ghi lại mã lịch, ngày giờ,
        tên đơn vị cùng trạng thái hiện tại. Nếu đơn có nhiều lịch, hãy chọn đúng buổi cần hỗ trợ.
      </p>
    ),
  },
  {
    id: "thanh-toan",
    icon: WalletCards,
    title: "Tôi cần kiểm tra thanh toán hoặc tiền hoàn",
    content: (
      <p>
        Hãy cung cấp mã đơn hoặc mã lịch, thời điểm và số tiền cần kiểm tra. Không gửi mật khẩu, mã OTP hay thông tin thẻ.
        Bạn có thể đối chiếu trước với <Link href="/chinh-sach-huy-lich">Chính sách hủy lịch và hoàn tiền</Link>.
      </p>
    ),
  },
  {
    id: "gop-y",
    icon: MessageSquareHeart,
    title: "Tôi muốn góp ý về dịch vụ hoặc website",
    content: (
      <p>
        Với lịch đã hoàn thành, bạn có thể gửi đánh giá trong phần lịch hẹn. Nếu gặp lỗi trên website, hãy gửi email kèm tên trang,
        thao tác vừa thực hiện và thông báo bạn nhìn thấy. Bạn cũng có thể xem <Link href="/hoi-dap">Câu hỏi thường gặp</Link>.
      </p>
    ),
  },
  {
    id: "doi-tac",
    icon: Handshake,
    title: "Đơn vị chăm sóc muốn hợp tác với Gửi Gắm",
    content: (
      <p>
        Mở trang <Link href="/dang-ky-doi-tac">Trở thành đối tác</Link> để điền thông tin và gửi hồ sơ.
        Nếu đã đăng ký, hãy đăng nhập bằng tài khoản đối tác để theo dõi kết quả xét duyệt.
      </p>
    ),
  },
];

export default function Page() {
  return <StaticPage title={metadata.title} items={items} />;
}
