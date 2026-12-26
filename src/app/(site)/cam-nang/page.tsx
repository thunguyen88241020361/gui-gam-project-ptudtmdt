import { ChevronDown, Utensils, Footprints, MoonStar, MessagesSquare, House, ClipboardList, NotebookPen } from "lucide-react";
import { PageBand } from "@/components/ui/PageBand";
import { ButtonLink } from "@/components/ui/Button";

export const metadata = {
  title: "Cẩm nang chăm sóc người cao tuổi",
  description: "Những gợi ý thực tế để cùng người thân sắp xếp sinh hoạt và chăm sóc tại nhà.",
};

const items = [
  {
    icon: Utensils,
    title: "Ăn uống hằng ngày",
    text: "Hỏi ba mẹ muốn ăn món gì và thường dùng bữa vào giờ nào. Nếu ba mẹ vẫn thích tự nấu, bạn có thể phụ đi chợ, sơ chế nguyên liệu hoặc dọn dẹp sau bữa ăn.",
  },
  {
    icon: Footprints,
    title: "Vận động và đi lại",
    text: "Nếu ông bà thích đi dạo, hãy cùng chọn tuyến đường quen thuộc, giờ đi và nơi nghỉ chân. Hỏi xem ông bà muốn có người đi cùng vào những buổi nào trong tuần.",
  },
  {
    icon: MoonStar,
    title: "Giấc ngủ và thời gian nghỉ ngơi",
    text: "Ghi lại giờ thức dậy, giờ nghỉ trưa và giờ đi ngủ quen thuộc của người thân. Khi đặt lịch chăm sóc, hãy chọn khung giờ để các hoạt động trong nhà ít làm gián đoạn giấc nghỉ.",
  },
  {
    icon: MessagesSquare,
    title: "Trò chuyện và chăm sóc tinh thần",
    text: "Thử mở đầu câu chuyện bằng một tấm ảnh gia đình hoặc bản nhạc ông bà yêu thích. Hãy để ông bà chọn chủ đề, kể theo nhịp riêng và dành thời gian lắng nghe.",
  },
  {
    icon: House,
    title: "Sắp xếp không gian sinh hoạt",
    text: "Cùng người thân xem lại lối đi từ phòng ngủ đến nhà vệ sinh. Dọn những vật dễ vướng chân, kiểm tra đèn hành lang và hỏi ý kiến trước khi chuyển đồ dùng quen thuộc sang chỗ mới.",
  },
  {
    icon: ClipboardList,
    title: "Chuẩn bị cho buổi chăm sóc đầu tiên",
    text: "Cùng người thân thống nhất việc nào cần hỗ trợ, việc nào muốn tự làm. Khi nhân viên đến, hãy giới thiệu cách xưng hô, thói quen sinh hoạt và người cần liên hệ khi có thay đổi.",
  },
  {
    icon: NotebookPen,
    title: "Bàn giao giữa các ca chăm sóc",
    text: "Cuối mỗi ca, ghi ngắn gọn việc đã làm, việc còn chờ và điều người thân muốn thay đổi. Chẳng hạn, nếu bà muốn đi dạo muộn hơn vào ngày mai, hãy ghi rõ giờ mới cho người nhận ca.",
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
