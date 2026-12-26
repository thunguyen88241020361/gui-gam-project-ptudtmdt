import { ChevronDown, HeartHandshake, Sprout, UsersRound, HouseHeart, ListChecks, HandHeart, Heart } from "lucide-react";
import { PageBand } from "@/components/ui/PageBand";
import { ButtonLink } from "@/components/ui/Button";

export const metadata = {
  title: "Về Gửi Gắm",
  description: "Tìm hiểu cách Gửi Gắm kết nối gia đình với các đơn vị chăm sóc người cao tuổi tại nhà.",
};

const items = [
  {
    icon: HeartHandshake,
    title: "Gửi Gắm là gì?",
    text: "Gửi Gắm kết nối gia đình với các đơn vị chăm sóc người cao tuổi tại nhà. Bạn có thể tìm dịch vụ, so sánh các gói và đặt lịch ở cùng một nơi.",
  },
  {
    icon: Sprout,
    title: "Gửi Gắm ra đời từ nhu cầu nào?",
    text: "Có khi ba mẹ chỉ cần người đi dạo cùng vào buổi sáng, có khi lại cần người hỗ trợ suốt cả ngày. Gửi Gắm giúp gia đình tìm dịch vụ vừa với nhu cầu và nếp sinh hoạt của người thân.",
  },
  {
    icon: UsersRound,
    title: "Ai có thể sử dụng Gửi Gắm?",
    text: "Bạn có thể tìm dịch vụ cho mình hoặc đặt lịch cho người thân. Các đơn vị chăm sóc cũng có thể đăng ký làm đối tác để giới thiệu dịch vụ và tiếp nhận lịch hẹn.",
  },
  {
    icon: HouseHeart,
    title: "Gia đình có thể chọn những dịch vụ nào?",
    text: "Các lựa chọn gồm chăm sóc tại nhà theo giờ, hỗ trợ người bệnh và người sau phẫu thuật, vật lý trị liệu tại nhà và chăm sóc theo tháng. Mỗi gói có mô tả công việc và cách tính giá riêng.",
  },
  {
    icon: ListChecks,
    title: "Gia đình chọn đơn vị chăm sóc như thế nào?",
    text: "Chọn khu vực, loại dịch vụ và thời gian cần hỗ trợ. Bạn có thể đặt các gói cùng loại cạnh nhau để xem giá, công việc đi kèm và nhận xét từ những gia đình đã sử dụng dịch vụ.",
  },
  {
    icon: HandHeart,
    title: "Ai trực tiếp chăm sóc người thân của bạn?",
    text: "Đơn vị bạn chọn sẽ bố trí nhân viên đến chăm sóc. Gửi Gắm hỗ trợ bạn xem hồ sơ nhân viên, đặt lịch, theo dõi phản hồi và đánh giá sau buổi hẹn.",
  },
  {
    icon: Heart,
    title: "“Trao gửi yêu thương, gắn kết an tâm” có ý nghĩa gì?",
    text: "Mỗi gia đình có cách chăm sóc người thân riêng. Gửi Gắm mong muốn bạn có thêm người san sẻ công việc hằng ngày, trong khi ba mẹ vẫn được tự quyết những việc quan trọng với mình.",
  },
];

export default function Page() {
  return (
    <>
      <PageBand title={metadata.title} crumbs={[{ label: metadata.title }]} />
      <div className="container-page py-10">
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
        <ButtonLink href="/" className="mt-8">
          Tìm dịch vụ chăm sóc phù hợp
        </ButtonLink>
      </div>
    </>
  );
}
