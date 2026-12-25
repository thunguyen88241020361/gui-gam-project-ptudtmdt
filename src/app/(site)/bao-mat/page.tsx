import { ChevronDown, ShieldCheck, FolderOpen, LockKeyhole, ContactRound, Eye, CreditCard, MessageSquareText, UserRoundPen } from "lucide-react";
import { PageBand } from "@/components/ui/PageBand";
import { ButtonLink } from "@/components/ui/Button";

export const metadata = {
  title: "Chính sách bảo mật",
  description: "Cách Gửi Gắm sử dụng thông tin tài khoản, người được chăm sóc và lịch hẹn trong phiên bản thử nghiệm.",
};

const items = [
  {
    icon: ShieldCheck,
    title: "Phạm vi áp dụng",
    text: "Chính sách này mô tả cách Gửi Gắm sử dụng thông tin trong phiên bản thử nghiệm. Khi trải nghiệm website, vui lòng dùng thông tin giả lập cho cả người đặt và người được chăm sóc.",
    id: "pham-vi",
    label: "Phạm vi áp dụng",
  },
  {
    icon: FolderOpen,
    title: "Gửi Gắm sử dụng những thông tin nào?",
    text: "Thông tin tài khoản gồm họ tên, email và số điện thoại. Khi đặt lịch, bạn cung cấp thông tin người được chăm sóc, người liên hệ, địa chỉ, thời gian và ghi chú cần thiết.",
    id: "thong-tin",
    label: "Thông tin thu thập",
  },
  {
    icon: LockKeyhole,
    title: "Thông tin được sử dụng để làm gì?",
    text: "Thông tin tài khoản giúp bạn đăng nhập và quản lý lịch hẹn. Địa chỉ, khung giờ và yêu cầu chăm sóc giúp đơn vị tiếp nhận lịch chuẩn bị cho buổi hỗ trợ.",
    id: "muc-dich",
    label: "Mục đích sử dụng",
  },
  {
    icon: ContactRound,
    title: "Cần lưu ý gì khi đặt lịch cho người thân?",
    text: "Hãy hỏi ý kiến người thân trước khi chia sẻ thông tin. Trong phần ghi chú, chỉ mô tả việc cần hỗ trợ, chẳng hạn “cần người đi cùng khi đi dạo”. Tránh nhập bệnh án hoặc đơn thuốc thật.",
    id: "nguoi-than",
    label: "Đặt lịch cho người thân",
  },
  {
    icon: Eye,
    title: "Ai có thể xem thông tin lịch hẹn?",
    text: "Bạn có thể xem các lịch gắn với tài khoản của mình. Đơn vị tiếp nhận lịch và quản trị viên sử dụng thông tin trong phạm vi công việc được phân quyền.",
    id: "quyen-xem",
    label: "Quyền xem lịch hẹn",
  },
  {
    icon: CreditCard,
    title: "Thông tin thanh toán được sử dụng như thế nào?",
    text: "Gửi Gắm dùng mã đơn và trạng thái thanh toán để đối chiếu kết quả giao dịch. Phiên bản thử nghiệm dùng VNPay Sandbox. Vui lòng không nhập thông tin thẻ thật.",
    id: "thanh-toan",
    label: "Thông tin thanh toán",
  },
  {
    icon: MessageSquareText,
    title: "Nội dung đánh giá nào có thể hiển thị công khai?",
    text: "Điểm số và nhận xét của bạn có thể xuất hiện trên trang của đơn vị cung cấp. Hãy tập trung vào chất lượng phục vụ và tránh nêu số điện thoại, địa chỉ hoặc thông tin sức khỏe của người thân.",
    id: "danh-gia",
    label: "Đánh giá công khai",
  },
  {
    icon: UserRoundPen,
    title: "Tôi có thể kiểm tra và chỉnh sửa thông tin ở đâu?",
    text: "Vào “Hồ sơ cá nhân” để kiểm tra và cập nhật thông tin. Bạn không thể tự đổi email đăng nhập tại đây. Nếu cần hỗ trợ, hãy liên hệ hotro@guigam.vn và tránh gửi mật khẩu hoặc mã xác thực.",
    id: "cap-nhat",
    label: "Cập nhật thông tin",
  },
];

export default function Page() {
  return (
    <>
      <PageBand title={metadata.title} crumbs={[{ label: metadata.title }]}>
        <p className="mt-2 text-sm text-slate-600">
          Cập nhật lần cuối <time dateTime="2026-12-25">25/12/2026</time>
        </p>
      </PageBand>
      <div className="container-page py-10">
        <div className="grid items-start gap-6 lg:grid-cols-[280px_1fr]">
          <nav aria-label="Mục lục chính sách" className="hidden rounded-2xl border border-slate-200 bg-white p-4 lg:block">
            <h2 className="title mb-2 px-3">Mục lục</h2>
            <ul>
              {items.map(({ id, label }) => (
                <li key={id}>
                  <a href={`#${id}`} className="flex min-h-11 items-center rounded-xl px-3 py-2 font-medium text-slate-700 hover:bg-blue-50 hover:text-blue-700">
                    {label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
          <div className="divide-y divide-slate-200 overflow-hidden rounded-2xl border border-slate-200 bg-white">
            {items.map(({ icon: Icon, title, text, id }) => (
              <details key={id} className="group">
                <summary className="flex min-h-[68px] cursor-pointer list-none items-center gap-3 px-4 py-3 text-base font-semibold text-slate-900 transition-colors hover:bg-blue-50 focus-visible:outline-offset-[-3px] group-open:text-blue-700 md:min-h-[76px] md:gap-4 md:px-6 md:text-[17px] [&::-webkit-details-marker]:hidden">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600 group-open:bg-blue-600 group-open:text-white md:h-10 md:w-10">
                    <Icon className="h-[22px] w-[22px]" aria-hidden />
                  </span>
                  <span className="text-pretty">{title}</span>
                  <ChevronDown className="ml-auto h-6 w-6 shrink-0 text-blue-600 transition-transform group-open:rotate-180 motion-reduce:transition-none" aria-hidden />
                </summary>
                <div className="px-4 pb-5 md:pl-20 md:pr-16">
                  <p id={id} className="scroll-mt-44 max-w-[760px] text-base leading-relaxed text-slate-700">{text}</p>
                </div>
              </details>
            ))}
          </div>
        </div>
        <ButtonLink href="/" className="mt-8">
          Tìm dịch vụ chăm sóc phù hợp
        </ButtonLink>
      </div>
    </>
  );
}
