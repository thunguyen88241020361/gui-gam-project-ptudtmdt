import Link from "next/link";
import { HandHeart, KeyRound, UsersRound, CalendarCheck2, CreditCard, CalendarX2, MessageSquareText, LifeBuoy } from "lucide-react";
import { StaticPage } from "@/components/ui/StaticSections";

export const metadata = {
  title: "Điều khoản sử dụng",
  description: "Những điều cần biết về tài khoản, đặt dịch vụ cho người thân, thanh toán và đánh giá trên Gửi Gắm.",
};

const items = [
  {
    id: "pham-vi",
    icon: HandHeart,
    label: "Phạm vi dịch vụ",
    title: "Gửi Gắm và đơn vị chăm sóc có vai trò gì?",
    content: (
      <p>
        Gửi Gắm giúp gia đình tìm, so sánh và đặt dịch vụ chăm sóc tại nhà. Đơn vị bạn chọn tiếp nhận lịch,
        phân công nhân viên và trực tiếp thực hiện những công việc ghi trong gói dịch vụ.
      </p>
    ),
  },
  {
    id: "tai-khoan",
    icon: KeyRound,
    label: "Tài khoản",
    title: "Sử dụng và bảo vệ tài khoản",
    content: (
      <p>
        Bạn có thể xem các gói dịch vụ trước khi đăng nhập. Khi đặt lịch, hãy dùng tài khoản của mình, giữ kín mật khẩu
        và đăng xuất sau khi dùng máy tính chung. Với bản thử nghiệm, hãy dùng thông tin mẫu khi điền biểu mẫu.
      </p>
    ),
  },
  {
    id: "nguoi-than",
    icon: UsersRound,
    label: "Đặt cho người thân",
    title: "Đặt dịch vụ thay cho người thân",
    content: (
      <p>
        Hãy trao đổi với người thân về thời gian, công việc cần hỗ trợ và thông tin họ đồng ý chia sẻ.
        Chỉ ghi những gì cần cho buổi chăm sóc. Bạn có thể xem cách Gửi Gắm sử dụng thông tin trong <Link href="/bao-mat">Chính sách bảo mật</Link>.
      </p>
    ),
  },
  {
    id: "dat-lich",
    icon: CalendarCheck2,
    label: "Đặt và xác nhận lịch",
    title: "Chọn gói và xác nhận lịch hẹn",
    content: (
      <p>
        Trước khi đặt, hãy kiểm tra khu vực phục vụ, đơn vị tính giá, ngày giờ và nội dung gói. Mỗi giỏ hàng chỉ gồm các gói của cùng một đơn vị.
        Sau khi thanh toán, từng lịch sẽ ở trạng thái “Chờ xác nhận” cho đến khi đơn vị phản hồi hoặc hết hạn xác nhận.
      </p>
    ),
  },
  {
    id: "thanh-toan",
    icon: CreditCard,
    label: "Giá và thanh toán",
    title: "Giá dịch vụ, ưu đãi và thanh toán",
    content: (
      <p>
        Nhập mã giảm giá trong giỏ hàng nếu có, rồi kiểm tra số tiền còn phải trả trước khi chuyển sang VNPay.
        Phiên bản thử nghiệm sử dụng VNPay Sandbox. Vui lòng chỉ dùng thông tin thanh toán mẫu.
      </p>
    ),
  },
  {
    id: "huy-lich",
    icon: CalendarX2,
    label: "Hủy và hoàn tiền",
    title: "Hủy lịch và hoàn tiền",
    content: (
      <p>
        Chính sách áp dụng riêng cho từng lịch trong đơn. Nếu thay đổi kế hoạch, hãy xem số tiền dự kiến được hoàn trước khi xác nhận hủy.
        Xem <Link href="/chinh-sach-huy-lich">Chính sách hủy lịch và hoàn tiền</Link> để biết cách tính.
      </p>
    ),
  },
  {
    id: "danh-gia",
    icon: MessageSquareText,
    label: "Đánh giá dịch vụ",
    title: "Chia sẻ trải nghiệm sau buổi chăm sóc",
    content: (
      <p>
        Bạn có thể đánh giá một lần cho mỗi lịch đã hoàn thành trong thời hạn cho phép. Hãy nhận xét dựa trên trải nghiệm của mình,
        tôn trọng người được nhắc đến và tránh đăng địa chỉ, số điện thoại hoặc thông tin sức khỏe của người thân.
      </p>
    ),
  },
  {
    id: "phan-hoi",
    icon: LifeBuoy,
    label: "Phản hồi và hỗ trợ",
    title: "Góp ý hoặc yêu cầu hỗ trợ",
    content: (
      <p>
        Nếu nội dung dịch vụ khác với thông tin khi đặt, hãy ghi lại mã lịch, thời gian và điểm cần đối chiếu.
        Bạn có thể chọn cách liên lạc phù hợp tại <Link href="/lien-he">trang Liên hệ</Link>.
      </p>
    ),
  },
];

export default function Page() {
  return <StaticPage title={metadata.title} items={items} updated="2026-12-26" />;
}
