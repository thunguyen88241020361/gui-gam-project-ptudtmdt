import { ChevronDown, CalendarHeart, ArrowLeftRight, UserRoundCheck, ShoppingBag, WalletCards, CalendarCheck2, CalendarX2, BadgePercent, Star, BriefcaseBusiness } from "lucide-react";
import { PageBand } from "@/components/ui/PageBand";
import { ButtonLink } from "@/components/ui/Button";

export const metadata = {
  title: "Câu hỏi thường gặp",
  description: "Giải đáp về đặt lịch, thanh toán, hủy lịch, hoàn tiền và đăng ký đối tác trên Gửi Gắm.",
};

const groups = [
  {
    heading: "Chọn dịch vụ và đặt lịch",
    items: [
      {
        icon: CalendarHeart,
        title: "Tôi có thể đặt lịch cho ba mẹ không?",
        text: "Có. Hãy trao đổi với ba mẹ về nhu cầu chăm sóc trước khi đặt. Ở bước thanh toán, bạn điền thông tin người được chăm sóc, địa chỉ và người liên hệ.",
      },
      {
        icon: ArrowLeftRight,
        title: "Làm sao để so sánh các đơn vị chăm sóc?",
        text: "Trong kết quả tìm kiếm, bấm “So sánh” ở ít nhất hai đơn vị có cùng loại dịch vụ. Chọn “So sánh ngay” để xem giá, nội dung từng gói và đánh giá của khách hàng.",
      },
      {
        icon: UserRoundCheck,
        title: "Tôi có thể chọn nhân viên chăm sóc không?",
        text: "Bạn có thể chọn nhân viên còn trống vào khung giờ mong muốn. Nếu chưa có lựa chọn riêng, bạn có thể để đơn vị cung cấp phân công.",
      },
      {
        icon: ShoppingBag,
        title: "Tôi có thể đặt nhiều gói trong cùng một đơn không?",
        text: "Có, nếu các gói thuộc cùng một đơn vị cung cấp. Mỗi gói trong giỏ tương ứng với một lịch riêng. Nếu muốn đặt ở đơn vị khác, bạn hãy hoàn tất đơn hiện tại trước.",
      },
    ],
  },
  {
    heading: "Thanh toán, hủy lịch và hoàn tiền",
    items: [
      {
        icon: WalletCards,
        title: "Tôi nhập mã giảm giá và thanh toán ở đâu?",
        text: "Nhập mã giảm giá trong giỏ hàng và kiểm tra tổng tiền. Sau khi điền thông tin đặt lịch, hãy hoàn tất thanh toán qua VNPay trong thời gian giữ chỗ hiển thị trên màn hình.",
      },
      {
        icon: CalendarCheck2,
        title: "Thanh toán thành công thì lịch đã được xác nhận chưa?",
        text: "Sau khi thanh toán, lịch ở trạng thái “Chờ xác nhận”. Mở “Lịch hẹn của tôi” để xem phản hồi. Khi đơn vị nhận lịch và bố trí nhân viên, trạng thái sẽ chuyển sang “Đã xác nhận”.",
      },
      {
        icon: CalendarX2,
        title: "Tôi hủy một lịch hẹn bằng cách nào?",
        text: "Trước giờ bắt đầu, mở “Lịch hẹn của tôi” và chọn lịch đang chờ xác nhận hoặc đã xác nhận. Bấm “Hủy lịch”, xem số tiền được hoàn rồi xác nhận nếu bạn đồng ý.",
      },
      {
        icon: BadgePercent,
        title: "Khi hủy lịch, tôi được hoàn bao nhiêu tiền?",
        text: "Bạn được hoàn toàn bộ tiền nếu hủy trước mốc ghi trong chính sách tại bước thanh toán. Nếu hủy muộn, bạn có thể xem số tiền được hoàn trước khi xác nhận hủy. Nếu đơn vị từ chối hoặc quá hạn xác nhận, bạn được hoàn toàn bộ tiền.",
      },
    ],
  },
  {
    heading: "Đánh giá và hợp tác",
    items: [
      {
        icon: Star,
        title: "Khi nào tôi được đánh giá dịch vụ?",
        text: "Khi lịch chuyển sang “Hoàn thành”, vào “Lịch hẹn của tôi” và chọn “Đánh giá” trong thời hạn cho phép. Bạn có thể chấm điểm và nhận xét về đơn vị cung cấp và nhân viên chăm sóc một lần cho mỗi lịch.",
      },
      {
        icon: BriefcaseBusiness,
        title: "Đơn vị chăm sóc đăng ký làm đối tác như thế nào?",
        text: "Chọn “Trở thành đối tác”, điền thông tin theo biểu mẫu và gửi hồ sơ. Đơn vị có thể theo dõi trạng thái xét duyệt khi đăng nhập tài khoản đối tác.",
      },
    ],
  },
];

export default function Page() {
  return (
    <>
      <PageBand title={metadata.title} crumbs={[{ label: metadata.title }]} />
      <div className="container-page py-10">
        <div className="space-y-8">
          {groups.map(({ heading, items }) => (
            <section key={heading}>
              <h2 className="h3 mb-4">{heading}</h2>
              <div className="divide-y divide-slate-200 overflow-hidden rounded-2xl border border-slate-200 bg-white">
                {items.map(({ icon: Icon, title, text }) => (
                  <details key={title} className="group">
                    <summary className="flex min-h-[68px] cursor-pointer list-none items-center gap-3 px-4 py-3 text-base font-semibold text-slate-900 transition-colors hover:bg-blue-50 focus-visible:outline-offset-[-3px] group-open:text-blue-700 md:min-h-[76px] md:gap-4 md:px-6 md:text-[17px] [&::-webkit-details-marker]:hidden">
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600 group-open:bg-blue-600 group-open:text-white md:h-10 md:w-10">
                        <Icon className="h-[22px] w-[22px]" aria-hidden />
                      </span>
                      <span className="text-pretty">{title}</span>
                      <ChevronDown className="ml-auto h-6 w-6 shrink-0 text-blue-600 transition-transform group-open:rotate-180 motion-reduce:transition-none" aria-hidden />
                    </summary>
                    <div className="px-4 pb-5 md:pl-20 md:pr-16">
                      <p className="max-w-[760px] text-base leading-relaxed text-slate-700">{text}</p>
                    </div>
                  </details>
                ))}
              </div>
            </section>
          ))}
        </div>
        <ButtonLink href="/" className="mt-8">
          Tìm dịch vụ chăm sóc phù hợp
        </ButtonLink>
      </div>
    </>
  );
}
